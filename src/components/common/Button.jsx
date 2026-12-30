import { Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '../../utils/constants';
import {
  BUTTON_BASE_CLASS,
  BUTTON_SIZE_CLASSES,
  BUTTON_VARIANT_CLASSES,
} from '../../utils/uiStyles';

/**
 * Global Button Component
 * Supports multiple variants, sizes, and states
 * 
 * Features:
 * - Automatic disable when loading
 * - Customizable loading spinner
 * - Icon support with positioning
 * - Multiple variants and sizes
 */
export default function Button({
  children,
  variant = BUTTON_VARIANTS.PRIMARY,
  size = BUTTON_SIZES.MD,
  fullWidth = false,
  disabled = false,
  loading = false,
  icon: Icon = null,
  iconPosition = 'left',
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const [actionPending, setActionPending] = useState(false);
  const actionPendingRef = useRef(false);

  const handleClick = async (event) => {
    if (!onClick || disabled || loading || actionPendingRef.current) return;

    actionPendingRef.current = true;
    setActionPending(true);
    try {
      await onClick(event);
    } finally {
      actionPendingRef.current = false;
      setActionPending(false);
    }
  };

  const isLoading = loading || actionPending;
  const hasContent = children !== null && children !== undefined && children !== false && children !== '';

  const finalClasses = [
    BUTTON_BASE_CLASS,
    BUTTON_SIZE_CLASSES[size] || BUTTON_SIZE_CLASSES[BUTTON_SIZES.MD],
    BUTTON_VARIANT_CLASSES[variant] || BUTTON_VARIANT_CLASSES[BUTTON_VARIANTS.PRIMARY],
    fullWidth && 'w-full',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={finalClasses}
      onClick={handleClick}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          {hasContent && <span>{children}</span>}
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={16} aria-hidden="true" />}
          {hasContent && <span>{children}</span>}
          {Icon && iconPosition === 'right' && <Icon size={16} aria-hidden="true" />}
        </>
      )}
    </button>
  );
}
