import { STATUS_DISPLAY } from '../../utils/constants';

/**
 * Global Status Badge Component
 * Displays status with consistent colors and styling
 */
export default function StatusBadge({
  status,
  size = 'md',
  outline = false,
  className = '',
}) {
  const config = STATUS_DISPLAY[String(status || '').toLowerCase()] || STATUS_DISPLAY.info;
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-2.5 py-1.5 text-xs',
    lg: 'px-3 py-2 text-sm',
  };

  const baseClasses = outline
    ? `border ${config.border} ${config.color} rounded-full font-medium inline-flex items-center gap-1 ${sizeClasses[size] || sizeClasses.md}`
    : `${config.bg} border ${config.border} ${config.color} rounded-full font-semibold inline-flex items-center gap-1 ${sizeClasses[size] || sizeClasses.md}`;

  return (
    <span className={`${baseClasses} ${className}`}>
      {config.label}
    </span>
  );
}
