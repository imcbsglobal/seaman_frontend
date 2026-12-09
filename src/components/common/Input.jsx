/**
 * Global Input Component
 * Wrapper for text inputs with consistent styling
 */
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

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
  showPasswordToggle = false,
  capitalizeFullName = false,
  upper = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);

  // Handle Full Name capitalization
  const handleFullNameChange = (e) => {
    if (capitalizeFullName) {
      const uppercaseValue = e.target.value
        .replace(/[^a-zA-Z\s]/g, '') // Allow only letters and spaces
        .toUpperCase(); // Convert to all uppercase
      onChange({ ...e, target: { ...e.target, value: uppercaseValue } });
    } else if (upper) {
      const uppercaseValue = e.target.value.toUpperCase();
      onChange({ ...e, target: { ...e.target, value: uppercaseValue } });
    } else {
      onChange(e);
    }
  };

  const baseClasses = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400';
  const focusClasses = 'focus:border-tide focus:ring-2 focus:ring-tide/25';
  const errorClasses = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/25' : '';
  const disabledClasses = disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : '';

  const inputClasses = `${baseClasses} ${focusClasses} ${errorClasses} ${disabledClasses} ${className}`.trim();

  const inputType = showPasswordToggle && type === 'password' 
    ? (showPassword ? 'text' : 'password') 
    : type;

  return (
    <div className={`block ${containerClassName}`}>
      {label && (
        <label className="mb-1 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-600">*</span>}
        </label>
      )}
      
      <div className="relative">
        <input
          type={inputType}
          className={`${inputClasses} ${showPasswordToggle && type === 'password' ? 'pr-9' : ''}`}
          disabled={disabled}
          placeholder={placeholder}
          value={value}
          onChange={capitalizeFullName ? handleFullNameChange : onChange}
          maxLength={maxLength}
          min={min}
          max={max}
          step={step}
          autoComplete={autoComplete}
          {...props}
        />
        
        {showPasswordToggle && type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 transition-colors"
            tabIndex="-1"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      
      {error && (
        <p className="mt-0.5 text-xs text-red-600">{error}</p>
      )}
      
      {hint && !error && (
        <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>
      )}
    </div>
  );
}
