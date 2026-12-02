import { useEffect } from 'react';
import { X, AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { NOTIFICATION_TYPES } from '../../utils/constants';

/**
 * Global Toast Notification Component
 */
export default function Toast({
  id,
  type = NOTIFICATION_TYPES.INFO,
  title,
  message,
  duration = 5000,
  onClose,
  action,
}) {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onClose?.(), duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const icons = {
    [NOTIFICATION_TYPES.SUCCESS]: { Icon: CheckCircle, color: 'bg-green-50 border-green-200 text-green-800' },
    [NOTIFICATION_TYPES.ERROR]: { Icon: AlertCircle, color: 'bg-red-50 border-red-200 text-red-800' },
    [NOTIFICATION_TYPES.WARNING]: { Icon: AlertTriangle, color: 'bg-orange-50 border-orange-200 text-orange-800' },
    [NOTIFICATION_TYPES.INFO]: { Icon: Info, color: 'bg-blue-50 border-blue-200 text-blue-800' },
  };

  const { Icon, color } = icons[type] || icons[NOTIFICATION_TYPES.INFO];

  return (
    <div className={`rounded-lg border ${color} p-4 shadow-md animate-in fade-in slide-in-from-top-2 duration-300`}>
      <div className="flex items-start gap-3">
        <Icon size={20} className="flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          {title && <h4 className="font-semibold text-sm mb-0.5">{title}</h4>}
          {message && <p className="text-sm">{message}</p>}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {action && (
            <button
              onClick={action.onClick}
              className="text-xs font-medium underline hover:no-underline transition-colors"
            >
              {action.label}
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 hover:opacity-70 transition-opacity"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
