import { Activity } from 'lucide-react';

export default function BrandLogo({ dark = false, compact = false, subtitle = '' }) {
  return (
    <div className="sidebar-logo">
      <div
        className="sidebar-logo-mark"
        style={
          dark
            ? { backgroundColor: 'var(--color-navy)', color: 'var(--color-beige-warm)' }
            : undefined
        }
      >
        <Activity size={20} strokeWidth={2.5} />
      </div>
      {!compact && (
        <div>
          <div
            className="sidebar-logo-text"
            style={{ color: dark ? 'var(--color-navy)' : 'var(--color-white)' }}
          >
            SmartQ<span style={{ color: 'var(--color-gold-muted)' }}>Health</span>
          </div>
          {subtitle && (
            <div
              className="sidebar-role-tag"
              style={dark ? { color: 'var(--color-slate-blue)' } : undefined}
            >
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
