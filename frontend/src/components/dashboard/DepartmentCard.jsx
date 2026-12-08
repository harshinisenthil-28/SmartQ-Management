import {
  Activity,
  Bone,
  Ear,
  HeartPulse,
  Baby,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

const DEPT_ICONS = {
  Stethoscope,
  HeartPulse,
  Bone,
  Sparkles,
  Baby,
  Ear,
  Activity,
};

export default function DepartmentCard({
  department,
  doctorCount = 0,
  onViewDoctors,
  actionLabel = 'View Doctors',
}) {
  const Icon = DEPT_ICONS[department.iconName] || Stethoscope;

  return (
    <div className="card flex flex-col justify-between" style={{ gap: '1rem' }}>
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="stat-icon-wrap gold">
            <Icon size={22} />
          </div>
          <StatusBadge status={department.isActive ? 'ACTIVE' : 'INACTIVE'} />
        </div>
        <h3 style={{ fontSize: '1.08rem', marginBottom: '0.35rem' }}>{department.name}</h3>
        <p className="text-sm text-slate">{department.description}</p>
      </div>

      <div
        className="flex items-center justify-between pt-3"
        style={{
          borderTop: '1px solid var(--color-beige-light)',
          paddingTop: '0.85rem',
        }}
      >
        <span className="flex items-center gap-1 text-xs font-semibold text-navy">
          <Users size={14} /> {doctorCount} Doctor{doctorCount === 1 ? '' : 's'} Available
        </span>
        {onViewDoctors && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onViewDoctors(department)}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
