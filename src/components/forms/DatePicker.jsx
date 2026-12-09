import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, parseDate } from '../../utils/dateUtils';

function parseValue(value, valueFormat) {
  if (!value) return null;
  if (valueFormat === 'iso') {
    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
  }
  return parseDate(value);
}

function formatValue(date, valueFormat) {
  if (valueFormat === 'iso') {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return formatDate(date);
}

/**
 * Global Date Picker Component
 * Displays DD-MM-YYYY format
 */
export default function DatePicker({
  label,
  hint,
  error,
  required = false,
  disabled = false,
  value = '',
  onChange,
  valueFormat = 'display',
  placeholder = 'DD-MM-YYYY',
  min,
  max,
  containerClassName = '',
  compact = false,
}) {
  const pickerRef = useRef(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [displayMonth, setDisplayMonth] = useState(() => {
    if (value) {
      const d = parseValue(value, valueFormat);
      return d ? new Date(d.getFullYear(), d.getMonth()) : new Date();
    }
    return new Date();
  });

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setShowCalendar(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, []);

  const monthName = displayMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1).getDay();

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const handleDateSelect = (date) => {
    onChange?.(formatValue(date, valueFormat));
    setDisplayMonth(new Date(date.getFullYear(), date.getMonth()));
    setShowCalendar(false);
  };

  const minDate = parseValue(min, valueFormat);
  const maxDate = parseValue(max, valueFormat);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const isOutOfRange = (date) =>
    (minDate && date < minDate) || (maxDate && date > maxDate);

  const handlePrevMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1));
  };

  return (
    <div ref={pickerRef} className={`block ${containerClassName}`}>
      {label && (
        <label className={compact ? 'mb-0.5 block text-xs font-medium leading-4 text-slate-700' : 'mb-1.5 block text-sm font-medium text-slate-700'}>
          {label}
          {required && <span className="text-red-600">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          type="text"
          disabled={disabled}
          readOnly
          value={value ? formatDate(parseValue(value, valueFormat)) : ''}
          placeholder={placeholder}
          onClick={() => !disabled && setShowCalendar(!showCalendar)}
          className={`w-full rounded-md border border-slate-300 bg-white ${compact ? 'h-8 px-2 py-1 text-xs' : 'px-3 py-2.5 text-sm'} outline-none transition-all cursor-pointer focus:border-tide focus:ring-2 focus:ring-tide/25 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed ${
            error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/25' : ''
          }`}
        />

        {showCalendar && (
          <div className="absolute top-full left-0 mt-1 z-50 rounded-lg border border-slate-200 bg-white shadow-lg p-4 w-80">
            {/* Month Navigation */}
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-slate-100 rounded transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <h3 className="text-sm font-semibold">{monthName}</h3>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-slate-100 rounded transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <div key={day} className="text-xs font-medium text-slate-600 text-center py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => day && handleDateSelect(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day))}
                  disabled={!day || isOutOfRange(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day))}
                  className={`w-full h-8 text-xs rounded transition-colors ${
                    !day || isOutOfRange(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day))
                      ? 'text-slate-300'
                      : value === formatValue(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day), valueFormat)
                      ? 'bg-tide text-white font-semibold'
                      : 'hover:bg-slate-100'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            {/* Quick Options */}
            <div className="border-t border-slate-100 mt-3 pt-3 grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => handleDateSelect(new Date())}
                disabled={isOutOfRange(new Date())}
                className="text-xs px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleDateSelect(yesterday)}
                disabled={isOutOfRange(yesterday)}
                className="text-xs px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                Yesterday
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      )}

      {hint && !error && (
        <span className="mt-1 block text-xs text-slate-500">{hint}</span>
      )}
    </div>
  );
}
