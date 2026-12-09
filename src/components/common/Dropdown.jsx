import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X } from 'lucide-react';

/**
 * Global Dropdown Component
 * Supports single select, multi-select, and searchable options
 */
export default function Dropdown({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  options = [], // [{label: string, value: any}, ...]
  value,
  onChange,
  placeholder = 'Select an option',
  multi = false,
  searchable = false,
  clearable = false,
  className = '',
  containerClassName = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter options based on search
  const filteredOptions = searchable
    ? options.filter(opt => opt.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  // Get selected option(s)
  const getSelectedLabel = () => {
    if (multi) {
      const selected = options.filter(opt => Array.isArray(value) && value.includes(opt.value));
      return selected.length > 0
        ? selected.length === 1
          ? selected[0].label
          : `${selected.length} selected`
        : placeholder;
    }

    const selected = options.find(opt => opt.value === value);
    return selected ? selected.label : placeholder;
  };

  const handleSelect = (optionValue) => {
    if (multi && Array.isArray(value)) {
      const newValue = value.includes(optionValue)
        ? value.filter(v => v !== optionValue)
        : [...value, optionValue];
      onChange(newValue);
    } else {
      onChange(optionValue);
      setIsOpen(false);
      setSearchTerm('');
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(multi ? [] : null);
  };

  return (
    <div className={`block ${containerClassName}`} ref={containerRef}>
      {label && (
        <label className="mb-1 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-600">*</span>}
        </label>
      )}

      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className={`w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-left text-sm outline-none transition-colors focus:border-tide focus:ring-2 focus:ring-tide/25 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
            error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/25' : ''
          } ${className}`}
        >
          <div className="flex items-center justify-between">
            <span className={multi && Array.isArray(value) && value.length > 0 ? 'text-slate-900' : 'text-slate-700'}>
              {getSelectedLabel()}
            </span>
            <div className="flex items-center gap-1 ml-2">
              {clearable && value && (typeof value === 'string' || (Array.isArray(value) && value.length > 0)) && (
                <X size={16} className="text-slate-400 hover:text-slate-600" onClick={handleClear} />
              )}
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </div>
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-slate-200 bg-white shadow-lg">
            {searchable && (
              <div className="border-b border-slate-100 p-2">
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>
            )}

            <div className="max-h-60 overflow-y-auto">
              {filteredOptions.length > 0 ? (
                filteredOptions.map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={`w-full text-left px-3 py-2.5 text-sm border-0 transition-colors ${
                      (multi ? value?.includes(option.value) : value === option.value)
                        ? 'bg-tide text-white'
                        : 'text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))
              ) : (
                <div className="px-3 py-4 text-center text-xs text-slate-500">No options found</div>
              )}
            </div>
          </div>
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
