import { useCallback, useMemo, useState } from 'react';
import ToastContext from './toast-context.js';
import NotificationContainer from '../components/feedback/NotificationContainer';

export function ToastProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    // Global toast duration: 5 seconds for all pages
    setNotifications((current) => [...current, { id, message, type, duration: 5000 }]);
  }, []);

  const removeNotification = useCallback(
    (id) => setNotifications((current) => current.filter((notification) => notification.id !== id)),
    []
  );
  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
        position="top-right"
      />
    </ToastContext.Provider>
  );
}
