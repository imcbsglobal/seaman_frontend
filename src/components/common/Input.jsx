/**
 * Global Input Component
 * Wrapper for text inputs with consistent styling
 */
export default function Input({
  label,
  hint,
  error,
  required = false,
  className = '',
  containerClassName = '',
  type = 'text',
  disabled = false,
  placeholder,
  value,
  onChange,
  maxLength,
  min,
  max,
  step,
  autoComplete,
  ...props
}) {
  const baseClasses = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors placeholder:text-slate-400';
  const focusClasses = 'focus:border-tide focus:ring-2 focus:ring-tide/25';
  const errorClasses = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/25' : '';
  const disabledClasses = disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : '';

  const inputClasses = `${baseClasses} ${focusClasses} ${errorClasses} ${disabledClasses} ${className}`.trim();

  return (
    <div className={`block ${containerClassName}`}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-600">*</span>}
        </label>
      )}
      
      <input
        type={type}
        className={inputClasses}
        disabled={disabled}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        min={min}
        max={max}
        step={step}
        autoComplete={autoComplete}
        {...props}
      />
      
      {error && (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      )}
      
      {hint && !error && (
        <span className="mt-1 block text-xs text-slate-500">{hint}</span>
      )}
    </div>
  );
}
