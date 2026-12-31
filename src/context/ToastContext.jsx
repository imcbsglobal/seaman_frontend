import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ConfirmDialog from '../components/feedback/ConfirmDialog';
import ToastContext from './toast-context.js';
import NotificationContainer from '../components/feedback/NotificationContainer';
import {
  NETWORK_FAILURE_EVENT,
  NETWORK_RECOVERY_EVENT,
  hasNetworkFailure,
  reportNetworkFailure,
  reportNetworkRecovery,
} from '../shared/networkStatus';

export function ToastProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [confirmation, setConfirmation] = useState(null);
  const pending = useRef(null);
  const networkToastId = useRef(null);
  const { key } = useLocation();

  const confirmToast = useCallback((message, confirmText = 'Confirm', cancelText = 'Cancel') => {
    if (pending.current) return Promise.resolve(false);
    return new Promise((resolve) => {
      pending.current = resolve;
      setConfirmation({ message, confirmText, cancelText });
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

  const showToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now() + Math.random();
    setNotifications((current) => [...current, { id, message, type, duration }]);
    return id;
  }, []);

  const removeNotification = useCallback(
    (id) => setNotifications((current) => current.filter((notification) => notification.id !== id)),
    []
  );

  useEffect(() => {
    const showNetworkFailure = () => {
      if (networkToastId.current !== null) return;
      networkToastId.current = showToast(
        'Internet connection lost. Check your network connection and try again.',
        'error',
        0
      );
    };
    const showNetworkRecovery = () => {
      if (networkToastId.current === null) return;
      removeNotification(networkToastId.current);
      networkToastId.current = null;
      showToast('Internet connection restored.', 'success');
    };
    const handleOffline = () => reportNetworkFailure();
    const handleOnline = () => reportNetworkRecovery();

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener(NETWORK_FAILURE_EVENT, showNetworkFailure);
    window.addEventListener(NETWORK_RECOVERY_EVENT, showNetworkRecovery);

    if (!navigator.onLine) reportNetworkFailure();
    if (hasNetworkFailure()) showNetworkFailure();

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener(NETWORK_FAILURE_EVENT, showNetworkFailure);
      window.removeEventListener(NETWORK_RECOVERY_EVENT, showNetworkRecovery);
    };
  }, [removeNotification, showToast]);

  const contextValue = useMemo(() => ({ showToast, confirmToast }), [showToast, confirmToast]);
  const isDiscardConfirmation = confirmation?.confirmText === 'Discard';
  const isDestructiveConfirmation = ['Delete', 'Remove'].includes(confirmation?.confirmText);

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
          title={isDiscardConfirmation ? 'Unsaved changes' : isDestructiveConfirmation ? 'Confirm action' : 'Continue?'}
          type={isDestructiveConfirmation ? 'danger' : 'warning'}
          onConfirm={() => answer(true)}
          onCancel={() => answer(false)}
        />
      )}
    </ToastContext.Provider>
  );
}
