import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const NEXT_STATUS_LABEL = {
  booked: 'Check In',
  'checked-in': 'Start Consultation',
  'in-consultation': 'Complete',
};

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

const DoctorPanel = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDoctorData = async () => {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!apptRes.ok || !docRes.ok) {
          setError('Unable to load doctor panel data.');
          return;
        }

        const apptData = await apptRes.json();
        const docData = await docRes.json();
        setAppointments(apptData.appointments || []);
        setDoctors(docData.doctors || []);
      } catch {
        setError('Unable to load doctor panel data.');
      } finally {
        setLoading(false);
      }
    };

    loadDoctorData();
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (appointmentId) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to update status.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === data.appointment._id ? data.appointment : item
        )
      );
    } catch {
      setError('Unable to update appointment status.');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to toggle availability.');
        return;
      }

      setDoctors((prev) =>
        prev.map((doc) => (doc._id === data.doctor._id ? data.doctor : doc))
      );
    } catch {
      setError('Unable to toggle doctor availability.');
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Doctor Panel</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">Loading doctor tools…</div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>
              Doctor Availability
            </h2>
            <div className="appointments-grid">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                >
                  <div>
                    <strong>{doc.name}</strong> — {doc.specialization} (₹
                    {doc.consultationFee})
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      doc.isAvailable ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Available (Toggle)' : 'Unavailable (Toggle)'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>
              Appointment Status Updates
            </h2>
            {appointments.length === 0 ? (
              <p style={{ color: '#64748b' }}>No appointments booked yet.</p>
            ) : (
              <div className="appointments-grid">
                {appointments.map((appt) => {
                  const pillStyle =
                    STATUS_COLORS[appt.status] || STATUS_COLORS.cancelled;
                  const nextLabel = NEXT_STATUS_LABEL[appt.status];

                  return (
                    <div key={appt._id} className="appointment-card">
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <strong>{appt.appointmentNo}</strong>
                          <span className="badge" style={pillStyle}>
                            {appt.status}
                          </span>
                          {appt.visitType === 'video' && (
                            <span className="video-tag">VIDEO</span>
                          )}
                        </div>
                        <div style={{ marginTop: '0.35rem', fontWeight: 600 }}>
                          Patient: {appt.patientId?.name || 'Unknown'} | Doctor:{' '}
                          {appt.doctorId?.name || 'Unknown'}
                        </div>
                        <div className="appointment-meta">
                          <span>Date: {formatDateDDMMYYYY(appt.date)}</span>
                          <span>Slot: {appt.timeSlot}</span>
                          <span>Visit: {appt.visitType}</span>
                          <span>Fee: ₹{appt.fee}</span>
                        </div>
                      </div>

                      {nextLabel && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAdvanceStatus(appt._id)}
                        >
                          {nextLabel}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorPanel;
