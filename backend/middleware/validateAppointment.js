const mongoose = require('mongoose');

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const ALLOWED_VISIT_TYPES = ['in-person', 'video'];

function isValidISODate(dateString) {
  if (typeof dateString !== 'string') return false;
  const isoDate = dateString.split('T')[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return false;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function validateAppointment(req, res, next) {
  const { doctorId, doctor, date, timeSlot, visitType } = req.body;
  const selectedDoctorId = doctorId || doctor;

  if (!selectedDoctorId || !date || !timeSlot || !visitType) {
    return res.status(400).json({
      success: false,
      message: 'doctorId, date, timeSlot, and visitType are all required.',
    });
  }

  if (!mongoose.Types.ObjectId.isValid(selectedDoctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctorId format.',
    });
  }

  if (!isValidISODate(date)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid date format. Expected YYYY-MM-DD.',
    });
  }

  if (!ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visitType. Allowed values: 'in-person' or 'video'.",
    });
  }

  return next();
}

module.exports = validateAppointment;
