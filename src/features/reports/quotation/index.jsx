import ReportPreview from '../ReportPreview';
import ShipmentFilters from '../ShipmentFilters';
import { formatDate } from '../../../utils/dateUtils';
import SectionHeading from "../../../shared/SectionHeading";
import LoadingState from "../../../shared/LoadingState";
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ListChecks,
  Download, Eye, FileText, Pencil,
  ChevronDown, ChevronUp, ArrowUpDown,
} from 'lucide-react';
import { apiFetch } from '../../../shared/api';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import { useToast } from '../../../context/useToast';
import { Pagination, StatusBadge, Table } from '../../../components';
import PageHeader from '../../../shared/PageHeader';
import {
  PAGE_WIDTH_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '../../../utils/uiStyles';
import { STATUS_DISPLAY } from '../../../utils/constants';
import { extractErrorMessage } from '../../../utils/errorFormatter';

const QUOTATION_URL = '/transactions/quotations/';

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

const getNumber = (q) => q.quotation_number || `Q${q.id}`;
const getCustomer = (q) => getRelationName(q, 'customer_detail', 'customer');
const getFrom = (q) => getRelationName(q, 'destination_from_detail', 'destination_from') || q.destination_from_obj?.name || '-';
const getTo = (q) => getRelationName(q, 'destination_to_detail', 'destination_to') || q.destination_to_obj?.name || '-';
const getRoute = (q) => `${getFrom(q)} \u2192 ${getTo(q)}`;

const emptyFilters = {
  search: '', customerName: '', lineName: '', route: '',
  dateFrom: '', dateTo: '', rateType: '', status: '',
};

const selectors = [
  { key: 'customerName', label: 'Customer', all: 'All customers', read: getCustomer },
  { key: 'lineName', label: 'Line', all: 'All lines', read: getLineName },
  { key: 'route', label: 'Route', all: 'All routes', read: getRoute },
];

const quotationSelectors = [
  ...selectors,
  { key: 'rateType', label: 'Rate Type', all: 'All types', options: [
    ['SPOT', 'Spot'], ['MARKET', 'Market'], ['CONTRACT', 'Contract'],
  ] },
  { key: 'status', label: 'Status', all: 'All statuses', options: [
    ['PENDING', 'Pending'], ['CLOSED', 'Closed'], ['REJECTED', 'Rejected'],
  ] },
];

function filterQuotations(quotations, filters) {
  const search = filters.search.trim().toLowerCase();
  return quotations.filter((q) => {
    if (search && ![getNumber(q), getCustomer(q), getLineName(q)].some(
      (value) => value.toLowerCase().includes(search)
    )) return false;
    if (selectors.some(({ key, read }) => filters[key] && read(q) !== filters[key])) return false;
    if (filters.rateType && q.rate_type?.toUpperCase() !== filters.rateType) return false;
    if (filters.status && (q.status || 'PENDING').toUpperCase() !== filters.status) return false;
    const date = getDateKey(q.date);
    if ((filters.dateFrom || filters.dateTo) && !date) return false;
    return (!filters.dateFrom || date >= filters.dateFrom) && (!filters.dateTo || date <= filters.dateTo);
  });
}

const fmtDateTime = (v) => {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '-';
  const date = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
};

const getStatusColor = (status) => {
  const config = STATUS_DISPLAY[String(status || '').toLowerCase()] || STATUS_DISPLAY.info;
  return `${config.bg} ${config.color} border ${config.border}`;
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
  const navigate = useNavigate();
  const formatMoney = useCurrencyFormatter();
  const { showToast } = useToast();

  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(null); // Track which quotation is being updated

  const [filters, setFilters] = useState(emptyFilters);
  // Sort state
  const [sortField, setSortField] = useState('date');
  const [sortDir, setSortDir] = useState('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal state for preview
  const [previewQuote, setPreviewQuote] = useState(null);

  const fetchQuotations = useCallback(async () => {
    // The list serializer includes the same customer, port and line item details as the detail endpoint.
    const rows = [];
    let query = '?page_size=100';
    do {
      const page = await apiFetch(`${QUOTATION_URL}${query}`);
      rows.push(...(page.results || page));
      query = page.next ? new URL(page.next, window.location.href).search : '';
    } while (query);
    return rows.map((q) => ({ ...q, details: q.details || [], _savedRemarks: q.remarks || '' }));
  }, []);

  useEffect(() => {
    let active = true;
    fetchQuotations()
      .then((list) => {
        if (active) setQuotations(list);
      })
      .catch((err) => {
        console.error('Failed to load quotations:', err);
        if (!active) return;
        const message = `Failed to load quotations: ${extractErrorMessage(err)}`;
        setError(message);
        showToast(message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fetchQuotations, showToast]);

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    try {
      setQuotations(await fetchQuotations());
    } catch (err) {
      console.error('Failed to load quotations:', err);
      const message = `Failed to load quotations: ${extractErrorMessage(err)}`;
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const filtered = filterQuotations(quotations, filters);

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
    setFilters(emptyFilters);
    setCurrentPage(1);
  };

  const handleStatusChange = async (quotation, newStatus) => {
    if (quotation.status !== 'PENDING' || newStatus !== 'REJECTED') return;
    const remarks = (quotation.remarks || '').trim();
    if (!remarks) {
      showToast('Add remarks before rejecting this quotation', 'error');
      return;
    }

    setUpdating(quotation.id);
    try {
      const response = await apiFetch(`${QUOTATION_URL}${quotation.id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus, remarks }),
      });
      
      // Update the quotation in the state
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quotation.id
            ? { ...q, status: newStatus, ...response }
            : q
        )
      );
      
      showToast('Status updated successfully', 'success');
    } catch (err) {
      console.error('Failed to update status:', err);
      showToast(`Failed to update status: ${extractErrorMessage(err)}`, 'error');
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
      showToast(`Failed to update remarks: ${extractErrorMessage(err)}`, 'error');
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
      getNumber(q),
      q.date,
      getCustomer(q) || '-',
      getLineName(q) || '-',
      getFrom(q),
      getTo(q),
      q.rate_type,
      (q.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0),
      (q.details || []).length,
      q.created_at,
    ]);

    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotations-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    showToast("Quotation CSV download started", "success");
  };

  const handleExportPDF = () => {
    showToast('PDF export functionality coming soon', 'info');
  };

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const visiblePage = Math.min(currentPage, totalPages || 1);
  const startIdx = (visiblePage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIdx, startIdx + itemsPerPage);

  if (loading) {
    return (
      <LoadingState>Loading quotations…</LoadingState>
    );
  }

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex h-full min-h-0 flex-col gap-4 overflow-hidden`}>
      <PageHeader icon={FileText}
        title="Quotation Reports"
        spacing="none"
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

      <ShipmentFilters
        report="Quotation"
        dateLabel="Quotation"
        placeholder="Quotation no., customer or line"
        selectors={quotationSelectors}
        rows={quotations}
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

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
          { key: 'id', label: <SortHeader label="Quotation No" field="id" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, q) => <span className="font-semibold text-slate-900">{getNumber(q)}</span> },
          { key: 'date', label: <SortHeader label="Date" field="date" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => formatDate(value) || '-' },
          { key: 'customer', label: <SortHeader label="Customer" field="customer" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, q) => getRelationName(q, 'customer_detail', 'customer') || '-' },
          { key: 'line', label: <SortHeader label="Line" field="line" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, q) => getLineName(q) || '-' },
          { key: 'route', label: 'Route', render: (_, q) => getRoute(q) },
          { key: 'rate_type', label: 'Rate Type', render: (value) => <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">{value}</span> },
          { key: 'total', label: <SortHeader label="Total" field="total" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, className: 'text-right', render: (_, q) => <span className="font-semibold tabular-nums text-slate-900">{formatMoney((q.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0))}</span> },
          { key: 'items', label: 'Items', className: 'text-center', render: (_, q) => (q.details || []).length },
          { key: 'status', label: 'Status', className: 'text-center', render: (_, q) => q.status === 'PENDING' ? (
            <select
              value={q.status}
              onChange={(e) => handleStatusChange(q, e.target.value)}
              disabled={updating === q.id}
              className={`rounded-full border px-2 py-1 text-xs font-semibold cursor-pointer ${getStatusColor(q.status)} ${
                updating === q.id ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <option value="PENDING">Pending</option>
              <option value="REJECTED">Rejected</option>
            </select>
          ) : (
            <StatusBadge status={q.status} size="sm" />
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
              disabled={updating === q.id || q.status !== 'PENDING'}
              className={`w-full max-w-xs rounded border border-slate-300 px-2 py-1 text-xs focus:border-tide focus:outline-none focus:ring-2 focus:ring-tide/25 ${
                updating === q.id || q.status !== 'PENDING' ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            />
          ) },
          { key: 'actions', label: 'Actions', className: 'text-center', render: (_, q) => (
            <div className="flex items-center justify-center gap-1">
              <button onClick={() => setPreviewQuote(q)} title="View details" aria-label="View quotation" className={btnIcon}><Eye size={16} /></button>
              <button onClick={() => navigate('/seaexport/sea-export/quotation', { state: { editId: q.id } })} title="Edit quotation" aria-label="Edit quotation" className={btnIcon}><Pencil size={16} /></button>
            </div>
          ) },
        ]}
        data={paginatedData}
        searchable={false}
        sortable={false}
        paginated={false}
        maxHeight={null}
        className="min-h-0 flex-1"
        scrollContainerClassName="min-h-0 flex-1 overflow-auto"
        dense
        tableClassName="w-full table-fixed text-xs"
        emptyState={{ title: 'No quotations found', description: 'Try adjusting your filters or create a new quotation', icon: FileText }}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={visiblePage}
          totalPages={totalPages}
          pageSize={itemsPerPage}
          total={filteredData.length}
          onPageChange={setCurrentPage}
          showPageSizeOptions={false}
        />
      )}

      {previewQuote && (
        <ReportPreview
          icon={FileText}
          title={`Quotation ${getNumber(previewQuote)}`}
          onClose={() => setPreviewQuote(null)}
          total={formatMoney(previewQuote.details.reduce((sum, item) => sum + Number(item.total || 0), 0))}
          summary={[
            ['Quotation date', formatDate(previewQuote.date)], ['Valid till', formatDate(previewQuote.validity_date)],
            ['Customer', getCustomer(previewQuote)], ['Status', <StatusBadge status={previewQuote.status || 'PENDING'} size="sm" />],
          ]}
          customer={previewQuote.customer_detail || previewQuote.customer}
          shipment={[
            ['Line', getLineName(previewQuote)], ['Port of Loading', getFrom(previewQuote)],
            ['Port of Discharge', getTo(previewQuote)], ['Rate Type', previewQuote.rate_type],
            ['Goods Type', previewQuote.goods_type], ['Items', previewQuote.details.length],
            ['Created By', previewQuote.created_by], ['Created At', fmtDateTime(previewQuote.created_at)],
          ]}
        >
          <div>
            <p className="text-[11px] leading-4 text-slate-600">Remarks</p>
            <p className="whitespace-pre-wrap break-words text-xs font-medium text-slate-900">{previewQuote.remarks || '-'}</p>
          </div>
          <section>
            <SectionHeading icon={ListChecks} className="mb-2">Line items</SectionHeading>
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
            />
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-semibold tabular-nums">
                {formatMoney(previewQuote.details.reduce((sum, item) => sum + Number(item.quantity) * Number(item.rate), 0))}
              </span>
            </div>
          </section>
        </ReportPreview>
      )}
    </div>
  );
}
