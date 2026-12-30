import { useLayoutEffect, useRef } from 'react';
import Button from '../common/Button';
import Toast from './Toast';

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
  const dialog = useRef(null);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      className="fixed inset-x-0 top-4 bottom-auto mx-auto my-0 h-fit max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-sm overflow-y-auto rounded-lg bg-transparent p-0 shadow-lg backdrop:bg-black/10"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onCancel();
      }}
    >
      <Toast type={type === 'danger' ? 'error' : type} title={title} message={message} duration={0}>
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={type === 'danger' ? 'danger' : 'primary'} size="sm" loading={loading} onClick={onConfirm}>
            {confirmText}
          </Button>
        </div>
      </Toast>
    </dialog>
  );
}
