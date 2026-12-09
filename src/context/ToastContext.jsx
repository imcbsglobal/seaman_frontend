import { useState } from 'react';
import ToastContext from './toast-context.js';
import NotificationContainer from '../components/feedback/NotificationContainer';

export function ToastProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setNotifications((current) => [...current, { id, message, type, duration: 4000 }]);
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
