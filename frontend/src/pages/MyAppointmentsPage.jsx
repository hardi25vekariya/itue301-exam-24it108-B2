import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');

  useEffect(() => {
    let isMounted = true;

    const fetchAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get(`${API_URL}/api/v1/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.appointments || [];

        if (isMounted) {
          setAppointments(list);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAppointments();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setError('');
    const targetAppointment = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );
    const targetId = targetAppointment?._id || appointmentNo;

    try {
      const response = await axios.patch(
        `${API_URL}/api/v1/appointments/${targetId}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedAppointment = response.data?.appointment || response.data;
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === updatedAppointment._id ||
          item.appointmentNo === updatedAppointment.appointmentNo
            ? updatedAppointment
            : item
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(
        err.response?.data?.message || 'Unable to cancel appointment. Please try again.'
      );
    }
  };

  // Combine both filters client-side without triggering any API calls
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus =
      statusFilter === 'all' || String(appt.status).toLowerCase() === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'all' || String(appt.visitType).toLowerCase() === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p className="subtitle">Track upcoming consultations, status, and visit modes.</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      <div className="card filters-bar">
        <div className="filter-group">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-in</option>
            <option value="in-consultation">In-consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="all">All Visit Types</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card empty-state" role="status">
          <p>Loading your appointments...</p>
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="card empty-state">
          <h2>No appointments found</h2>
          <p className="subtitle">
            {appointments.length === 0
              ? 'You have not booked any appointments yet.'
              : 'No appointments match the selected filters.'}
          </p>
          <Link to="/book" className="btn btn-outline">
            Schedule a Visit
          </Link>
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName || appt.doctor?.name}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
