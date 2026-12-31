import { FIELD_LABEL_CLASS } from '../../utils/uiStyles';
/**
 * Searchable Dropdown Component
 * Allows users to search/filter options in a dropdown list
 * 
 * Props:
 *   value: Selected option value (ID or similar)
 *   onChange: Callback when selection changes (called with the value)
 *   options: Array of objects with { id, name } or { id, label }
 *   placeholder: Placeholder text
 *   disabled: Whether the dropdown is disabled
 *   label: Optional label above the dropdown
 *   labelKey: Key to use for display text (default: 'name')
 *   valueKey: Key to use for value (default: 'id')
 *   required: Whether field is required
 *   error: Error message to display
 *   className: Additional classes for the wrapper
 */

import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X, Loader2 } from 'lucide-react';

export default function SearchableDropdown({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  disabled = false,
  label,
  labelKey = 'name',
  valueKey = 'id',
  required = false,
  error,
  className = '',
  isLoading = false,
  portal = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [portalPosition, setPortalPosition] = useState(null);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Find the selected option
  const selectedOption = options.find((opt) => opt[valueKey] === value);

  // Filter options based on search term
  const filteredOptions = options.filter((opt) =>
    opt[labelKey].toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        !dropdownRef.current?.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen || !portal) return undefined;

    const updatePosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 8;
      const spaceAbove = rect.top - 8;
      const openAbove = spaceBelow < 190 && spaceAbove > spaceBelow;
      const availableSpace = openAbove ? spaceAbove : spaceBelow;
      const maxHeight = Math.min(260, Math.max(100, availableSpace));
      const width = Math.min(Math.max(rect.width, 200), window.innerWidth - 16);
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
      const top = openAbove
        ? Math.max(8, rect.top - maxHeight - 4)
        : Math.min(rect.bottom + 4, window.innerHeight - maxHeight - 8);

      setPortalPosition({ top, left, width, maxHeight });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, portal, filteredOptions.length]);

  // Focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && filteredOptions.length > 0) {
      e.preventDefault();
      handleSelect(filteredOptions[0]);
    }
  };

  const handleSelect = (option) => {
    onChange?.(option[valueKey]);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.(null);
    setSearchTerm('');
  };

  // Determine if we're in a compact context (like a table cell)
  const isCompact = className?.includes('text-xs');
  
  const baseButtonClasses = isCompact
    ? 'flex items-center justify-between gap-1 w-full rounded-md border bg-white px-1 py-1 text-xs text-slate-800 outline-none transition-colors h-7'
    : 'flex items-center justify-between gap-2 w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-800 outline-none transition-colors';
  const borderClasses = error
    ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/25'
    : isOpen
    ? 'border-tide focus:border-tide focus:ring-2 focus:ring-tide/25'
    : 'border-slate-300 hover:border-slate-400 focus:border-tide focus:ring-2 focus:ring-tide/25';
  const disabledClasses = disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : '';

  return (
    <div className={`block ${className}`} ref={containerRef}>
      {label && (
        <label className={FIELD_LABEL_CLASS}>
          {label}
          {required && <span className="text-red-600">*</span>}
        </label>
      )}

      <div className="relative">
        {/* Container for button and clear button */}
        <div className="relative">
          {/* Button/Input Trigger */}
          <button
            ref={triggerRef}
            type="button"
            onClick={() => !disabled && setIsOpen(!isOpen)}
            disabled={disabled}
            className={`${baseButtonClasses} ${borderClasses} ${disabledClasses}`}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
          >
            <span className={selectedOption ? 'text-slate-800' : 'text-slate-500'}>
              {selectedOption ? selectedOption[labelKey] : placeholder}
            </span>
            <ChevronDown
              size={isCompact ? 14 : 16}
              className={`text-slate-400 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Clear button positioned absolutely over the button */}
          {selectedOption && value && !isCompact && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-7 top-1/2 -translate-y-1/2 rounded p-0.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 z-10"
              aria-label="Clear selection"
              tabIndex={-1}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Search Input in Dropdown */}
        {isOpen && (!portal || portalPosition) && (() => {
          const dropdown = (
            <div
              ref={dropdownRef}
              className={`${portal
                ? 'fixed z-[110]'
                : 'absolute top-full left-0 right-0 z-50 mt-1 w-full'} rounded-md border border-slate-200 bg-white shadow-lg shadow-slate-900/10 ring-1 ring-slate-900/5 overflow-hidden`}
              style={portal ? {
                top: portalPosition.top,
                left: portalPosition.left,
                width: portalPosition.width,
                maxHeight: portalPosition.maxHeight,
              } : { minWidth: '200px' }}
              role="listbox"
            >
            {/* Search Field */}
            <div className="border-b border-slate-100 p-2">
              <input
                ref={inputRef}
                type="text"
                placeholder={`Search ${placeholder.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-sm placeholder:text-slate-400 outline-none focus:border-tide focus:ring-1 focus:ring-tide/40"
              />
            </div>

            {/* Options List */}
            <div
              ref={listRef}
              className="max-h-48 overflow-y-auto"
              style={portal ? { maxHeight: Math.max(60, portalPosition.maxHeight - 60) } : undefined}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 p-4 text-sm text-slate-500">
                  <Loader2 size={14} className="animate-spin text-tide" />
                  Loading...
                </div>
              ) : filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                  <button
                    key={option[valueKey]}
                    type="button"
                    onClick={() => handleSelect(option)}
                    className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                      option[valueKey] === value
                        ? 'bg-tide/10 text-tide font-medium'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    role="option"
                    aria-selected={option[valueKey] === value}
                  >
                    {option[labelKey]}
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-sm text-slate-500">
                  No options found
                </div>
              )}
            </div>
          </div>
          );
          return portal ? createPortal(dropdown, document.body) : dropdown;
        })()}
      </div>

      {error && <p className="mt-0.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
