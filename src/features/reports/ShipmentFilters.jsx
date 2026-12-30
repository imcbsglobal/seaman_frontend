import { useMemo } from 'react';
import { FilterX } from 'lucide-react';
import { DatePicker, SearchBar } from '../../components';
import { COMPACT_FIELD_CLASS, COMPACT_LABEL_CLASS } from '../../utils/uiStyles';
import { selectors as shipmentSelectors } from './shipmentReport';

const labelCls = `mb-1 block ${COMPACT_LABEL_CLASS}`;
const fieldCls = COMPACT_FIELD_CLASS;

export default function ShipmentFilters({ rows, filters, onChange, onClear, report, dateLabel, placeholder, selectors = shipmentSelectors }) {
  const filterOptions = useMemo(() => selectors.map((selector) => ({
    ...selector,
    options: selector.options ?? [...new Set(rows.map(selector.read ?? ((row) => row[selector.key])).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b))
      .map((value) => [value, value]),
  })), [rows, selectors]);

  return (
    <div
      role="search"
      aria-label={`${report} filters`}
      className="ui-panel grid min-w-[69rem] grid-cols-[2.7fr_1.3fr_1.35fr_1fr_1fr_1.35fr_1.1fr_1.1fr_auto] items-end gap-2 p-3"
    >
      <div className="min-w-0">
        <span className={labelCls}>Search</span>
        <SearchBar
          className="!h-8 items-center !px-2 !py-1 !shadow-none [&_input]:text-xs"
          placeholder={placeholder}
          value={filters.search}
          onChange={(value) => onChange('search', value)}
        />
      </div>
      {filterOptions.map(({ key, label, all, options }) => (
        <label key={key} className="min-w-0">
          <span className={labelCls}>{label}</span>
          <select
            className={fieldCls}
            value={filters[key]}
            onChange={(event) => onChange(key, event.target.value)}
          >
            <option value="">{all}</option>
            {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      ))}

      <div className="min-w-0">
        <DatePicker
          label={`${dateLabel} From`}
          allowPast
          clearable
          max={filters.dateTo}
          value={filters.dateFrom}
          onChange={(value) => onChange('dateFrom', value)}
          valueFormat="iso"
          compact
        />
      </div>

      <div className="min-w-0">
        <DatePicker
          label={`${dateLabel} To`}
          allowPast
          clearable
          min={filters.dateFrom}
          value={filters.dateTo}
          onChange={(value) => onChange('dateTo', value)}
          valueFormat="iso"
          compact
        />
      </div>

      <button
        type="button"
        title="Clear filters"
        aria-label="Clear filters"
        onClick={onClear}
        disabled={!Object.values(filters).some(Boolean)}
        className="grid size-8 place-items-center rounded-md border border-slate-300 bg-white text-tide enabled:hover:bg-red-50 disabled:cursor-not-allowed disabled:text-slate-400"
      >
        <FilterX size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
