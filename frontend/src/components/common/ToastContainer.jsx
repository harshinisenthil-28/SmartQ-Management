import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const ICON_COLORS = {
  success: 'var(--color-success)',
  error: 'var(--color-error)',
  warning: 'var(--color-warning)',
  info: 'var(--color-info)',
};

export default function ToastContainer({ toasts = [], onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-container no-print" aria-live="polite">
      {toasts.map((toast) => {
        const type = toast.type || 'info';
        const Icon = ICONS[type] || Info;
        return (
          <div key={toast.id} className={`toast toast-${type}`}>
            <Icon size={18} style={{ color: ICON_COLORS[type], flexShrink: 0, marginTop: '2px' }} />
            <div style={{ flex: 1 }}>
              {toast.title && (
                <div className="text-sm font-bold text-navy">{toast.title}</div>
              )}
              <div className="text-xs text-slate" style={{ marginTop: toast.title ? '2px' : 0 }}>
                {toast.message}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-slate-blue)',
                padding: '2px',
              }}
              aria-label="Dismiss toast"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
