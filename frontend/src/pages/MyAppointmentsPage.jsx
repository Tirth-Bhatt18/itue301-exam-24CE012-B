import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cancelAppointment, getMyAppointments } from '../api.js';
import AppointmentCard from '../components/AppointmentCard.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadAppointments() {
      try {
        const result = await getMyAppointments(token);
        if (active) {
          setAppointments(result);
        }
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate('/');
        } else if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, []);

  async function handleCancel(appointmentNo) {
    // The card uses the appointment number, while the cancel endpoint needs the database _id.
    const appointment = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!appointment) {
      return;
    }

    setActionError('');
    try {
      const updatedAppointment = await cancelAppointment(appointment._id, token);
      setAppointments((currentAppointments) => currentAppointments.map((item) => (
        item._id === updatedAppointment._id
          ? { ...item, ...updatedAppointment, doctorId: item.doctorId }
          : item
      )));
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/');
      } else {
        setActionError(requestError.message);
      }
    }
  }

  const visibleAppointments = appointments.filter(
    (appointment) =>
      (status === 'All' || appointment.status === status) &&
      (type === 'All' || appointment.visitType === type)
  );

  return (
    <section className="page-heading">
      <p className="eyebrow">YOUR VISITS</p>
      <h1>My appointments</h1>
      <div className="filter-row">
        <label className="filter-control">
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="filter-control">
          Visit type
          <select value={type} onChange={(event) => setType(event.target.value)}>
            {['All', 'in-person', 'video'].map((option) => (
              <option key={option} value={option}>{option === 'in-person' ? 'In person' : option}</option>
            ))}
          </select>
        </label>
      </div>
      {actionError && <div className="action-error"><ErrorMessage message={actionError} /></div>}
      {loading ? (
        <Spinner label="Loading your appointments…" />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : visibleAppointments.length ? (
        visibleAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name || 'Doctor'}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
        ))
      ) : (
        <div className="card empty-state">
          <h2>No appointments match these filters</h2>
          <p className="muted">Try another filter or book a new clinic visit.</p>
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
