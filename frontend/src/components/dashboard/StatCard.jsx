export default function StatCard({
  title,
  value,
  subtitle = '',
  icon: Icon,
  accent = 'beige',
}) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-meta">{subtitle}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon-wrap ${accent === 'gold' ? 'gold' : ''}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
