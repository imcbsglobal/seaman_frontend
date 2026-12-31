import ReportPreview from '../ReportPreview';
import SectionHeading from "../../../shared/SectionHeading";
import LoadingState from "../../../shared/LoadingState";
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Download, Eye, FileText, Receipt, Pencil, ChevronDown, ChevronUp, ArrowUpDown } from 'lucide-react';
import ShipmentFilters from '../ShipmentFilters';
import { emptyFilters, fetchReportPages, reportRows, selectors } from '../shipmentReport';
import DetailFields from '../../sea-export/DetailFields';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import { useToast } from '../../../context/useToast';
import { extractErrorMessage } from '../../../utils/errorFormatter';
import { Pagination, Table } from '../../../components';
import PageHeader from '../../../shared/PageHeader';
import {
  PAGE_WIDTH_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '../../../utils/uiStyles';
import { fetchBillingItems, fetchVessels, fetchLines, fetchPorts, fetchUsers } from '../../sea-export/booking/bookingApi';

const INVOICE_URL = '/transactions/invoices/';
const BOOKING_URL = '/transactions/bookings/';
const btnSecondary = SECONDARY_BUTTON_CLASS;
const btnIcon =
  'inline-flex size-10 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 ' +
  'transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide';

const idOf = (value) => (value && typeof value === 'object' ? value.id : value);
const dateKey = (value) => String(value || '').slice(0, 10);
const fmtDate = (value) => {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : '-';
};
const chargeTotal = (charge) => Number(charge.total ?? Number(charge.qty || 0) * Number(charge.rate || 0));
const invoiceTotal = (invoice) => (invoice.blRecord?.charges || []).reduce((sum, charge) => sum + chargeTotal(charge), 0);
const route = (invoice) => `${invoice.portLoad || '-'} \u2192 ${invoice.portDisch || '-'}`;

function SortHeader({ label, field, sortField, sortDir, onSort }) {
  const isActive = sortField === field;
  return (
    <button onClick={() => onSort(field)} className="flex items-center gap-1.5 font-semibold hover:text-slate-900">
      {label}
      {isActive
        ? (sortDir === 'asc' ? <ChevronUp size={14} className="text-tide" /> : <ChevronDown size={14} className="text-tide" />)
        : <ArrowUpDown size={14} className="text-slate-400" />}
    </button>
  );
}

function filterInvoices(invoices, filters) {
  const search = filters.search.trim().toLowerCase();
  return invoices.filter((invoice) => {
    const booking = invoice.bookingRecord;
    if (search && ![
      invoice.invoice_number, invoice.customerName, booking.customerName, booking.job_number,
      invoice.blRecord?.bl_number, booking.master_bl_number, booking.voyage_number,
      invoice.vesselName, invoice.lineName, invoice.portLoad, invoice.portDisch, booking.ref_no,
    ].some((value) => String(value ?? '').toLowerCase().includes(search))) return false;
    if (selectors.some(({ key }) => filters[key] && invoice[key] !== filters[key])) return false;
    const date = dateKey(invoice.invoice_date);
    if ((filters.dateFrom || filters.dateTo) && !date) return false;
    return (!filters.dateFrom || date >= filters.dateFrom) && (!filters.dateTo || date <= filters.dateTo);
  });
}

function InvoicePreview({ invoice, onClose, formatMoney }) {
  const { bookingRecord: booking, blRecord: bl } = invoice;
  return (
    <ReportPreview
      icon={DollarSign}
      title={`Invoice ${invoice.invoice_number}`}
      onClose={onClose}
      total={formatMoney(invoiceTotal(invoice))}
      summary={[
        ['Invoice date', fmtDate(invoice.invoice_date)], ['Job No.', booking.job_number],
        ['B/L No.', bl?.bl_number], ['Customer', invoice.customerName || '-'],
      ]}
      customer={booking.customer_detail || booking.customer}
      shipment={[
        ['Date of Sailing', fmtDate(booking.date_of_sailing)], ['Vessel', invoice.vesselName],
        ['Line', invoice.lineName], ['Port of Loading', invoice.portLoad],
        ['Port of Discharge', invoice.portDisch], ['Master B/L No.', booking.master_bl_number],
        ['Voyage No.', booking.voyage_number], ['Ref No.', booking.ref_no], ['Via', booking.via],
        ['User', invoice.userName],
      ]}
    >
      {bl && (
        <section>
          <SectionHeading icon={FileText} className="mb-2">B/L details</SectionHeading>
          <DetailFields columns="md:grid-cols-4" fields={[
            ['Country of Origin', bl.country_of_origin], ['Receipt Place', bl.receipt_place],
            ['Delivery Place', bl.delivery_place], ['Signed on behalf', bl.signed_on_behalf],
            ['Freight', bl.freight], ['Collect Charge', bl.collect_charge], ['Delivery Via', bl.via],
          ]} />
        </section>
      )}
      <section>
        <SectionHeading icon={Receipt} className="mb-2">Charges</SectionHeading>
        <Table
          columns={[
            { key: 'charge_name', label: 'Charge', render: (value) => value || '-' },
            { key: 'narration', label: 'Narration', render: (value) => value || '-' },
            { key: 'job_number', label: 'Job No.', render: (value, charge) => charge.manual ? '-' : value || booking.job_number || '-' },
            { key: 'qty', label: 'Qty', className: 'text-right', render: (value) => Number(value || 0).toFixed(2) },
            { key: 'rate', label: 'Rate', className: 'text-right', render: (value) => formatMoney(value) },
            { key: 'total', label: 'Total', className: 'text-right', render: (_, charge) => formatMoney(chargeTotal(charge)) },
          ]}
          data={bl?.charges || []}
          searchable={false}
          sortable={false}
          paginated={false}
          maxHeight={null}
          emptyState={{ title: 'No charges on this B/L', icon: Receipt }}
        />
      </section>
    </ReportPreview>
  );
}

export default function InvoiceReport() {
  const navigate = useNavigate();
  const formatMoney = useCurrencyFormatter();
  const { showToast } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(emptyFilters);
  const [sortField, setSortField] = useState('invoice_date');
  const [sortDir, setSortDir] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const itemsPerPage = 10;

  const fetchReportData = useCallback(async () => {
    const [invoiceRows, bookings, billingItems, vessels, lines, ports, users] = await Promise.all([
      fetchReportPages(INVOICE_URL), fetchReportPages(BOOKING_URL), fetchBillingItems(),
      fetchVessels(), fetchLines(), fetchPorts(), fetchUsers(),
    ]);
    const bookingsById = new Map(reportRows(bookings, vessels, lines, ports).map((b) => [String(b.id), b]));
    const userNames = new Map(users.map((user) => [String(user.id), user.name || user.username]));
    return invoiceRows.map((invoice) => {
      const bookingRecord = bookingsById.get(String(idOf(invoice.booking_id ?? invoice.booking))) || {};
      const blId = idOf(invoice.bl_id ?? invoice.bl);
      const sourceBl = (bookingRecord?.bls || []).find((bl) => String(bl.id) === String(blId));
      const sourceCharges = sourceBl?.charges || [];
      const savedInvoiceLines = invoice.lines || [];
      const savedLines = savedInvoiceLines.filter((line) => idOf(line.booking_charge) != null);
      const manualLines = savedInvoiceLines
        .filter((line) => idOf(line.booking_charge) == null && String(line.manual_charge || "").trim())
        .map((line) => ({
          id: `manual-${line.id}`,
          manual: true,
          charge: line.manual_charge,
          narration: line.narration || "",
          job_number: "",
          qty: 1,
          rate: Number(line.manual_amount || 0),
          total: Number(line.manual_amount || 0),
          charge_name: billingItems.find((item) => String(item.code) === String(line.manual_charge))?.name
            || line.manual_charge,
        }));
      const charges = savedInvoiceLines.length
        ? [
          ...savedLines.map((line) => {
            const chargeId = idOf(line.booking_charge);
            const sourceCharge = sourceCharges.find((charge) => String(charge.id) === String(chargeId));
            const charge = { ...sourceCharge, ...line };
            return {
              ...charge,
              job_number: line.job_number,
              charge_name: billingItems.find((item) => String(item.code) === String(charge.charge))?.name
                || charge.charge
                || "-",
            };
          }),
          ...manualLines,
        ]
        : sourceCharges.map((charge) => ({
            ...charge,
            job_number: bookingRecord?.job_number || "",
            charge_name: billingItems.find((item) => String(item.code) === String(charge.charge))?.name
              || charge.narration
              || charge.charge,
          }));
      const blRecord = sourceBl ? {
        ...sourceBl,
        charges,
      } : null;
      return {
        ...invoice, bookingRecord, blRecord,
        customerName: invoice.party || bookingRecord.customerName || '',
        userName: userNames.get(String(bookingRecord.user_master_id)) || bookingRecord.created_by,
        vesselName: bookingRecord.vesselName,
        lineName: bookingRecord.lineName,
        portLoad: bookingRecord.portLoad,
        portDisch: bookingRecord.portDisch,
      };
    });
  }, []);

  useEffect(() => {
    let active = true;
    fetchReportData()
      .then((data) => {
        if (active) {
          setInvoices(data);
          setError('');
        }
      })
      .catch((err) => {
        console.error('Failed to load invoices:', err);
        if (!active) return;
        const message = `Failed to load invoices: ${extractErrorMessage(err)}`;
        setError(message);
        showToast(message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [fetchReportData, showToast]);

  const handleRetry = async () => {
    setLoading(true);
    setError('');
    try {
      setInvoices(await fetchReportData());
    } catch (err) {
      console.error('Failed to load invoices:', err);
      const message = `Failed to load invoices: ${extractErrorMessage(err)}`;
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const filtered = filterInvoices(invoices, filters);
    return filtered.sort((a, b) => {
      let aValue;
      let bValue;
      switch (sortField) {
        case 'job_number':
          aValue = a.bookingRecord?.job_number || '';
          bValue = b.bookingRecord?.job_number || '';
          break;
        case 'total':
          aValue = invoiceTotal(a);
          bValue = invoiceTotal(b);
          break;
        default:
          aValue = sortField === 'invoice_date' ? dateKey(a.invoice_date) : String(a[sortField] || '').toLocaleLowerCase();
          bValue = sortField === 'invoice_date' ? dateKey(b.invoice_date) : String(b[sortField] || '').toLocaleLowerCase();
      }
      if (aValue < bValue) return sortDir === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [invoices, filters, sortField, sortDir]);

  const handleSort = (field) => {
    setCurrentPage(1);
    if (sortField === field) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters((previous) => ({ ...previous, [field]: value }));
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    if (!filteredData.length) {
      showToast('No data to export', 'info');
      return;
    }
    const headers = [
      'Invoice No', 'Invoice Date', 'Job No', 'B/L No', 'Customer', 'Master B/L No',
      'Date of Sailing', 'Vessel', 'Voyage No', 'Line', 'Port of Loading', 'Port of Discharge', 'Total Amount',
    ];
    const rows = filteredData.map((invoice) => [
      invoice.invoice_number, fmtDate(invoice.invoice_date), invoice.bookingRecord.job_number,
      invoice.blRecord?.bl_number, invoice.customerName, invoice.bookingRecord.master_bl_number,
      fmtDate(invoice.bookingRecord.date_of_sailing), invoice.vesselName, invoice.bookingRecord.voyage_number,
      invoice.lineName, invoice.portLoad, invoice.portDisch, invoiceTotal(invoice),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `invoices-${new Date().toISOString().split('T')[0]}.csv`;
    anchor.click();
    window.URL.revokeObjectURL(url);
    showToast("Invoice CSV download started", "success");
  };

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (loading) {
    return (
      <LoadingState>Loading invoices…</LoadingState>
    );
  }

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex h-full min-h-0 flex-col gap-4 overflow-hidden`}>
      <PageHeader icon={DollarSign}
        title="Invoice Reports"
        spacing="none"
        actions={<button onClick={handleExportCSV} className={btnSecondary}><Download size={16} /> CSV</button>}
      />

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <button type="button" onClick={handleRetry} className={btnSecondary}>Retry</button>
          </div>
        </div>
      )}

      <ShipmentFilters
        report="Invoice"
        dateLabel="Invoice"
        placeholder="Invoice, job, B/L, customer, vessel, voyage or line"
        rows={invoices}
        filters={filters}
        onChange={handleFilterChange}
        onClear={() => { setFilters(emptyFilters); setCurrentPage(1); }}
      />

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>
          Showing <span className="font-semibold text-slate-900">{paginatedData.length}</span> of{' '}
          <span className="font-semibold text-slate-900">{filteredData.length}</span> invoices
        </span>
      </div>

      <Table
        columns={[
          { key: 'invoice_number', label: <SortHeader label="Invoice No" field="invoice_number" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, invoice) => <span className="font-semibold text-slate-900">{invoice.invoice_number}</span> },
          { key: 'invoice_date', label: <SortHeader label="Date" field="invoice_date" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => fmtDate(value) },
          { key: 'job_number', label: <SortHeader label="Job No" field="job_number" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (_, invoice) => invoice.bookingRecord?.job_number || '-' },
          { key: 'bl_number', label: <span>B/L No.</span>, render: (_, invoice) => invoice.blRecord?.bl_number || '-' },
          { key: 'customerName', label: <SortHeader label="Customer" field="customerName" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, render: (value) => value || '-' },
          { key: 'master_bl_number', label: <span>Master B/L No.</span>, render: (_, row) => row.bookingRecord.master_bl_number || '-' },
          { key: 'date_of_sailing', label: 'Sailing', render: (_, row) => fmtDate(row.bookingRecord.date_of_sailing) },
          { key: 'vesselName', label: 'Vessel', render: (value) => value || '-' },
          { key: 'voyage_number', label: 'Voyage', render: (_, row) => row.bookingRecord.voyage_number || '-' },
          { key: 'lineName', label: 'Line', render: (value) => value || '-' },
          { key: 'route', label: 'Route', render: (_, row) => route(row) },
          { key: 'total', label: <SortHeader label="Total" field="total" sortField={sortField} sortDir={sortDir} onSort={handleSort} />, className: 'text-right', render: (_, invoice) => <span className="font-semibold tabular-nums text-slate-900">{formatMoney(invoiceTotal(invoice))}</span> },
          { key: 'actions', label: 'Actions', className: 'text-center', render: (_, invoice) => (
            <div className="flex items-center justify-center gap-1">
              <button onClick={() => setPreviewInvoice(invoice)} title="View invoice details" aria-label="View invoice" className={btnIcon}><Eye size={16} /></button>
              <button onClick={() => navigate('/seaexport/sea-export/invoice', { state: { editId: invoice.id } })} title="Edit invoice" aria-label="Edit invoice" className={btnIcon}><Pencil size={16} /></button>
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
        emptyState={{ title: 'No invoices found', description: 'Try adjusting your filters or create an invoice', icon: Download }}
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

      {previewInvoice && (
        <InvoicePreview invoice={previewInvoice} formatMoney={formatMoney} onClose={() => setPreviewInvoice(null)} />
      )}
    </div>
  );
}
