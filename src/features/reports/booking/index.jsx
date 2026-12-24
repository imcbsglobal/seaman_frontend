import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Download, Eye, Loader2, FileText, Filter, X,
  ChevronDown, ChevronUp, ArrowUpDown,
} from 'lucide-react';
import { apiFetch } from '../../../shared/api';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import { useToast } from '../../../context/useToast';
import { extractErrorMessage } from '../../../utils/errorFormatter';
import { DatePicker, Pagination, Table } from '../../../components';
import PageHeader from '../../../shared/PageHeader';
import {
  FIELD_CONTROL_CLASS,
  PAGE_WIDTH_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '../../../utils/uiStyles';
import { fetchVessels, fetchLines, fetchPorts } from '../../sea-export/booking/bookingApi';

const BOOKING_URL = '/transactions/bookings/';

const labelCls = 'mb-0.5 block text-xs font-medium leading-4 text-slate-700';
const fieldCls = `${FIELD_CONTROL_CLASS} !h-8 !px-2 !py-1 !text-xs`;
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

const fmtDateTime = (v) => {
  if (!v) return '-';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '-';
  const date = `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
};

const fmtNum = (v) => (v ? Number(v.toFixed(3)).toLocaleString() : '-');

const chargeAmount = (c) => (c.total != null ? num(c.total) : num(c.qty) * num(c.rate));
const blCharges = (bl) => (bl.charges || []).reduce((s, c) => s + chargeAmount(c), 0);
const bookingCharges = (b) => (b.bls || []).reduce((s, bl) => s + blCharges(bl), 0);
const bookingSum = (b, field) => (b.bls || []).reduce((s, bl) => s + num(bl[field]), 0);
const containerCount = (b) => (b.bls || []).reduce((s, bl) => s + (bl.containers || []).length, 0);

function SortHeader({ label, field, sortField, sortDir, onSort }) {
  const isActive = sortField === field;
  const displayLabel = label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
  return (
    <button onClick={() => onSort(field)} className="flex items-center gap-1.5 font-semibold hover:text-slate-900">
      {displayLabel}
      {isActive ? (
        sortDir === 'asc' ? <ChevronUp size={14} className="text-tide" /> : <ChevronDown size={14} className="text-tide" />
      ) : (
        <ArrowUpDown size={14} className="text-slate-400" />
      )}
    </button>
  );
}

const emptyFilters = { search: '', vessel: '', line: '', portDisch: '', dateFrom: '', dateTo: '' };

export default function BookingReport() {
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

  const nameMaps = useMemo(() => {
    const toMap = (list) => new Map(list.map((x) => [x.id, x.name]));
    return { vessel: toMap(vessels), line: toMap(lines), port: toMap(ports) };
  }, [vessels, lines, ports]);

  const vesselName = (id) => nameMaps.vessel.get(id) || '';
  const lineName = (id) => nameMaps.line.get(id) || '';
  const portName = (id) => nameMaps.port.get(id) || '';

  const fetchAll = useCallback(async () => {
    const res = await apiFetch(`${BOOKING_URL}?page_size=100`);
    return Array.isArray(res) ? res : res.results || [];
  }, []);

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
      .catch((err) => console.error('Failed to load master data:', err));

    return () => { active = false; };
  }, [fetchAll, showToast]);

  const handleRetry = async () => {
    setLoading(true);
    try {
      setBookings(await fetchAll());
    } catch (err) {
      console.error('Failed to load bookings:', err);
      const errorMsg = extractErrorMessage(err);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const search = filters.search.trim().toLocaleLowerCase();

    const filtered = bookings.filter((b) => {
      if (search) {
        const hay = [b.job_number, b.booking_number, b.master_bl_number, b.voyage_number]
          .join(' ')
          .toLocaleLowerCase();
        if (!hay.includes(search)) return false;
      }
      if (filters.vessel && String(b.vessel) !== filters.vessel) return false;
      if (filters.line && String(b.line) !== filters.line) return false;
      if (filters.portDisch && String(b.port_of_discharge) !== filters.portDisch) return false;

      const d = dateKey(b.date);
      if (filters.dateFrom && d < filters.dateFrom) return false;
      if (filters.dateTo && d > filters.dateTo) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      let aVal;
      let bVal;
      switch (sortField) {
        case 'vessel': 
          aVal = (a.vessel_name || vesselName(a.vessel)).toLocaleLowerCase(); 
          bVal = (b.vessel_name || vesselName(b.vessel)).toLocaleLowerCase(); 
          break;
        case 'line': 
          aVal = (a.line_name || lineName(a.line)).toLocaleLowerCase(); 
          bVal = (b.line_name || lineName(b.line)).toLocaleLowerCase(); 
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, filters, sortField, sortDir, nameMaps]);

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
      'Job No', 'Ref No', 'Date', 'Date of Sailing', 'Vessel', 'Voyage No', 'Master B/L No',
      'Line', 'Via', 'Port of Loading', 'Port of Discharge',
      'BLs', 'Containers', 'Total Pkg', 'Gross Wt (KG)', 'Total CBM', 'Charges Total',
    ];

    const rows = filteredData.map((b) => [
      b.job_number,
      b.booking_number,
      fmtDate(b.date),
      fmtDate(b.date_of_sailing),
      vesselName(b.vessel),
      b.voyage_number,
      b.master_bl_number,
      lineName(b.line),
      b.via,
      portName(b.port_of_loading),
      portName(b.port_of_discharge),
      (b.bls || []).length,
      containerCount(b),
      bookingSum(b, 'total_packages'),
      bookingSum(b, 'gross_weight'),
      bookingSum(b, 'total_cbm'),
      bookingCharges(b),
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
  };

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIdx, startIdx + itemsPerPage);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 size={18} className="animate-spin text-tide" />
        Loading bookings…
      </div>
    );
  }

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex flex-col gap-4`}>
      <PageHeader
        title="Booking Reports"
        spacing="compact"
        actions={
          <button onClick={handleExportCSV} className={btnSecondary}>
            <Download size={16} /> CSV
          </button>
        }
      />

      {/* Filters */}
      <div className="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Filter size={16} /> Filters
          </h2>
          {Object.values(filters).some((v) => v) && (
            <button onClick={handleClearFilters} className="text-xs font-semibold text-tide hover:text-tide/80">
              Clear filters
            </button>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
          <div className="min-w-0">
            <label className={labelCls}>Search</label>
            <input
              type="text"
              placeholder="Job / Ref / B/L / Voyage…"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className={fieldCls}
            />
          </div>

          <div className="min-w-0">
            <label className={labelCls}>Vessel</label>
            <select value={filters.vessel} onChange={(e) => handleFilterChange('vessel', e.target.value)} className={fieldCls}>
              <option value="">All vessels</option>
              {vessels.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>

          <div className="min-w-0">
            <label className={labelCls}>Line</label>
            <select value={filters.line} onChange={(e) => handleFilterChange('line', e.target.value)} className={fieldCls}>
              <option value="">All lines</option>
              {lines.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>

          <div className="min-w-0">
            <label className={labelCls}>Port of Discharge</label>
            <select value={filters.portDisch} onChange={(e) => handleFilterChange('portDisch', e.target.value)} className={fieldCls}>
              <option value="">All ports</option>
              {ports.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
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
        </div>
      </div>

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
          { key: 'date', label: <SortHeader label="Date" field="date" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => fmtDate(value) },
          { key: 'date_of_sailing', label: <SortHeader label="Sailing" field="date_of_sailing" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => fmtDate(value) },
          { key: 'vessel', label: <SortHeader label="Vessel" field="vessel" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, b) => b.vessel_name || vesselName(b.vessel) || '-' },
          { key: 'voyage_number', label: 'Voyage', render: (value) => value || '-' },
          { key: 'line', label: <SortHeader label="Line" field="line" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, b) => b.line_name || lineName(b.line) || '-' },
          { key: 'route', label: 'Route', render: (_, b) => `${portName(b.port_of_loading) || '-'} → ${portName(b.port_of_discharge) || '-'}` },
          { key: 'bls', label: 'BLs', className: 'text-center', render: (_, b) => (b.bls || []).length },
          { key: 'containers', label: 'Containers', className: 'text-center', render: (_, b) => containerCount(b) },
          { key: 'packages', label: 'Pkgs', className: 'text-right', render: (_, b) => fmtNum(bookingSum(b, 'total_packages')) },
          { key: 'weight', label: 'Wt (KG)', className: 'text-right', render: (_, b) => fmtNum(bookingSum(b, 'gross_weight')) },
          { key: 'cbm', label: 'CBM', className: 'text-right', render: (_, b) => fmtNum(bookingSum(b, 'total_cbm')) },
          { key: 'charges', label: <SortHeader label="Charges" field="charges" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, className: 'text-right', render: (_, b) => formatMoney(bookingCharges(b)) },
          { key: 'actions', label: 'Actions', className: 'text-center', render: (_, b) => <button onClick={() => setPreviewBooking(b)} title="View details" className={btnIcon}><Eye size={16} /></button> },
        ]}
        data={paginatedData}
        searchable={false}
        sortable={false}
        paginated={false}
        maxHeight={null}
        tableClassName="min-w-[1200px]"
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

      {/* Preview Modal */}
      {previewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-md bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-slate-900">
                Job {previewBooking.job_number}
                <span className="ml-2 text-sm font-normal text-slate-500">{previewBooking.booking_number}</span>
              </h2>
              <button onClick={() => setPreviewBooking(null)} className="text-slate-500 hover:text-slate-700">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 px-6 py-4">
              {/* Header summary */}
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  ['Date', fmtDate(previewBooking.date)],
                  ['Date of Sailing', fmtDate(previewBooking.date_of_sailing)],
                  ['Vessel', previewBooking.vessel_name || vesselName(previewBooking.vessel) || '-'],
                  ['Voyage No.', previewBooking.voyage_number || '-'],
                  ['Master B/L No.', previewBooking.master_bl_number || '-'],
                  ['Line', previewBooking.line_name || lineName(previewBooking.line) || '-'],
                  ['Agent (Discharge Port)', previewBooking.via || '-'],
                  ['Port of Loading', portName(previewBooking.port_of_loading) || '-'],
                  ['Port of Discharge', portName(previewBooking.port_of_discharge) || '-'],
                  ['Created By', previewBooking.created_by || '-'],
                  ['Created At', fmtDateTime(previewBooking.created_at)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
                    <p className="mt-0.5 text-sm font-medium text-slate-900">{value}</p>
                  </div>
                ))}
              </div>

              {/* BLs */}
              {(previewBooking.bls || []).length === 0 && (
                <p className="text-sm text-slate-500">No BLs on this booking.</p>
              )}

              {(previewBooking.bls || []).map((bl, i) => (
                <div key={bl.id ?? i} className="space-y-3 rounded-md border border-slate-200 p-4">
                  <h3 className="font-bold text-slate-900">
                    BL {bl.bl_number || `#${i + 1}`}
                    {bl.bl_type && <span className="ml-2 text-sm font-normal text-slate-500">{bl.bl_type}</span>}
                  </h3>

                  <div className="grid gap-3 md:grid-cols-3">
                    {[
                      ['Shipper', bl.shipper],
                      ['Consignee', bl.consignee],
                      ['Notify', bl.notify],
                      ['Total Pkg.', bl.total_packages],
                      ['Gross Wt (KG)', bl.gross_weight],
                      ['Total (CBM)', bl.total_cbm],
                      ['Freight', bl.freight],
                      ['Port of Delivery', portName(bl.port_of_delivery)],
                      ['Country of Origin', bl.country_of_origin],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
                        <p className="mt-0.5 text-sm text-slate-900">{value || '-'}</p>
                      </div>
                    ))}
                  </div>

                  {bl.description && (
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Description of goods</p>
                      <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-700">{bl.description}</p>
                    </div>
                  )}

                  {/* Containers */}
                  {(bl.containers || []).length > 0 && (
                    <div className="overflow-x-auto rounded-md border border-slate-200">
                      <Table
                        columns={[
                          { key: 'container_number', label: 'Container #' },
                          { key: 'seal_number', label: 'Seal #' },
                        ]}
                        data={bl.containers}
                        searchable={false}
                        sortable={false}
                        paginated={false}
                        maxHeight={null}
                        containerClassName="rounded-none border-0"
                      />
                    </div>
                  )}

                  {/* Charges */}
                  {(bl.charges || []).length > 0 && (
                    <div className="overflow-x-auto rounded-md border border-slate-200">
                      <Table
                        columns={[
                          { key: 'charge', label: 'Charge', render: (value) => value || '-' },
                          { key: 'narration', label: 'Narration', render: (value) => value || '-' },
                          { key: 'qty', label: 'Qty', className: 'text-right', render: (value) => num(value).toFixed(2) },
                          { key: 'rate', label: 'Rate', className: 'text-right', render: (value) => formatMoney(num(value)) },
                          { key: 'total', label: 'Total', className: 'text-right', render: (_, c) => formatMoney(chargeAmount(c)) },
                        ]}
                        data={bl.charges}
                        searchable={false}
                        sortable={false}
                        paginated={false}
                        maxHeight={null}
                        containerClassName="rounded-none border-0"
                      />
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">BL charges total</span>
                    <span className="font-semibold text-slate-900">{formatMoney(blCharges(bl))}</span>
                  </div>
                </div>
              ))}

              {/* Grand total */}
              <div className="rounded-lg bg-slate-50 p-4">
                <div className="flex justify-between text-base">
                  <span className="font-bold text-slate-900">Total Charges</span>
                  <span className="text-lg font-bold text-tide">{formatMoney(bookingCharges(previewBooking))}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3">
              <button onClick={() => setPreviewBooking(null)} className={btnSecondary}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}