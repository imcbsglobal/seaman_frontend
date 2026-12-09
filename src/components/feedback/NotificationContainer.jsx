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
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6',
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-center': 'top-6 left-1/2 -translate-x-1/2',
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 w-[calc(100vw-2rem)] max-w-sm space-y-2 pointer-events-none`}>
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
