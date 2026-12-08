const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');

const ALLOWED_STATUS_TRANSITIONS = {
  booked: ['checked-in', 'in-consultation', 'completed', 'cancelled'],
  'checked-in': ['in-consultation', 'completed'],
  'in-consultation': ['completed'],
  completed: [],
  cancelled: [],
};

function generateAppointmentNo() {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `MS-${timestamp}-${randomDigits}`;
}

function normalizeDateToUTC(dateInput) {
  const isoDate = String(dateInput).split('T')[0];
  return new Date(`${isoDate}T00:00:00.000Z`);
}

async function createAppointment(req, res, next) {
  try {
    const { doctorId, doctor, date, timeSlot, visitType } = req.body;
    const selectedDoctorId = doctorId || doctor;

    const doctorRecord = await Doctor.findById(selectedDoctorId);
    if (!doctorRecord) {
      return res.status(400).json({
        success: false,
        message: 'Doctor does not exist.',
      });
    }

    if (!doctorRecord.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Doctor is currently unavailable for appointments.',
      });
    }

    const appointmentDate = normalizeDateToUTC(date);

    const existingBooking = await Appointment.findOne({
      doctorId: doctorRecord._id,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor and date.',
      });
    }

    // Calculate fee strictly on server; ignore any client-provided fee
    const fee =
      visitType === 'video'
        ? Math.round(doctorRecord.consultationFee * 0.8)
        : doctorRecord.consultationFee;

    let appointmentNo = generateAppointmentNo();
    while (await Appointment.exists({ appointmentNo })) {
      appointmentNo = generateAppointmentNo();
    }

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctorRecord._id,
      date: appointmentDate,
      timeSlot,
      visitType,
      fee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization');

    // Emit booking event asynchronously without blocking HTTP 201 response
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctorRecord.name,
      date: appointment.date.toISOString().split('T')[0],
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointmentNo: appointment.appointmentNo,
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { appointmentNo: id }] }
      : { appointmentNo: id };

    const appointment = await Appointment.findOne(query).populate(
      'doctorId',
      'name specialization'
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (
      req.user.role === 'patient' &&
      appointment.patientId.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You are not authorized to cancel this appointment.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Only booked appointments can be cancelled. Current status: '${appointment.status}'.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required.',
      });
    }

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { appointmentNo: id }] }
      : { appointmentNo: id };

    const appointment = await Appointment.findOne(query);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[appointment.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}' to '${status}'.`,
      });
    }

    appointment.status = status;
    await appointment.save();
    await appointment.populate('patientId', 'name email phone');
    await appointment.populate('doctorId', 'name specialization');

    return res.status(200).json({
      success: true,
      message: 'Appointment status updated successfully.',
      appointment,
    });
  } catch (err) {
    return next(err);
  }
}

async function getDoctorAppointments(req, res, next) {
  try {
    const doctorUser = await User.findById(req.user.id);
    const doctorProfile = doctorUser
      ? await Doctor.findOne({ email: doctorUser.email.toLowerCase() })
      : null;

    const filter = doctorProfile ? { doctorId: doctorProfile._id } : {};

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: -1, timeSlot: 1 });

    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
  getDoctorAppointments,
};
