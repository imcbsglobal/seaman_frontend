import { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import SearchBar from './SearchBar';
import Pagination from './Pagination';
import EmptyState from '../data-display/EmptyState';
import { formatTableValue } from '../../utils/formatUtils';
import { DEFAULT_PAGE_SIZE } from '../../utils/constants';

const formatHeaderLabel = (label) => {
  if (typeof label !== 'string' || label.length === 0) return label;
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
};

/**
 * Global Table Component
 * Comprehensive table with sorting, pagination, search, and row selection
 */
export default function Table({
  columns = [], // [{key: string, label: string, sortable?: boolean, width?: string, cellClassName?: string}, ...]
  data = [],
  loading = false,
  error = null,
  searchable = true,
  sortable = true,
  paginated = true,
  selectable = false,
  initialPageSize = DEFAULT_PAGE_SIZE,
  onRowClick,
  rowClassName = () => '',
  onSelectionChange,
  renderCell, // Custom cell renderer: (value, key, row) => ReactNode
  emptyState,
  className = '',
  containerClassName = '',
  scrollContainerClassName = '',
  tableClassName = '',
  footerContainerClassName = 'shrink-0',
  footerContent,
  maxHeight = '600px',
  scrollContainerRef,
  dense = false,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [pageSize, setPageSize] = useState(initialPageSize);

  // Filter data
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;

    const query = searchQuery.toLowerCase();
    return data.filter(row =>
      columns.some(col => {
        const value = row[col.key];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(query);
      })
    );
  }, [data, searchQuery, columns]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortable || !sortConfig.key) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      let comparison;
      if (typeof aValue === 'string') {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === 'number') {
        comparison = aValue - bValue;
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  }, [filteredData, sortConfig, sortable]);

  // Paginate data
  const paginatedData = useMemo(() => {
    if (!paginated) return sortedData;

    const startIdx = (currentPage - 1) * pageSize;
    return sortedData.slice(startIdx, startIdx + pageSize);
  }, [sortedData, currentPage, pageSize, paginated]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const handleSort = (columnKey) => {
    setSortConfig(prev => ({
      key: columnKey,
      direction: prev.key === columnKey && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
    setCurrentPage(1);
  };

  const handleRowSelect = (rowId, selected) => {
    const newSelected = new Set(selectedRows);
    if (selected) {
      newSelected.add(rowId);
    } else {
      newSelected.delete(rowId);
    }
    setSelectedRows(newSelected);
    onSelectionChange?.(Array.from(newSelected));
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIds = paginatedData.map((_, idx) => idx);
      setSelectedRows(new Set(allIds));
      onSelectionChange?.(allIds);
    } else {
      setSelectedRows(new Set());
      onSelectionChange?.([]);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 rounded-lg border border-slate-200 bg-white">
        <Loader2 size={32} className="animate-spin text-slate-400 mb-2" />
        <p className="text-sm text-slate-600">Loading data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <p className="text-sm text-red-700">{error}</p>
      </div>
    );
  }

  const rowHeight = dense ? 'py-2' : 'py-2.5';
  const cellPadding = dense ? 'px-3' : 'px-4';

  return (
    <div className={className}>
      {/* Search Bar - Right aligned and compact */}
      {searchable && (
        <div className="mb-4 flex justify-end">
          <div className="w-80">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search table..."
            />
          </div>
        </div>
      )}

      {/* Table */}
      {paginatedData.length > 0 ? (
        <>
          <div className={`flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white ${containerClassName}`}>
            {/* Table Container with Internal Scrollbar */}
            <div ref={scrollContainerRef} className={`overflow-x-auto overflow-y-auto flex-1 ${scrollContainerClassName}`} style={{ maxHeight: maxHeight || undefined }}>
              <table className={`w-full text-left text-sm border-collapse bg-white ${tableClassName}`}>
                {/* Header */}
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-slate-200 bg-slate-100">
                    {selectable && (
                      <th className={`${cellPadding} ${rowHeight} w-10 font-semibold text-slate-700 text-xs tracking-wide`}>
                        <input
                          type="checkbox"
                          checked={selectedRows.size === paginatedData.length && paginatedData.length > 0}
                          onChange={handleSelectAll}
                          className="size-4 rounded border-slate-300 cursor-pointer"
                        />
                      </th>
                    )}
                    {columns.map(col => (
                      <th
                        key={col.key}
                        onClick={() => col.sortable && sortable && handleSort(col.key)}
                        className={`${cellPadding} ${rowHeight} font-semibold text-slate-700 text-xs tracking-wide ${
                          col.sortable && sortable ? 'cursor-pointer hover:text-slate-700 transition-colors' : ''
                        } ${col.width || ''} ${col.className || ''}`}
                      >
                        <div className={`flex items-center gap-1.5 ${col.headerClassName || ''}`}>
                          {formatHeaderLabel(col.label)}
                          {col.sortable && sortable && (
                            sortConfig.key === col.key ? (
                              sortConfig.direction === 'asc' ? (
                                <ChevronUp size={14} className="text-slate-700" />
                              ) : (
                                <ChevronDown size={14} className="text-slate-700" />
                              )
                            ) : (
                              <ChevronUp size={14} className="text-slate-300" />
                            )
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                {/* Body */}
                <tbody className="bg-white">
                  {paginatedData.map((row, idx) => (
                    <tr
                      key={row.id || idx}
                      onClick={() => onRowClick?.(row)}
                      className={`border-b border-slate-100 transition-colors hover:bg-red-50/60 last:border-b-0 ${onRowClick ? 'cursor-pointer' : ''} ${rowClassName(row, idx)}`}
                    >
                      {selectable && (
                        <td className={`${cellPadding} ${rowHeight}`} onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedRows.has(idx)}
                            onChange={e => handleRowSelect(idx, e.target.checked)}
                            className="size-4 rounded border-slate-300 cursor-pointer"
                          />
                        </td>
                      )}
                      {columns.map(col => (
                        <td key={col.key} className={`${cellPadding} ${rowHeight} text-slate-700 ${col.className || ''} ${col.cellClassName || ''}`}>
                          {col.render
                            ? col.render(row[col.key], row)
                            : renderCell
                            ? renderCell(row[col.key], col.key, row)
                            : formatTableValue(row[col.key])
                          }
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {footerContent && (
              <div className={footerContainerClassName}>
                <table className={`w-full text-left text-sm border-collapse ${tableClassName}`}>
                  {footerContent}
                </table>
              </div>
            )}

            {/* Pagination */}
            {paginated && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                total={sortedData.length}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            )}
          </div>
        </>
      ) : (
        <EmptyState
          title={emptyState?.title || 'No data found'}
          description={emptyState?.description || 'Try adjusting your search or filters'}
          icon={emptyState?.icon}
        />
      )}
    </div>
  );
}
