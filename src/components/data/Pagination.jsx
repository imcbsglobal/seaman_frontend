import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DEFAULT_PAGE_SIZE, PAGINATION_OPTIONS } from '../../utils/constants';

/**
 * Global Pagination Component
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
    <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2">
      {/* Left: Page Size Selector */}
      {showPageSizeOptions && (
        <div className="flex items-center gap-1">
          <label className="text-xs font-medium text-slate-600">Rows per page</label>
          <select
            value={pageSize}
            onChange={e => onPageSizeChange?.(Number(e.target.value))}
            className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-medium outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-300/50 transition-all"
          >
            {PAGINATION_OPTIONS.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      )}

      {/* Center: Info */}
      {showInfo && (
        <p className="text-xs text-slate-600 font-medium flex-1 text-center">
          {total > 0 ? `Showing ${startIndex}–${endIndex} of ${total}` : 'No results'}
        </p>
      )}

      {/* Right: Navigation */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange?.(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="rounded p-0.5 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={14} className="text-slate-600" />
        </button>

        <span className="text-xs font-medium text-slate-700 px-1">
          Page <span className="font-semibold">{currentPage}</span>/<span className="font-semibold">{totalPages}</span>
        </span>

        <button
          onClick={() => onPageChange?.(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="rounded p-0.5 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={14} className="text-slate-600" />
        </button>
      </div>
    </div>
  );
}
