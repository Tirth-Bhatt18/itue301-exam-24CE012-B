import { useEffect, useState } from 'react';
import { bookAppointment, getDoctors } from '../api.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30'
];

function localDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [appointmentNo, setAppointmentNo] = useState('');
  const { token } = useAuth();

  async function loadDoctors() {
    setLoadingDoctors(true);
    setLoadError('');

    try {
      setDoctors(await getDoctors());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoadingDoctors(false);
    }
  }

  useEffect(() => {
    loadDoctors();
  }, []);

  const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    setAppointmentNo('');

    try {
      const appointment = await bookAppointment({ doctorId, date, timeSlot, visitType }, token);
      setAppointmentNo(appointment.appointmentNo);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-heading">
      <p className="eyebrow">YOUR HEALTH, YOUR TIME</p>
      <h1>Book an appointment</h1>
      <div className="booking-layout">
        <div className="card booking-card">
          {loadingDoctors ? (
            <Spinner label="Loading doctors…" />
          ) : loadError ? (
            <ErrorMessage message={loadError} onRetry={loadDoctors} />
          ) : doctors.length === 0 ? (
            <p className="muted">No doctors are available yet. Seed the database, then refresh this page.</p>
          ) : (
            <form className="form-stack" onSubmit={handleSubmit}>
              <label>
                Choose a doctor
                <select value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
                  <option value="">Select a specialist</option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>
                      {doctor.name} · {doctor.specialization}
                      {doctor.isAvailable ? '' : ' (Unavailable)'}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Appointment date
                <input type="date" min={localDateString()} value={date} onChange={(event) => setDate(event.target.value)} required />
              </label>
              <label>
                Time slot
                <select value={timeSlot} onChange={(event) => setTimeSlot(event.target.value)} required>
                  <option value="">Choose a time</option>
                  {timeSlots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
                </select>
              </label>
              <label>
                Visit type
                <select value={visitType} onChange={(event) => setVisitType(event.target.value)}>
                  <option value="in-person">In person</option>
                  <option value="video">Video consultation</option>
                </select>
              </label>
              <div className="payable-fee">
                <span>Payable fee</span>
                <strong>₹{payableFee}</strong>
              </div>
              {submitError && <p className="inline-error" role="alert">{submitError}</p>}
              {appointmentNo && (
                <p className="success-message" role="status">
                  Appointment confirmed. Your appointment number is <strong>{appointmentNo}</strong>.
                </p>
              )}
              <button className="button button-primary full-width" disabled={submitting || !selectedDoctor?.isAvailable}>
                {submitting ? 'Booking…' : 'Confirm appointment'}
              </button>
            </form>
          )}
        </div>
        <aside className="booking-note">
          <div className="note-icon">+</div>
          <h2>One less thing to worry about</h2>
          <p>Choose an available specialist and a time slot. Your final fee is calculated securely by the clinic.</p>
          <p className="muted">Video visits are charged at 80% of the in-person consultation fee.</p>
        </aside>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
