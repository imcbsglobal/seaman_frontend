import { useState } from 'react';
import ToastContext from './toast-context.js';
import NotificationContainer from '../components/feedback/NotificationContainer';

export function ToastProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    // Global toast duration: 5 seconds for all pages
    setNotifications((current) => [...current, { id, message, type, duration: 5000 }]);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <NotificationContainer
        notifications={notifications}
        onRemove={(id) => setNotifications((current) => current.filter((notification) => notification.id !== id))}
        position="top-right"
      />
    </ToastContext.Provider>
  );
}
