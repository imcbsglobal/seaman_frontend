import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download, Eye, Loader2, FileText, Filter, X,
  ChevronDown, ChevronUp, ArrowUpDown,
} from 'lucide-react';
import { apiFetch } from '../../../shared/api';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import { useToast } from '../../../context/useToast';
import { DatePicker, Pagination, Table } from '../../../components';
import PageHeader from '../../../shared/PageHeader';
import {
  FIELD_CONTROL_CLASS,
  PAGE_WIDTH_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '../../../utils/uiStyles';

const QUOTATION_URL = '/transactions/quotations/';

const labelCls = 'mb-0.5 block text-xs font-medium leading-4 text-slate-700';
const fieldCls = `${FIELD_CONTROL_CLASS} !h-8 !px-2 !py-1 !text-xs`;
const btnSecondary = SECONDARY_BUTTON_CLASS;
const btnIcon =
  'inline-flex size-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 ' +
  'transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide';

const getRelationName = (record, detailKey, relationKey) => {
  const detail = record[detailKey];
  const relation = record[relationKey];
  return String(detail?.name ?? relation?.name ?? '');
};

// Get line name from either line_detail, line object, or manual line_name field
const getLineName = (record) => {
  // First check for manual line_name field (for manually entered lines)
  if (record.line_name) {
    return String(record.line_name);
  }
  // Fall back to line_detail or line object
  const lineDetail = record.line_detail;
  const line = record.line;
  return String(lineDetail?.name ?? line?.name ?? '');
};

const getDateKey = (value) => {
  if (!value) return '';
  const date = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10);
  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toISOString().slice(0, 10);
};

const fmtDateTime = (v) => {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '-';
  const date = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
};

const getStatusColor = (status) => {
  switch(status) {
    case 'PENDING': return 'bg-yellow-100 text-yellow-700 border border-yellow-300';
    case 'CLOSED': return 'bg-green-100 text-green-700 border border-green-300';
    case 'REJECTED': return 'bg-red-100 text-red-700 border border-red-300';
    default: return 'bg-slate-100 text-slate-700 border border-slate-300';
  }
};

function SortHeader({ label, field, sortField, sortDir, onSort }) {
  const isActive = sortField === field;
  const displayLabel = label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
  return (
    <button
      onClick={() => onSort(field)}
      className="flex items-center gap-1.5 font-semibold hover:text-slate-900"
    >
      {displayLabel}
      {isActive ? (
        sortDir === 'asc' ? (
          <ChevronUp size={14} className="text-tide" />
        ) : (
          <ChevronDown size={14} className="text-tide" />
        )
      ) : (
        <ArrowUpDown size={14} className="text-slate-400" />
      )}
    </button>
  );
}

export default function QuotationReport() {
  const formatMoney = useCurrencyFormatter();
  const { showToast } = useToast();

  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null); // Track which quotation is being updated

  // Filter state
  const [filters, setFilters] = useState({
    customerName: '',
    lineName: '',
    dateFrom: '',
    dateTo: '',
    rateType: '',
    status: '',
  });

  // Sort state
  const [sortField, setSortField] = useState('date');
  const [sortDir, setSortDir] = useState('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal state for preview
  const [previewQuote, setPreviewQuote] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const fetchQuotations = useCallback(async () => {
      const res = await apiFetch(`${QUOTATION_URL}?page_size=100`);
      const list = res.results || res;

      // Fetch full details for each quotation
      return Promise.all(
        list.map((q) =>
          apiFetch(`${QUOTATION_URL}${q.id}/`)
            .then((detail) => ({
              ...q,
              ...detail,
              details: detail.details || [],
              _savedRemarks: detail.remarks || '',
            }))
            .catch(() => ({ ...q, details: [], _savedRemarks: q.remarks || '' }))
        )
      );
  }, []);

  useEffect(() => {
    let active = true;
    fetchQuotations()
      .then((list) => {
        if (active) setQuotations(list);
      })
      .catch((err) => {
        console.error('Failed to load quotations:', err);
        if (active) setError('Failed to load quotations. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchQuotations]);

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    try {
      setQuotations(await fetchQuotations());
    } catch (err) {
      console.error('Failed to load quotations:', err);
      setError('Failed to load quotations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const filtered = quotations.filter((q) => {
      const customerFilter = filters.customerName.trim().toLocaleLowerCase();
      if (customerFilter) {
        const customerName = getRelationName(q, 'customer_detail', 'customer').toLocaleLowerCase();
        if (!customerName.includes(customerFilter)) {
          return false;
        }
      }

      const lineFilter = filters.lineName.trim().toLocaleLowerCase();
      if (lineFilter) {
        const lineName = getLineName(q).toLocaleLowerCase();
        if (!lineName.includes(lineFilter)) {
          return false;
        }
      }

      const quotationDate = getDateKey(q.date);
      if (filters.dateFrom && quotationDate < filters.dateFrom) {
        return false;
      }
      if (filters.dateTo && quotationDate > filters.dateTo) {
        return false;
      }

      if (filters.rateType && String(q.rate_type || '').toUpperCase() !== filters.rateType) {
        return false;
      }

      if (filters.status && String(q.status || 'PENDING').toUpperCase() !== filters.status) {
        return false;
      }

      return true;
    });

    // Sort
    return filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'date' || sortField === 'created_at' || sortField === 'updated_at') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      } else if (sortField === 'customer') {
        aVal = getRelationName(a, 'customer_detail', 'customer').toLocaleLowerCase();
        bVal = getRelationName(b, 'customer_detail', 'customer').toLocaleLowerCase();
      } else if (sortField === 'line') {
        aVal = getLineName(a).toLocaleLowerCase();
        bVal = getLineName(b).toLocaleLowerCase();
      } else if (sortField === 'total') {
        const qTotalA = (a.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0);
        const qTotalB = (b.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0);
        aVal = qTotalA;
        bVal = qTotalB;
      }

      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  }, [quotations, filters, sortField, sortDir]);

  const handleSort = (field) => {
    setCurrentPage(1);
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setFilters({
      customerName: '',
      lineName: '',
      dateFrom: '',
      dateTo: '',
      rateType: '',
      status: '',
    });
    setCurrentPage(1);
  };

  const handleStatusChange = async (quotationId, newStatus) => {
    setUpdating(quotationId);
    try {
      const response = await apiFetch(`${QUOTATION_URL}${quotationId}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      
      // Update the quotation in the state
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quotationId
            ? { ...q, status: newStatus, ...response }
            : q
        )
      );
      
      showToast('Status updated successfully', 'success');
    } catch (err) {
      console.error('Failed to update status:', err);
      showToast('Failed to update status', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemarksChange = async (quotationId, newRemarks) => {
    setUpdating(quotationId);
    try {
      const response = await apiFetch(`${QUOTATION_URL}${quotationId}/`, {
        method: 'PATCH',
        body: JSON.stringify({ remarks: newRemarks }),
      });
      
      // Update the quotation in the state
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quotationId ? { ...q, remarks: newRemarks, ...response } : q
        )
      );
      
      showToast('Remarks updated successfully', 'success');
    } catch (err) {
      console.error('Failed to update remarks:', err);
      showToast('Failed to update remarks', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const handleExportCSV = () => {
    if (!filteredData.length) {
      showToast('No data to export', 'info');
      return;
    }

    const headers = [
      'Quotation No',
      'Date',
      'Customer',
      'Line',
      'From Port',
      'To Port',
      'Rate Type',
      'Total Amount',
      'Items Count',
      'Created At',
    ];

    const rows = filteredData.map((q) => [
      `Q${q.id}`,
      q.date,
      q.customer?.name || '-',
      q.line?.name || '-',
      q.destination_from_obj?.name || q.destination_from?.name || '-',
      q.destination_to_obj?.name || q.destination_to?.name || '-',
      q.rate_type,
      (q.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0),
      (q.details || []).length,
      q.created_at,
    ]);

    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleExportPDF = () => {
    showToast('PDF export functionality coming soon', 'info');
  };

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIdx, startIdx + itemsPerPage);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 size={18} className="animate-spin text-tide" />
        Loading quotations…
      </div>
    );
  }

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex flex-col gap-4`}>
      <PageHeader
        title="Quotation Reports"
        spacing="compact"
        actions={
          <>
            <button onClick={handleExportCSV} className={btnSecondary}>
            <Download size={16} /> CSV
            </button>
            <button onClick={handleExportPDF} className={btnSecondary}>
            <FileText size={16} /> PDF
            </button>
          </>
        }
      />

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <button type="button" onClick={handleRetry} className={btnSecondary}>
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Filter size={16} /> Filters
          </h2>
          {Object.values(filters).some((v) => v) && (
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold text-tide hover:text-tide/80"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <div className="min-w-0">
            <label className={labelCls}>Customer</label>
            <input
              type="text"
              placeholder="Search customer…"
              value={filters.customerName}
              onChange={(e) => handleFilterChange('customerName', e.target.value)}
              className={fieldCls}
            />
          </div>

          <div className="min-w-0">
            <label className={labelCls}>Line</label>
            <input
              type="text"
              placeholder="Search line…"
              value={filters.lineName}
              onChange={(e) => handleFilterChange('lineName', e.target.value)}
              className={fieldCls}
            />
          </div>

          <div className="min-w-0">
            <DatePicker
              label="Date From"
              value={filters.dateFrom}
              onChange={(value) => handleFilterChange('dateFrom', value)}
              valueFormat="iso"
              compact
            />
          </div>

          <div className="min-w-0">
            <DatePicker
              label="Date To"
              value={filters.dateTo}
              onChange={(value) => handleFilterChange('dateTo', value)}
              valueFormat="iso"
              compact
            />
          </div>

          <div className="min-w-0">
            <label className={labelCls}>Rate Type</label>
            <select
              value={filters.rateType}
              onChange={(e) => handleFilterChange('rateType', e.target.value)}
              className={fieldCls}
            >
              <option value="">All types</option>
              <option value="SPOT">Spot</option>
              <option value="MARKET">Market</option>
              <option value="CONTRACT">Contract</option>
            </select>
          </div>

          <div className="min-w-0">
            <label className={labelCls}>Status</label>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className={fieldCls}
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CLOSED">Closed</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results summary */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <span className="font-semibold text-slate-900">{paginatedData.length}</span> of{' '}
          <span className="font-semibold text-slate-900">{filteredData.length}</span> quotations
        </span>
      </div>

      {/* Table */}
      <Table
        columns={[
          { key: 'id', label: <SortHeader label="Quotation No" field="id" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, q) => <span className="font-semibold text-slate-900">{q.quotation_number || `Q${q.id}`}</span> },
          { key: 'date', label: <SortHeader label="Date" field="date" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => new Date(value).toLocaleDateString() },
          { key: 'customer', label: <SortHeader label="Customer" field="customer" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, q) => getRelationName(q, 'customer_detail', 'customer') || '-' },
          { key: 'line', label: <SortHeader label="Line" field="line" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, q) => getLineName(q) || '-' },
          { key: 'route', label: 'Route', render: (_, q) => `${q.destination_from_detail?.name || q.destination_from?.name || '-'} → ${q.destination_to_detail?.name || q.destination_to?.name || '-'}` },
          { key: 'rate_type', label: 'Rate Type', render: (value) => <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{value}</span> },
          { key: 'total', label: <SortHeader label="Total" field="total" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, className: 'text-right', render: (_, q) => <span className="font-semibold tabular-nums text-slate-900">{formatMoney((q.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0))}</span> },
          { key: 'items', label: 'Items', className: 'text-center', render: (_, q) => (q.details || []).length },
          { key: 'status', label: 'Status', className: 'text-center', render: (_, q) => (
            <select
              value={q.status || 'PENDING'}
              onChange={(e) => handleStatusChange(q.id, e.target.value)}
              disabled={updating === q.id}
              className={`rounded border px-2 py-1 text-xs font-semibold cursor-pointer ${
                updating === q.id ? 'opacity-50 cursor-not-allowed' : ''
              } ${
                (q.status || 'PENDING') === 'PENDING'
                  ? 'bg-yellow-100 text-yellow-700 border-yellow-300'
                  : (q.status || 'PENDING') === 'CLOSED'
                  ? 'bg-green-100 text-green-700 border-green-300'
                  : 'bg-red-100 text-red-700 border-red-300'
              }`}
            >
              <option value="PENDING">PENDING</option>
              <option value="CLOSED">CLOSED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          ) },
          { key: 'remarks', label: 'Remarks', render: (_, q) => (
            <input
              type="text"
              value={q.remarks || ''}
              onChange={(e) => {
                const updatedRemarks = e.target.value;
                setQuotations((prev) => prev.map((qu) => qu.id === q.id ? { ...qu, remarks: updatedRemarks } : qu));
              }}
              onBlur={(e) => {
                if (e.target.value !== (q._savedRemarks ?? '')) handleRemarksChange(q.id, e.target.value);
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }}
              placeholder="Enter remarks..."
              disabled={updating === q.id}
              className={`w-full max-w-xs rounded border border-slate-300 px-2 py-1 text-xs focus:border-tide focus:outline-none focus:ring-2 focus:ring-tide/25 ${
                updating === q.id ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            />
          ) },
          { key: 'actions', label: 'Actions', className: 'text-center', render: (_, q) => (
            <button onClick={() => { setPreviewQuote(q); setShowPreview(true); }} title="View details" className={btnIcon}>
              <Eye size={16} />
            </button>
          ) },
        ]}
        data={paginatedData}
        searchable={false}
        sortable={false}
        paginated={false}
        maxHeight={null}
        tableClassName="min-w-[900px]"
        emptyState={{ title: 'No quotations found', description: 'Try adjusting your filters or create a new quotation', icon: FileText }}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={itemsPerPage}
          total={filteredData.length}
          onPageChange={setCurrentPage}
          showPageSizeOptions={false}
        />
      )}

      {/* Preview Modal */}
      {showPreview && previewQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-md bg-white shadow-xl">
            {/* Modal header */}
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">
                Quotation {previewQuote.quotation_number || `Q${previewQuote.id}`}
              </h2>
              <button
                onClick={() => setShowPreview(false)}
                className="text-slate-500 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal body */}
            <div className="space-y-6 px-6 py-4">
              {/* Summary */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Customer</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {previewQuote.customer_detail?.name || previewQuote.customer?.name || '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Date</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {new Date(previewQuote.date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Line</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {getLineName(previewQuote) || '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Rate Type</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {previewQuote.rate_type}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Route</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {previewQuote.destination_from_detail?.name || previewQuote.destination_from?.name || '-'} → {previewQuote.destination_to_detail?.name || previewQuote.destination_to?.name || '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Items</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {(previewQuote.details || []).length}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Created By</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {previewQuote.created_by || '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Created At</p>
                  <p className="mt-0.5 text-sm font-medium text-slate-900">
                    {fmtDateTime(previewQuote.created_at)}
                  </p>
                </div>
              </div>

              {/* Remarks */}
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Remarks</p>
                <p className="mt-0.5 text-sm text-slate-700 whitespace-pre-wrap">
                  {previewQuote.remarks || '-'}
                </p>
              </div>

              {/* Line items */}
              <div>
                <h3 className="mb-3 font-bold text-slate-900">Line Items</h3>
                <Table
                  columns={[
                    { key: 'particulars', label: 'Particulars', render: (_, item) => item.billing_item_detail?.name || item.billing_item?.name || '-' },
                    { key: 'quantity', label: 'Qty', className: 'text-right', render: (value) => parseFloat(value).toFixed(2) },
                    { key: 'rate', label: 'Rate', className: 'text-right', render: (value) => formatMoney(parseFloat(value)) },
                    { key: 'total', label: 'Total', className: 'text-right', render: (value) => <span className="font-semibold text-slate-900">{formatMoney(parseFloat(value))}</span> },
                  ]}
                  data={previewQuote.details || []}
                  searchable={false}
                  sortable={false}
                  paginated={false}
                  maxHeight={null}
                  containerClassName="rounded-md"
                />
              </div>

              {/* Totals */}
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    {formatMoney(
                      (previewQuote.details || []).reduce(
                        (sum, d) => sum + parseFloat(d.quantity) * parseFloat(d.rate),
                        0
                      )
                    )}
                  </span>
                </div>
                {/* Total Tax - COMMENTED OUT
                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-slate-600">Total Tax</span>
                  <span className="font-semibold text-slate-900">
                    {formatMoney(
                      (previewQuote.details || []).reduce((sum, d) => sum + parseFloat(d.vat_amount || 0), 0)
                    )}
                  </span>
                </div>
                */}
                <div className="mt-3 border-t border-slate-200 pt-3 flex justify-between text-base">
                  <span className="font-bold text-slate-900">Total Amount</span>
                  <span className="font-bold text-tide text-lg">
                    {formatMoney(
                      (previewQuote.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0)
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 flex gap-2">
              <button onClick={() => setShowPreview(false)} className={btnSecondary}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
