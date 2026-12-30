import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ConfirmDialog from '../components/feedback/ConfirmDialog';
import ToastContext from './toast-context.js';
import NotificationContainer from '../components/feedback/NotificationContainer';

export function ToastProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [confirmation, setConfirmation] = useState(null);
  const pending = useRef(null);
  const { key } = useLocation();

  const confirmToast = useCallback((message, confirmText = 'Confirm') => {
    if (pending.current) return Promise.resolve(false);
    return new Promise((resolve) => {
      pending.current = resolve;
      setConfirmation({ message, confirmText });
    });
  }, []);

  const answer = useCallback((accepted) => {
    if (!pending.current) return;
    pending.current(accepted);
    pending.current = null;
    setConfirmation(null);
  }, []);

  // Browser history navigation must never leave a destructive action pending.
  useLayoutEffect(() => () => answer(false), [key, answer]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    // Global toast duration: 5 seconds for all pages
    setNotifications((current) => [...current, { id, message, type, duration: 5000 }]);
  }, []);

  const removeNotification = useCallback(
    (id) => setNotifications((current) => current.filter((notification) => notification.id !== id)),
    []
  );
  const contextValue = useMemo(() => ({ showToast, confirmToast }), [showToast, confirmToast]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
        position="top-right"
      />
      {confirmation && (
        <ConfirmDialog
          isOpen
          {...confirmation}
          title={confirmation.confirmText === 'Discard' ? 'Unsaved changes' : 'Confirm action'}
          type={confirmation.confirmText === 'Discard' ? 'warning' : 'danger'}
          onConfirm={() => answer(true)}
          onCancel={() => answer(false)}
        />
      )}
    </ToastContext.Provider>
  );
}
