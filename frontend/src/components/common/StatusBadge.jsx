import { formatStatusLabel, getStatusBadgeClass } from '../../utils/queueUtils';

export default function StatusBadge({ status, label, className = '' }) {
  const badgeClass = getStatusBadgeClass(status);
  const display = label || formatStatusLabel(status);
  return <span className={`badge ${badgeClass} ${className}`}>{display}</span>;
}
