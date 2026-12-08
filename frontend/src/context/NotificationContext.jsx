import { createContext, useCallback, useContext, useState } from 'react';
import ToastContainer from '../components/common/ToastContainer';
import { hospitalApiService } from '../services/api/hospitalApiService';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry = {
      id,
      type: toast.type || 'info',
      title: toast.title || '',
      message: toast.message || '',
    };
    setToasts((prev) => [...prev.slice(-3), entry]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const hydrateNotifications = useCallback((list) => {
    setNotifications(Array.isArray(list) ? list : []);
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const list = await hospitalApiService.getNotifications();
      setNotifications(Array.isArray(list) ? list : []);
    } catch {
      // Keep current notifications on transient failure
    }
  }, []);

  const markAsRead = useCallback(async (id) => {
    try {
      const updated = await hospitalApiService.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error',
        message: err.message || 'Could not update notification.',
      });
    }
  }, [showToast]);

  const markAllAsRead = useCallback(async () => {
    try {
      await hospitalApiService.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Error',
        message: err.message || 'Could not mark notifications as read.',
      });
    }
  }, [showToast]);

  const notificationsForRole = useCallback(
    (role, userId = null) => {
      if (!role) return [];
      return notifications.filter((n) => {
        if (n.targetRole && n.targetRole !== role) return false;
        if (n.targetUserId && userId && n.targetUserId !== userId) return false;
        return true;
      });
    },
    [notifications]
  );

  const unreadCountForRole = useCallback(
    (role, userId = null) =>
      notificationsForRole(role, userId).filter((n) => !n.isRead).length,
    [notificationsForRole]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        showToast,
        dismissToast,
        hydrateNotifications,
        clearNotifications,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        notificationsForRole,
        unreadCountForRole,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotification must be used within NotificationProvider');
  }
  return ctx;
}
