import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_PAGE_SIZE, PAGINATION_OPTIONS } from '../../utils/constants';

/**
 * Global Pagination Component (compact)
 */
export default function Pagination({
  currentPage = 1,
  totalPages = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  total = 0,
  onPageChange,
  onPageSizeChange,
  showPageSizeOptions = true,
  showInfo = true,
}) {
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, total);

  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-1.5">
      {/* Left: Page Size Selector */}
      {showPageSizeOptions && (
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-slate-600">Rows per page</label>
          <select
            value={pageSize}
            onChange={e => onPageSizeChange?.(Number(e.target.value))}
            className="h-7 rounded-md border border-slate-300 bg-white px-1.5 text-xs font-medium outline-none focus:border-tide focus:ring-2 focus:ring-tide/25"
          >
            {PAGINATION_OPTIONS.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      )}

      {/* Center: Info */}
      {showInfo && (
        <p className="flex-1 text-center text-xs font-medium text-slate-600">
          {total > 0 ? `Showing ${startIndex}–${endIndex} of ${total}` : 'No results'}
        </p>
      )}

      {/* Right: Navigation */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange?.(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="inline-flex size-7 items-center justify-center rounded-md border border-slate-300 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronLeft size={14} className="text-slate-600" />
        </button>

        <span className="px-1.5 text-xs font-medium text-slate-700">
          Page <span className="font-semibold">{currentPage}</span>/<span className="font-semibold">{totalPages}</span>
        </span>

        <button
          onClick={() => onPageChange?.(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="inline-flex size-7 items-center justify-center rounded-md border border-slate-300 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ChevronRight size={14} className="text-slate-600" />
        </button>
      </div>
    </div>
  );
}