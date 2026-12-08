const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569' },
};

const formatDateDDMMYYYY = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const pillStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <div className="appointment-card">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <strong>{appointmentNo}</strong>
          <span className="badge" style={pillStyle}>
            {status}
          </span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>

        <div style={{ marginTop: '0.35rem', fontWeight: 600 }}>
          {doctorName}
        </div>

        <div className="appointment-meta">
          <span>Date: {formatDateDDMMYYYY(date)}</span>
          <span>Slot: {timeSlot}</span>
          <span>Visit: {visitType}</span>
          <span>Fee: ₹{fee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => onCancel(appointmentNo)}
        >
          Cancel
        </button>
      )}
    </div>
  );
};

export default AppointmentCard;
