import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatRelativeTime } from '../../utils/dateUtils';

export default function Navbar({
  pageTitle = 'Dashboard',
  user,
  notifications = [],
  unreadCount = 0,
  onMarkRead,
  onMarkAllRead,
  notificationsPath,
  onOpenMobileMenu,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = (user?.name || 'User')
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const recentNotifications = notifications.slice(0, 5);

  return (
    <header className="topbar no-print">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="topbar-title">{pageTitle}</h1>
        </div>
      </div>

      <div className="topbar-right">
        <div className="notif-wrapper" ref={dropdownRef}>
          <button
            type="button"
            className="notif-bell-btn"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notif-count-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {dropdownOpen && (
            <div className="notif-dropdown">
              <div
                className="flex items-center justify-between"
                style={{
                  padding: '0.85rem 1rem',
                  backgroundColor: 'var(--color-beige-light)',
                  borderBottom: '1px solid var(--color-border-beige)',
                }}
              >
                <span className="text-sm font-bold text-navy">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                    onClick={onMarkAllRead}
                  >
                    <CheckCheck size={14} /> Mark all
                  </button>
                )}
              </div>

              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {recentNotifications.length === 0 ? (
                  <div className="text-xs text-slate" style={{ padding: '1.5rem', textAlign: 'center' }}>
                    No notifications yet.
                  </div>
                ) : (
                  recentNotifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (!item.isRead && onMarkRead) onMarkRead(item.id);
                      }}
                      style={{
                        padding: '0.75rem 1rem',
                        borderBottom: '1px solid var(--color-beige-light)',
                        backgroundColor: item.isRead ? 'var(--color-white)' : 'rgba(239, 230, 215, 0.5)',
                        cursor: 'pointer',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-navy">{item.title}</span>
                        <span className="text-xs text-slate">{formatRelativeTime(item.createdAt)}</span>
                      </div>
                      <p className="text-xs text-slate mt-1">{item.message}</p>
                    </div>
                  ))
                )}
              </div>

              {notificationsPath && (
                <div
                  style={{
                    padding: '0.65rem 1rem',
                    borderTop: '1px solid var(--color-border-beige)',
                    textAlign: 'center',
                    backgroundColor: 'var(--color-cream)',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm w-full"
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate(notificationsPath);
                    }}
                  >
                    View All Notifications
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="user-pill">
          <div className="user-avatar">{initials}</div>
          <div className="user-pill-info">
            <div className="text-xs font-bold text-navy" style={{ lineHeight: 1.2 }}>
              {user?.name || 'Guest'}
            </div>
            <div className="text-xs text-slate" style={{ fontSize: '0.7rem' }}>
              {user?.role}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
