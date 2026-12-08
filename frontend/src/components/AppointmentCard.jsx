const statusColorMap = {
  booked: { background: '#e8f0ff', color: '#315fa8' },
  'checked-in': { background: '#e0f5f2', color: '#197767' },
  'in-consultation': { background: '#fff0dc', color: '#a66312' },
  completed: { background: '#e5f5e9', color: '#287342' },
  cancelled: { background: '#edf0f2', color: '#687782' }
};

function formatDate(dateValue) {
  const date = new Date(dateValue);
  const day = String(date.getUTCDate()).padStart(2, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getUTCFullYear()}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  return (
    <article className="card appointment-card">
      <div className="appointment-topline">
        <div>
          <p className="eyebrow">APPOINTMENT</p>
          <h2>{doctorName}</h2>
        </div>
        <span className="status-pill" style={statusColorMap[status] || statusColorMap.cancelled}>
          {status}
        </span>
      </div>
      <p className="appointment-number">{appointmentNo}</p>
      <div className="appointment-details">
        <span><strong>Date</strong>{formatDate(date)}</span>
        <span><strong>Time</strong>{timeSlot}</span>
        <span>
          <strong>Visit type</strong>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          {visitType === 'in-person' ? 'In person' : 'Video'}
        </span>
        <span><strong>Fee</strong>₹{fee}</span>
      </div>
      {status === 'booked' && (
        <button className="button button-secondary cancel-button" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </article>
  );
}

export default AppointmentCard;
