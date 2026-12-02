import { AlertTriangle, AlertCircle } from 'lucide-react';
import Button from '../common/Button';
import { BUTTON_VARIANTS } from '../../utils/constants';

/**
 * Global Confirmation Dialog Component
 */
export default function ConfirmDialog({
  isOpen = false,
  title = 'Confirm Action',
  message = 'Are you sure?',
  type = 'warning', // 'warning' | 'danger' | 'info'
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!isOpen) return null;

  const icons = {
    warning: { Icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
    danger: { Icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
    info: { Icon: AlertCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
  };

  const { Icon, color, bg } = icons[type] || icons.warning;
  const confirmVariant = type === 'danger' ? BUTTON_VARIANTS.DANGER : BUTTON_VARIANTS.PRIMARY;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className={`flex items-start gap-3 p-5 ${bg}`}>
          <Icon size={24} className={color} />
          <div className="flex-1">
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-600 mt-1">{message}</p>
          </div>
        </div>

        <div className="flex gap-3 justify-end p-4 border-t border-slate-200">
          <Button
            variant={BUTTON_VARIANTS.SECONDARY}
            size="sm"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </Button>
          <Button
            variant={confirmVariant}
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
