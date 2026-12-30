import Toast from './Toast';

/**
 * Global Notification Container
 * Renders all active notifications/toasts
 */
export default function NotificationContainer({
  notifications = [],
  onRemove,
  position = 'top-right',
}) {
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-6 left-1/2 -translate-x-1/2',
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-[100] max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-y-auto p-1 max-w-sm space-y-2 pointer-events-none`}>
      {notifications.map(notification => (
        <div key={notification.id} className="pointer-events-auto">
          <Toast
            {...notification}
            onClose={() => onRemove?.(notification.id)}
          />
        </div>
      ))}
    </div>
  );
}
