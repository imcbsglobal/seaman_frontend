import { Search, X } from 'lucide-react';

/**
 * Global Search Bar Component
 * Consistent search interface across the application
 */
export default function SearchBar({
  value = '',
  onChange,
  placeholder = 'Search...',
  disabled = false,
  onClear,
  className = '',
}) {
  const handleClear = () => {
    onChange?.('');
    onClear?.();
  };

  return (
    <div className={`flex h-10 gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus-within:border-tide focus-within:ring-2 focus-within:ring-tide/25 ${className}`}>
      <Search size={16} className="flex-shrink-0 text-slate-400" />
      <input
        type="text"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange?.(e.target.value)}
        disabled={disabled}
        className="min-w-0 flex-1 outline-none text-sm placeholder-slate-500 bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
      />
      {value && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
