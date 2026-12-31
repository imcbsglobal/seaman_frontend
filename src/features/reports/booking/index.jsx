import ReportPreview from '../ReportPreview';
import AttachmentPreview from '../../../shared/AttachmentPreview';
import DetailFields from '../../sea-export/DetailFields';
import SectionHeading from "../../../shared/SectionHeading";
import LoadingState from "../../../shared/LoadingState";
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Download, Eye, FileText, Receipt, Container, Pencil,
  ChevronDown, ChevronUp, ArrowUpDown,
} from 'lucide-react';
import ShipmentFilters from '../ShipmentFilters';
import { emptyFilters, fetchReportPages, reportRows, selectors } from '../shipmentReport';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import { useToast } from '../../../context/useToast';
import { extractErrorMessage } from '../../../utils/errorFormatter';
import { Pagination, StatusBadge, Table } from '../../../components';
import PageHeader from '../../../shared/PageHeader';
import {
  PAGE_WIDTH_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '../../../utils/uiStyles';
import { fetchVessels, fetchLines, fetchPorts } from '../../sea-export/booking/bookingApi';

const BOOKING_URL = '/transactions/bookings/';

const btnSecondary = SECONDARY_BUTTON_CLASS;
const btnIcon =
  'inline-flex size-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 ' +
  'transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide';
/* ---------- helpers ---------- */

const num = (v) => parseFloat(v) || 0;
const dateKey = (v) => String(v || '').slice(0, 10);

const fmtDate = (v) => {
  const m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '-';
};

const chargeAmount = (c) => (c.total != null ? num(c.total) : num(c.qty) * num(c.rate));
const blCharges = (bl) => (bl.charges || []).reduce((s, c) => s + chargeAmount(c), 0);
const bookingCharges = (b) => (b.bls || []).reduce((s, bl) => s + blCharges(bl), 0);

function SortHeader({ label, field, sortField, sortDir, onSort }) {
  const isActive = sortField === field;
  return (
    <button onClick={() => onSort(field)} className="flex items-center gap-1.5 font-semibold hover:text-slate-900">
      {label}
      {isActive ? (
        sortDir === 'asc' ? <ChevronUp size={14} className="text-tide" /> : <ChevronDown size={14} className="text-tide" />
      ) : (
        <ArrowUpDown size={14} className="text-slate-400" />
      )}
    </button>
  );
}

function filterBookings(rows, filters) {
  const search = filters.search.trim().toLowerCase();
  return rows.filter((b) => {
    if (search && ![
      b.job_number, b.customerName, b.vesselName, b.voyage_number, b.lineName,
      b.master_bl_number, b.ref_no, b.booking_number,
    ].some((value) => String(value ?? '').toLowerCase().includes(search))) return false;
    if (selectors.some(({ key }) => filters[key] && b[key] !== filters[key])) return false;
    const sailing = dateKey(b.date_of_sailing);
    if ((filters.dateFrom || filters.dateTo) && !sailing) return false;
    return (!filters.dateFrom || sailing >= filters.dateFrom) && (!filters.dateTo || sailing <= filters.dateTo);
  });
}

export default function BookingReport() {
  const navigate = useNavigate();
  const formatMoney = useCurrencyFormatter();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Master data (to show names instead of ids)
  const [vessels, setVessels] = useState([]);
  const [lines, setLines] = useState([]);
  const [ports, setPorts] = useState([]);

  const [filters, setFilters] = useState(emptyFilters);
  const [sortField, setSortField] = useState('date');
  const [sortDir, setSortDir] = useState('desc');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [previewBooking, setPreviewBooking] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);

  const rows = useMemo(() => reportRows(bookings, vessels, lines, ports), [bookings, vessels, lines, ports]);
  const fetchAll = useCallback(() => fetchReportPages(BOOKING_URL), []);

  useEffect(() => {
    let active = true;
    
    const loadData = async () => {
      try {
        const list = await fetchAll();
        if (active) setBookings(list);
      } catch (err) {
        console.error('Failed to load bookings:', err);
        if (active) {
          const errorMsg = extractErrorMessage(err);
          showToast(errorMsg, 'error');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    Promise.all([fetchVessels(), fetchLines(), fetchPorts()])
      .then(([v, l, p]) => {
        if (!active) return;
        setVessels(v);
        setLines(l);
        setPorts(p);
      })
      .catch((err) => {
        if (active) showToast(`Failed to load booking filters: ${extractErrorMessage(err)}`, 'error');
      });

    return () => { active = false; };
  }, [fetchAll, showToast]);

  const filteredData = useMemo(() => {
    const filtered = filterBookings(rows, filters);
    return filtered.sort((a, b) => {
      let aVal;
      let bVal;
      switch (sortField) {
        case 'vesselName':
        case 'lineName':
        case 'customerName':
          aVal = a[sortField].toLowerCase();
          bVal = b[sortField].toLowerCase();
          break;
        case 'charges': aVal = bookingCharges(a); bVal = bookingCharges(b); break;
        case 'date_of_sailing': aVal = dateKey(a.date_of_sailing); bVal = dateKey(b.date_of_sailing); break;
        case 'date': aVal = dateKey(a.date) + String(a.id).padStart(10, '0'); bVal = dateKey(b.date) + String(b.id).padStart(10, '0'); break;
        default: aVal = String(a[sortField] ?? ''); bVal = String(b[sortField] ?? '');
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, filters, sortField, sortDir]);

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

  const handleExportCSV = () => {
    if (!filteredData.length) {
      showToast('No data to export', 'info');
      return;
    }

    const headers = [
      'Job No', 'Customer', 'Ref No', 'Date', 'Date of Sailing', 'Vessel', 'Voyage No', 'Master B/L No',
      'Line', 'Via', 'Port of Loading', 'Port of Discharge',
      'Charges Total', 'Status',
    ];

    const rows = filteredData.map((b) => [
      b.job_number,
      b.customerName,
      b.ref_no || b.booking_number,
      fmtDate(b.date),
      fmtDate(b.date_of_sailing),
      b.vesselName,
      b.voyage_number,
      b.master_bl_number,
      b.lineName,
      b.via,
      b.portLoad,
      b.portDisch,
      bookingCharges(b),
      b.status || '',
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    showToast("Booking CSV download started", "success");
  };

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIdx, startIdx + itemsPerPage);

  if (loading) {
    return (
      <LoadingState>Loading bookings…</LoadingState>
    );
  }

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex h-full min-h-0 flex-col gap-4 overflow-hidden`}>
      <PageHeader icon={Briefcase}
        title="Booking Reports"
        spacing="none"
        actions={
          <button onClick={handleExportCSV} className={btnSecondary}>
            <Download size={16} /> CSV
          </button>
        }
      />

      {/* Filters */}
      <ShipmentFilters
        report="Booking"
        dateLabel="Sailing"
        placeholder="Job no., customer, vessel, voyage or line"
        rows={rows}
        filters={filters}
        onChange={handleFilterChange}
        onClear={handleClearFilters}
      />

      {/* Results summary */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <span className="font-semibold text-slate-900">{paginatedData.length}</span> of{' '}
          <span className="font-semibold text-slate-900">{filteredData.length}</span> bookings
        </span>
      </div>

      {/* Table */}
      <Table
        columns={[
          { key: 'job_number', label: <SortHeader label="Job #" field="job_number" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, b) => <><div className="font-semibold text-slate-900">{b.job_number}</div><div className="text-xs text-slate-500">{b.booking_number}</div></> },
          { key: 'customerName', label: <SortHeader label="Customer" field="customerName" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => value || '-' },
          { key: 'master_bl_number', label: <SortHeader label="Master B/L No." field="master_bl_number" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => value || '-' },
          { key: 'date', label: <SortHeader label="Date" field="date" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => fmtDate(value) },
          { key: 'date_of_sailing', label: <SortHeader label="Sailing" field="date_of_sailing" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => fmtDate(value) },
          { key: 'vessel', label: <SortHeader label="Vessel" field="vesselName" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, b) => b.vesselName || '-' },
          { key: 'voyage_number', label: 'Voyage', render: (value) => value || '-' },
          { key: 'line', label: <SortHeader label="Line" field="lineName" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, b) => b.lineName || '-' },
          { key: 'route', label: 'Route', render: (_, b) => `${b.portLoad || '-'} → ${b.portDisch || '-'}` },
          { key: 'charges', label: <SortHeader label="Charges" field="charges" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, className: 'text-right', render: (_, b) => formatMoney(bookingCharges(b)) },
          { key: 'status', label: <SortHeader label="Status" field="status" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, className: 'text-center', render: (value) => (
            value ? <StatusBadge status={value} size="sm" /> : '-'
          ) },
          { key: 'actions', label: 'Actions', className: 'text-center', render: (_, b) => (
            <div className="flex items-center justify-center gap-1">
              <button onClick={() => setPreviewBooking(b)} title="View details" aria-label="View booking" className={btnIcon}><Eye size={16} /></button>
              <button onClick={() => navigate('/seaexport/sea-export/booking', { state: { editId: b.id } })} title="Edit booking" aria-label="Edit booking" className={btnIcon}><Pencil size={16} /></button>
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
        emptyState={{ title: 'No bookings found', description: 'Try adjusting your filters or create a new booking', icon: FileText }}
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

      {previewBooking && (
        <ReportPreview
          icon={Briefcase}
          title={`Booking ${previewBooking.job_number}`}
          onClose={() => setPreviewBooking(null)}
          total={formatMoney(bookingCharges(previewBooking))}
          summary={[
            ['Booking date', fmtDate(previewBooking.date)], ['Ref No.', previewBooking.ref_no || previewBooking.booking_number],
            ['Customer', previewBooking.customerName || '-'], ['Status', <StatusBadge status={previewBooking.status || 'pending'} size="sm" />],
          ]}
          customer={previewBooking.customer_detail || previewBooking.customer}
          shipment={[
            ['Date of Sailing', fmtDate(previewBooking.date_of_sailing)], ['Vessel', previewBooking.vesselName],
            ['Line', previewBooking.lineName], ['Port of Loading', previewBooking.portLoad],
            ['Port of Discharge', previewBooking.portDisch], ['Master B/L No.', previewBooking.master_bl_number],
            ['Voyage No.', previewBooking.voyage_number], ['Via', previewBooking.via],
          ]}
        >
          {(previewBooking.attachments || []).length > 0 && (
            <section className="rounded-md border border-slate-200 p-4">
              <SectionHeading as="h3" icon={FileText} className="mb-3">Booking documents</SectionHeading>
              <div className="flex flex-wrap gap-2">
                {previewBooking.attachments.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setPreviewFile(file)}
                    className="inline-flex max-w-full items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-tide hover:border-red-200 hover:bg-red-50"
                    title={`View ${file.name}`}
                  >
                    <Eye size={15} aria-hidden="true" />
                    <span className="max-w-72 truncate">{file.name}</span>
                    <span className="shrink-0 text-xs font-semibold">View</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* BLs */}
          {(previewBooking.bls || []).length === 0 && (
            <p className="text-sm text-slate-500">No BLs on this booking.</p>
          )}

          {(previewBooking.bls || []).map((bl, i) => (
            <div key={bl.id ?? i} className="space-y-3 rounded-md border border-slate-200 p-4">
              <SectionHeading as="h3" icon={FileText}>
                BL {bl.bl_number || `#${i + 1}`}
                {bl.bl_type && <span className="ml-2 text-sm font-normal text-slate-500">{bl.bl_type}</span>}
              </SectionHeading>

              <DetailFields columns="lg:grid-cols-3" fields={[
                ['Shipper', bl.shipper],
                ['Consignee', bl.consignee],
                ['Notify', bl.notify],
                ['Total Pkg.', bl.total_packages],
                ['Units', bl.units],
                ['Gross Wt (KG)', bl.gross_weight],
                ['Total (CBM)', bl.total_cbm],
                ['Freight', bl.freight],
                ['Country of Origin', bl.country_of_origin],
              ]} />

              {bl.description && (
                <div>
                  <p className="text-[11px] leading-4 text-slate-600">Description of goods</p>
                  <p className="whitespace-pre-wrap text-xs font-medium text-slate-900">{bl.description}</p>
                </div>
              )}

              {/* Seals Table */}
              {(bl.containers || []).length > 0 && (
                <section>
                  <SectionHeading as="h3" icon={Container} className="mb-2">Containers</SectionHeading>
                  <Table
                    columns={[
                      { key: 'container_number', label: 'Container #' },
                      { key: 'seal_number', label: 'Seal #' },
                      { key: 'size', label: 'Size' },
                    ]}
                    data={bl.containers}
                    searchable={false}
                    sortable={false}
                    paginated={false}
                    maxHeight={null}
                  />
                </section>
              )}

              {/* Charges */}
              {(bl.charges || []).length > 0 && (
                <section>
                  <SectionHeading as="h3" icon={Receipt} className="mb-2">Charges</SectionHeading>
                  <Table
                    columns={[
                      { key: 'charge', label: 'Charge', render: (value) => value || '-' },
                      { key: 'narration', label: 'Narration', render: (value) => value || '-' },
                      { key: 'quotation_number', label: 'Quotation #', render: (value) => value || '-' },
                      { key: 'qty', label: 'Qty', className: 'text-right', render: (value) => num(value).toFixed(2) },
                      { key: 'rate', label: 'Rate', className: 'text-right', render: (value) => formatMoney(num(value)) },
                      { key: 'total', label: 'Total', className: 'text-right', render: (_, c) => formatMoney(chargeAmount(c)) },
                    ]}
                    data={bl.charges}
                    searchable={false}
                    sortable={false}
                    paginated={false}
                    maxHeight={null}
                  />
                </section>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-slate-600">BL charges total</span>
                <span className="font-semibold text-slate-900">{formatMoney(blCharges(bl))}</span>
              </div>
            </div>
          ))}
          {previewFile && (
            <AttachmentPreview file={previewFile} onClose={() => setPreviewFile(null)} />
          )}
        </ReportPreview>
      )}
    </div>
  );
}
