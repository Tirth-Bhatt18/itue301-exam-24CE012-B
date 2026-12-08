import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDoctorAppointments, updateAppointmentStatus } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const nextStatuses = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed'
};

function formatDate(dateValue) {
  const date = new Date(dateValue);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getUTCFullYear()}`;
}

function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function loadAppointments() {
    setLoading(true);
    setError('');

    try {
      setAppointments(await getDoctorAppointments(token));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/');
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  async function handleAdvance(appointment) {
    const nextStatus = nextStatuses[appointment.status];
    if (!nextStatus) {
      return;
    }

    setActionError('');
    setUpdatingId(appointment._id);

    try {
      const updatedAppointment = await updateAppointmentStatus(appointment._id, nextStatus, token);
      setAppointments((currentAppointments) => currentAppointments.map((item) => (
        item._id === updatedAppointment._id
          ? { ...item, status: updatedAppointment.status }
          : item
      )));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/');
      } else {
        setActionError(requestError.message);
      }
    } finally {
      setUpdatingId('');
    }
  }

  return (
    <section className="page-heading">
      <p className="eyebrow">DOCTOR TOOLS</p>
      <h1>{user?.name || 'Doctor'} panel</h1>
      <h2>Appointments</h2>
      {actionError && <div className="action-error"><ErrorMessage message={actionError} /></div>}
      {loading ? (
        <Spinner label="Loading appointments…" />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadAppointments} />
      ) : appointments.length === 0 ? (
        <div className="card empty-state">
          <h2>No appointments yet</h2>
          <p className="muted">Appointments booked with your doctor profile will appear here.</p>
        </div>
      ) : (
        appointments.map((appointment) => {
          const nextStatus = nextStatuses[appointment.status];

          return (
            <article className="card appointment-card" key={appointment._id}>
              <div className="appointment-topline">
                <div>
                  <p className="eyebrow">APPOINTMENT</p>
                  <h2>{appointment.patientId?.name || 'Patient'}</h2>
                </div>
                <span className="status-pill">{appointment.status}</span>
              </div>
              <p className="appointment-number">{appointment.appointmentNo}</p>
              <div className="appointment-details">
                <span><strong>Doctor</strong>{appointment.doctorId?.name || user?.name}</span>
                <span><strong>Date</strong>{formatDate(appointment.date)}</span>
                <span><strong>Time</strong>{appointment.timeSlot}</span>
                <span><strong>Visit type</strong>{appointment.visitType}</span>
                <span><strong>Fee</strong>₹{appointment.fee}</span>
              </div>
              {nextStatus && (
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={updatingId === appointment._id}
                  onClick={() => handleAdvance(appointment)}
                >
                  {updatingId === appointment._id ? 'Updating…' : `Mark ${nextStatus}`}
                </button>
              )}
            </article>
          );
        })
      )}
    </section>
  );
}

export default DoctorPanel;
