import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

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

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      setErrorMessage('');
      try {
        const response = await axios.get(`${API_URL}/api/v1/doctors`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const list = response.data?.doctors || [];
        if (isMounted) {
          setDoctors(list);
          if (list.length > 0) {
            setDoctor(list[0]._id);
          }
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setErrorMessage(
            err.response?.data?.message || 'Unable to load doctors. Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    };

    fetchDoctors();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const selectedDoctor = doctors.find((doc) => doc._id === doctor) || null;
  const consultationFee = selectedDoctor ? selectedDoctor.consultationFee : 0;

  // Calculate payable fee directly during render (not stored in separate useState)
  const payableFee =
    visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setBookedAppointmentNo('');
    setErrorMessage('');

    if (!doctor || !date || !timeSlot || !visitType) {
      setErrorMessage('Please fill in all required appointment details.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(
        `${API_URL}/api/v1/appointments`,
        {
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const createdNo =
        response.data?.appointmentNo || response.data?.appointment?.appointmentNo;
      setBookedAppointmentNo(createdNo || '');
      setStatusMessage(response.data?.message || 'Appointment booked successfully.');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(
        err.response?.data?.message || 'Unable to book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>Book an Appointment</h1>
          <p className="subtitle">
            Choose a specialist, preferred morning slot, and consultation mode.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline">
          View My Appointments
        </Link>
      </div>

      <div className="booking-layout">
        <form className="card form-stack" onSubmit={handleSubmit}>
          {statusMessage && (
            <div className="alert alert-success booking-confirmation" role="status">
              <p>{statusMessage}</p>
              {bookedAppointmentNo && (
                <p className="appointment-no-banner">
                  Appointment Number: <strong>{bookedAppointmentNo}</strong>
                </p>
              )}
            </div>
          )}

          {errorMessage && (
            <div className="alert alert-error" role="alert">
              {errorMessage}
            </div>
          )}

          {loadingDoctors ? (
            <p className="subtitle">Loading available doctors...</p>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="doctor">Select Doctor</label>
                <select
                  id="doctor"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  disabled={doctors.length === 0}
                  required
                >
                  {doctors.length === 0 ? (
                    <option value="">No doctors available</option>
                  ) : (
                    doctors.map((doc) => (
                      <option key={doc._id} value={doc._id}>
                        {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                        {doc.isAvailable === false ? ' [Unavailable]' : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="date">Appointment Date</label>
                  <input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="timeSlot">Time Slot</label>
                  <select
                    id="timeSlot"
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    required
                  >
                    {ALLOWED_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="visitType">Visit Type</label>
                <select
                  id="visitType"
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value)}
                  required
                >
                  <option value="in-person">In-person Consultation</option>
                  <option value="video">Video Consultation (20% Off)</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={submitting || doctors.length === 0}
              >
                {submitting ? 'Booking...' : 'Confirm Appointment'}
              </button>
            </>
          )}
        </form>

        <aside className="card summary-card">
          <h2>Fee Summary</h2>
          <dl className="summary-list">
            <div className="summary-row">
              <dt>Doctor</dt>
              <dd>{selectedDoctor ? selectedDoctor.name : '—'}</dd>
            </div>
            <div className="summary-row">
              <dt>Specialization</dt>
              <dd>{selectedDoctor ? selectedDoctor.specialization : '—'}</dd>
            </div>
            <div className="summary-row">
              <dt>Base Consultation Fee</dt>
              <dd>₹{consultationFee}</dd>
            </div>
            <div className="summary-row">
              <dt>Visit Mode</dt>
              <dd className="capitalize">
                {visitType === 'video' ? 'Video (80% fee)' : 'In-person (100% fee)'}
              </dd>
            </div>
            <div className="summary-row summary-total">
              <dt>Payable Fee</dt>
              <dd>₹{payableFee}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
