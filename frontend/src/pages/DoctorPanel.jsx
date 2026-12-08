import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

function DoctorPanel() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (role !== 'doctor') return;

    let isMounted = true;
    const fetchDoctorSchedule = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await axios.get(`${API_URL}/api/v1/appointments/doctor`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.appointments || [];
        if (isMounted) {
          setSchedule(list);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError(
            err.response?.data?.message || 'Unable to load doctor schedule. Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDoctorSchedule();
    return () => {
      isMounted = false;
    };
  }, [token, role, logout, navigate]);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleStatusUpdate = async (appointmentId, nextStatus) => {
    setError('');
    try {
      const response = await axios.patch(
        `${API_URL}/api/v1/appointments/${appointmentId}/status`,
        { status: nextStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updated = response.data?.appointment || response.data;
      setSchedule((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(
        err.response?.data?.message || 'Unable to update appointment status.'
      );
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Doctor Workspace</span>
          <h1>Doctor Panel</h1>
          <p className="subtitle">
            Welcome, {user?.name || user?.email || 'Doctor'}. Review consultation slots and
            manage patient queue.
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline">
          Patient View
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="stat-label">Scheduled Visits</span>
          <strong className="stat-value">{schedule.length}</strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Booked</span>
          <strong className="stat-value">
            {schedule.filter((item) => item.status?.toLowerCase() === 'booked').length}
          </strong>
        </div>
        <div className="card stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value">
            {schedule.filter((item) => item.status?.toLowerCase() === 'completed').length}
          </strong>
        </div>
      </div>

      <div className="card">
        <div className="panel-section-header">
          <h2>Consultation Queue</h2>
        </div>

        {loading ? (
          <p className="subtitle">Loading doctor schedule...</p>
        ) : schedule.length === 0 ? (
          <p className="subtitle">No patient appointments scheduled yet.</p>
        ) : (
          <div className="table-wrapper">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th>Appointment #</th>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Visit Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((item) => (
                  <tr key={item._id || item.appointmentNo}>
                    <td>#{item.appointmentNo}</td>
                    <td>{item.patientId?.name || item.patientId?.email || item.patient?.name || 'Patient'}</td>
                    <td>{String(item.date).split('T')[0]}</td>
                    <td>{item.timeSlot}</td>
                    <td className="capitalize">{item.visitType}</td>
                    <td className="capitalize">{item.status}</td>
                    <td>
                      <div className="table-actions">
                        {item.status === 'booked' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleStatusUpdate(item._id, 'checked-in')}
                            >
                              Check In
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleStatusUpdate(item._id, 'completed')}
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleStatusUpdate(item._id, 'cancelled')}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {item.status === 'checked-in' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleStatusUpdate(item._id, 'in-consultation')}
                          >
                            Start Consult
                          </button>
                        )}
                        {item.status === 'in-consultation' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleStatusUpdate(item._id, 'completed')}
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default DoctorPanel;
