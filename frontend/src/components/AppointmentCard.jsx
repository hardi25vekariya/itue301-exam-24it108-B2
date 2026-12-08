const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    borderColor: '#bae6fd',
  },
  'checked-in': {
    backgroundColor: '#fef3c7',
    color: '#b45309',
    borderColor: '#fde68a',
  },
  'in-consultation': {
    backgroundColor: '#ede9fe',
    color: '#6d28d9',
    borderColor: '#ddd6fe',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  cancelled: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    borderColor: '#fecaca',
  },
};

const DEFAULT_STATUS_STYLE = {
  backgroundColor: '#f1f5f9',
  color: '#475569',
  borderColor: '#e2e8f0',
};

function formatDateDDMMYYYY(dateInput) {
  if (!dateInput) return '--/--/----';

  // Handle YYYY-MM-DD strings directly to avoid timezone shift
  if (typeof dateInput === 'string') {
    const isoDatePart = dateInput.split('T')[0];
    const parts = isoDatePart.split('-');
    if (parts.length === 3 && parts[0].length === 4) {
      const [year, month, day] = parts;
      return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`;
    }
  }

  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateInput);
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const normalizedStatus = String(status || '').toLowerCase();
  const normalizedVisitType = String(visitType || '').toLowerCase();
  const badgeStyle = STATUS_COLOR_MAP[normalizedStatus] || DEFAULT_STATUS_STYLE;
  const isVideo = normalizedVisitType === 'video';
  const isBooked = normalizedStatus === 'booked';

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div>
          <span className="appointment-no">#{appointmentNo}</span>
          <h3 className="appointment-doctor">{doctorName}</h3>
        </div>

        <div className="appointment-badges">
          {isVideo && <span className="video-tag">VIDEO</span>}
          <span className="status-badge" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <dl className="appointment-details">
        <div className="detail-item">
          <dt>Date</dt>
          <dd>{formatDateDDMMYYYY(date)}</dd>
        </div>
        <div className="detail-item">
          <dt>Time Slot</dt>
          <dd>{timeSlot}</dd>
        </div>
        <div className="detail-item">
          <dt>Visit Type</dt>
          <dd className="capitalize">{visitType}</dd>
        </div>
        <div className="detail-item">
          <dt>Consultation Fee</dt>
          <dd className="fee-value">₹{fee}</dd>
        </div>
      </dl>

      {isBooked && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel && onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;
