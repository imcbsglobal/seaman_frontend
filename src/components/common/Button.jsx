import { useRef, useState } from 'react';
import { BUTTON_SIZES, BUTTON_VARIANTS } from '../../utils/constants';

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

  // Base classes
  const baseClasses = 'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-all hover:-translate-y-px hover:shadow-sm active:translate-y-0 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none';

  // Size classes
  const sizeClasses = {
    [BUTTON_SIZES.SM]: 'px-3 py-1.5 text-xs',
    [BUTTON_SIZES.MD]: 'px-4 py-2.5 text-sm',
    [BUTTON_SIZES.LG]: 'px-6 py-3 text-base',
  };

  // Variant classes
  const variantClasses = {
    [BUTTON_VARIANTS.PRIMARY]: 'bg-tide text-white hover:bg-tide-dark focus-visible:outline-tide disabled:opacity-50',
    [BUTTON_VARIANTS.SECONDARY]: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-slate-500 disabled:opacity-50',
    [BUTTON_VARIANTS.DANGER]: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600 disabled:opacity-50',
    [BUTTON_VARIANTS.SUCCESS]: 'bg-green-600 text-white hover:bg-green-700 focus-visible:outline-green-600 disabled:opacity-50',
    [BUTTON_VARIANTS.GHOST]: 'text-slate-700 hover:bg-slate-100 focus-visible:outline-slate-500 disabled:opacity-50',
  };

  const finalClasses = `
    ${baseClasses}
    ${sizeClasses[size] || sizeClasses[BUTTON_SIZES.MD]}
    ${variantClasses[variant] || variantClasses[BUTTON_VARIANTS.PRIMARY]}
    ${fullWidth ? 'w-full' : ''}
    ${className}
  `.trim();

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
          {/* Modern spinner loader */}
          <svg 
            className="h-5 w-5 animate-spin" 
            viewBox="0 0 24 24" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle 
              cx="12" 
              cy="12" 
              r="10" 
              stroke="currentColor" 
              strokeWidth="2" 
              opacity="0.2"
            />
            <path 
              d="M12 2C6.47715 2 2 6.47715 2 12" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round"
            />
          </svg>
          {hasContent && <span>{children}</span>}
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={16} />}
          {hasContent && <span>{children}</span>}
          {Icon && iconPosition === 'right' && <Icon size={16} />}
        </>
      )}
    </button>
  );
}
