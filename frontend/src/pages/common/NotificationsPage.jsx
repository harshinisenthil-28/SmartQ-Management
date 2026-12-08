import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import NotificationItem from '../../components/notifications/NotificationItem';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export default function NotificationsPage() {
  const { user } = useAuth();
  const {
    notificationsForRole,
    unreadCountForRole,
    markAsRead,
    markAllAsRead,
  } = useNotification();
  const [filter, setFilter] = useState('ALL');

  const allItems = notificationsForRole(user?.role, user?.id);
  const unreadCount = unreadCountForRole(user?.role, user?.id);

  const visibleItems = allItems.filter((item) => {
    if (filter === 'UNREAD') return !item.isRead;
    if (filter === 'READ') return item.isRead;
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Notifications</h2>
          <p className="page-description">
            Stay updated on token alerts, queue movements, and appointment status changes.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge badge-gold">{unreadCount} Unread</span>
          {unreadCount > 0 && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => markAllAsRead(user?.role, user?.id)}
            >
              <CheckCheck size={15} /> Mark All as Read
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="flex items-center gap-2">
            {['ALL', 'UNREAD', 'READ'].map((tab) => (
              <button
                key={tab}
                type="button"
                className={`btn btn-sm ${filter === tab ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setFilter(tab)}
              >
                {tab === 'ALL' ? `All (${allItems.length})` : tab === 'UNREAD' ? `Unread (${unreadCount})` : 'Read'}
              </button>
            ))}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You are all caught up. Queue and appointment updates will appear here."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {visibleItems.map((item) => (
              <NotificationItem
                key={item.id}
                notification={item}
                onMarkRead={markAsRead}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
