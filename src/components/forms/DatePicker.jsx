import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, parseDate, getToday } from '../../utils/dateUtils';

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
  placeholder = 'DD-MM-YYYY',
  min,
  max,
  containerClassName = '',
}) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [displayMonth, setDisplayMonth] = useState(() => {
    if (value) {
      const d = parseDate(value);
      return d ? new Date(d.getFullYear(), d.getMonth()) : new Date();
    }
    return new Date();
  });

  const monthName = displayMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(displayMonth.getFullYear(), displayMonth.getMonth(), 1).getDay();

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const handleDateClick = (day) => {
    const dateStr = formatDate(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day));
    onChange?.(dateStr);
    setShowCalendar(false);
  };

  const handlePrevMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setDisplayMonth(new Date(displayMonth.getFullYear(), displayMonth.getMonth() + 1));
  };

  return (
    <div className={`block ${containerClassName}`}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-red-600">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          type="text"
          disabled={disabled}
          readOnly
          value={value}
          placeholder={placeholder}
          onClick={() => !disabled && setShowCalendar(!showCalendar)}
          className={`w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition-all cursor-pointer focus:border-tide focus:ring-2 focus:ring-tide/25 disabled:bg-slate-50 disabled:text-slate-500 disabled:cursor-not-allowed ${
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
                  onClick={() => day && handleDateClick(day)}
                  disabled={!day}
                  className={`w-full h-8 text-xs rounded transition-colors ${
                    !day
                      ? 'text-slate-300'
                      : value === formatDate(new Date(displayMonth.getFullYear(), displayMonth.getMonth(), day))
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
                onClick={() => handleDateClick(new Date().getDate())}
                className="text-xs px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() - 1);
                  handleDateClick(d.getDate());
                }}
                className="text-xs px-2 py-1 rounded bg-slate-50 hover:bg-slate-100 transition-colors"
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
