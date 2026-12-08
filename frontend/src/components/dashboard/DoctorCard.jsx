import { Award, CalendarPlus, Clock, Stethoscope } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function DoctorCard({
  doctor,
  departmentName = '',
  onBook,
  onGenerateToken,
  actionLabel = 'Book Appointment',
}) {
  const initials = doctor.name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="card flex flex-col justify-between"
      style={{
        padding: '1.65rem',
        gap: '1.35rem',
        borderRadius: 'var(--radius-xl)',
      }}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3" style={{ gap: '0.95rem', minWidth: 0 }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--color-navy)',
                color: 'var(--color-beige-warm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.05rem',
                flexShrink: 0,
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <h4 style={{ fontSize: '1.14rem', marginBottom: '0.2rem' }}>{doctor.name}</h4>
              <div className="text-sm font-semibold text-gold">{doctor.specialization}</div>
            </div>
          </div>
          <StatusBadge status={doctor.availabilityStatus} />
        </div>

        <div
          className="card-beige flex flex-col"
          style={{ padding: '0.95rem 1.1rem', gap: '0.6rem', fontSize: '0.86rem' }}
        >
          <span className="flex items-center gap-2 text-navy">
            <Stethoscope size={16} className="text-navy" style={{ flexShrink: 0 }} />
            <span className="font-semibold">{departmentName || doctor.departmentName}</span>
          </span>
          <span className="flex items-center gap-2 text-navy">
            <Award size={16} className="text-gold" style={{ flexShrink: 0 }} />
            <span className="font-semibold">
              {doctor.experience || '5+ Years Experience'}
            </span>
          </span>
          <span className="flex items-center gap-2 text-slate">
            <Clock size={16} className="text-navy" style={{ flexShrink: 0 }} />
            <span>{doctor.consultationHours}</span>
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: onBook && onGenerateToken ? '1fr auto' : '1fr',
          gap: '0.65rem',
          paddingTop: '0.25rem',
        }}
      >
        {onBook && (
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.6rem 0.85rem', fontSize: '0.86rem' }}
            disabled={doctor.availabilityStatus === 'UNAVAILABLE'}
            onClick={() => onBook(doctor)}
          >
            <CalendarPlus size={15} />
            {actionLabel}
          </button>
        )}
        {onGenerateToken && (
          <button
            type="button"
            className="btn btn-secondary"
            style={{ padding: '0.6rem 0.95rem', fontSize: '0.86rem' }}
            disabled={doctor.availabilityStatus === 'UNAVAILABLE'}
            onClick={() => onGenerateToken(doctor)}
          >
            Get Token
          </button>
        )}
      </div>
    </div>
  );
}
