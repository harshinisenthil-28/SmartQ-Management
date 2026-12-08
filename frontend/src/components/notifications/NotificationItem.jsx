import { Bell, Check, Calendar, Ticket, AlertCircle } from 'lucide-react';
import { formatRelativeTime } from '../../utils/dateUtils';

const TYPE_ICONS = {
  TOKEN: Ticket,
  QUEUE: Bell,
  APPOINTMENT: Calendar,
  ALERT: AlertCircle,
};

export default function NotificationItem({ notification, onMarkRead }) {
  const Icon = TYPE_ICONS[notification.category] || Bell;

  return (
    <div
      className="flex items-start justify-between gap-3"
      style={{
        padding: '0.9rem 1rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border-beige)',
        backgroundColor: notification.isRead ? 'var(--color-white)' : 'var(--color-beige-light)',
      }}
    >
      <div className="flex items-start gap-3">
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: notification.isRead ? 'var(--color-beige-light)' : 'var(--color-navy)',
            color: notification.isRead ? 'var(--color-navy)' : 'var(--color-beige-warm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon size={17} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-navy">{notification.title}</span>
            {!notification.isRead && (
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-info)',
                  display: 'inline-block',
                }}
              />
            )}
          </div>
          <p className="text-sm text-slate mt-1">{notification.message}</p>
          <span className="text-xs text-slate" style={{ opacity: 0.85, display: 'inline-block', marginTop: '0.3rem' }}>
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
      </div>

      {!notification.isRead && onMarkRead && (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => onMarkRead(notification.id)}
          title="Mark as read"
        >
          <Check size={14} /> Read
        </button>
      )}
    </div>
  );
}
