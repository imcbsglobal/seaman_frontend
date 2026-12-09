import { useState, useCallback } from 'react';
import { NOTIFICATION_TYPES } from '../utils/constants';

/**
 * Hook for managing notifications/toasts
 */
export function useNotification() {
  const [notifications, setNotifications] = useState([]);

  const removeNotification = useCallback((id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  }, []);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    const newNotification = {
      id,
      ...notification,
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto-remove after duration
    if (notification.duration !== false) {
      const duration = notification.duration || 5000;
      setTimeout(() => removeNotification(id), duration);
    }

    return id;
  }, [removeNotification]);

  const success = useCallback((message, title = 'Success') => {
    return addNotification({
      type: NOTIFICATION_TYPES.SUCCESS,
      title,
      message,
    });
  }, [addNotification]);

  const error = useCallback((message, title = 'Error') => {
    return addNotification({
      type: NOTIFICATION_TYPES.ERROR,
      title,
      message,
    });
  }, [addNotification]);

  const warning = useCallback((message, title = 'Warning') => {
    return addNotification({
      type: NOTIFICATION_TYPES.WARNING,
      title,
      message,
    });
  }, [addNotification]);

  const info = useCallback((message, title = 'Info') => {
    return addNotification({
      type: NOTIFICATION_TYPES.INFO,
      title,
      message,
    });
  }, [addNotification]);

  return {
    notifications,
    addNotification,
    removeNotification,
    success,
    error,
    warning,
    info,
  };
}
