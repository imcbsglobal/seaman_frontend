import { useEffect, useEffectEvent } from 'react';
import { X, AlertCircle, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { NOTIFICATION_TYPES } from '../../utils/constants';

/**
 * Global Toast Notification Component
 * 
 * Duration: How long the toast appears (in milliseconds)
 * - 3000ms (3 seconds) - Quick messages
 * - 5000ms (5 seconds) - Default, balanced duration
 * - 7000ms (7 seconds) - Important messages
 * - 0 - Toast stays until manually closed
 */
export default function Toast({
  type = NOTIFICATION_TYPES.INFO,
  title,
  message,
  duration = 5000, // Default: 5 seconds
  onClose,
  action,
  children,
}) {
  const expire = useEffectEvent(() => onClose?.());
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => expire(), duration);
      return () => clearTimeout(timer);
    }
  }, [duration]);

  const styles = {
    [NOTIFICATION_TYPES.SUCCESS]: { Icon: CheckCircle, panel: 'bg-green-50 border-green-200', icon: 'bg-green-100 text-green-700' },
    [NOTIFICATION_TYPES.ERROR]: { Icon: AlertCircle, panel: 'bg-red-50 border-red-200', icon: 'bg-red-100 text-tide' },
    [NOTIFICATION_TYPES.WARNING]: { Icon: AlertTriangle, panel: 'bg-amber-50 border-amber-200', icon: 'bg-amber-100 text-amber-800' },
    [NOTIFICATION_TYPES.INFO]: { Icon: Info, panel: 'bg-blue-50 border-blue-200', icon: 'bg-blue-100 text-blue-700' },
  };

  const { Icon, panel, icon } = styles[type] || styles[NOTIFICATION_TYPES.INFO];

  return (
    <div
      role={children ? undefined : type === NOTIFICATION_TYPES.ERROR ? 'alert' : 'status'}
      aria-atomic="true"
      className={`ui-panel flex items-start gap-2.5 p-3 shadow-lg ${panel}`}
    >
      <span className={`grid size-8 shrink-0 place-items-center rounded-md ${icon}`}>
        <Icon size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 self-center break-words">
        {title && <h4 className="mb-0.5 text-sm font-semibold text-ink">{title}</h4>}
        {message && <p className="whitespace-pre-line text-sm leading-5 text-slate-800">{message}</p>}
        {children}
        {action && (
          <button type="button" onClick={action.onClick} className="mt-1 text-xs font-semibold text-tide hover:underline">
            {action.label}
          </button>
        )}
      </div>
      {!children && <button
        type="button"
        onClick={onClose}
        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-ink"
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>}
    </div>
  );
}
