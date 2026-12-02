import { BUTTON_SIZES, BUTTON_VARIANTS } from '../../utils/constants';

/**
 * Global Button Component
 * Supports multiple variants, sizes, and states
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
  // Base classes
  const baseClasses = 'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60';

  // Size classes
  const sizeClasses = {
    [BUTTON_SIZES.SM]: 'px-3 py-1.5 text-xs',
    [BUTTON_SIZES.MD]: 'px-4 py-2.5 text-sm',
    [BUTTON_SIZES.LG]: 'px-6 py-3 text-base',
  };

  // Variant classes
  const variantClasses = {
    [BUTTON_VARIANTS.PRIMARY]: 'bg-tide text-white hover:bg-tide-dark focus-visible:outline-tide',
    [BUTTON_VARIANTS.SECONDARY]: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-slate-500',
    [BUTTON_VARIANTS.DANGER]: 'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
    [BUTTON_VARIANTS.SUCCESS]: 'bg-green-600 text-white hover:bg-green-700 focus-visible:outline-green-600',
    [BUTTON_VARIANTS.GHOST]: 'text-slate-700 hover:bg-slate-100 focus-visible:outline-slate-500',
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
      disabled={disabled || loading}
      className={finalClasses}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <>
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          {children}
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon size={16} />}
          {children}
          {Icon && iconPosition === 'right' && <Icon size={16} />}
        </>
      )}
    </button>
  );
}
