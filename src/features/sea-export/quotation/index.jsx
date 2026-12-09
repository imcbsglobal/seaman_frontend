import { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, RefreshCw, Pencil, ChevronLeft, ChevronRight,
  X, Save, Loader2, Printer,
} from 'lucide-react';
import { apiFetch } from '../../../shared/api';
import { useToast } from '../../../context/useToast';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import DatePicker from '../../../components/forms/DatePicker';
import PageHeader from '../../../shared/PageHeader';
import {
  FIELD_CONTROL_CLASS,
  FIELD_LABEL_CLASS,
  ICON_BUTTON_CLASS,
  PAGE_WIDTH_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
  DANGER_BUTTON_CLASS,
} from '../../../utils/uiStyles';

const fieldCls = `${FIELD_CONTROL_CLASS} !h-8 !px-2 !py-1 !text-xs`;
const labelCls = FIELD_LABEL_CLASS;
const shipmentLabelCls = 'mb-0.5 block text-xs font-medium leading-4 text-slate-700';

const cellCls =
  'h-7 w-full rounded-md border-0 bg-transparent px-1 py-1 text-xs text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-tide/40';
const cellNumCls = `${cellCls} text-right tabular-nums`;
const iconBtn = ICON_BUTTON_CLASS;
const compactToolBtn = `${SECONDARY_BUTTON_CLASS} !h-8 !px-3 !py-1.5 !text-xs`;
const compactPrimaryBtn = `${PRIMARY_BUTTON_CLASS} !h-8 !px-3 !py-1.5 !text-xs`;
const compactAddBtn = `${compactToolBtn} border-tide text-tide hover:bg-red-50`;
const compactIconBtn = `${ICON_BUTTON_CLASS} !size-8`;

// ---- Backend endpoint for saved quotations (adjust to your Django URL) ----
// Expected: GET list, POST create, PUT /<id>/ update, DELETE /<id>/ remove.
// Record shape: { id, date, validity_date, line_id, rate_type, destination_from,
//   destination_to, danger_goods, customer_id, include_tax, details: [{ billing_item_id,
//   cargo_size_id, quantity, rate, vat_percentage }] }
const QUOTATION_URL = '/transactions/quotations/';

const idOf = (v) => ((v && typeof v === 'object' ? v.id : v) ?? null);

const newRow = () => ({
  id: Date.now() + Math.random(),
  billing_item_id: null,
  cargo_size_id: null,
  quantity: 1,
  rate: 0,
  vat_percentage: 0,
});

function SectionTitle({ children, aside }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <span className="h-4 w-1 rounded-full bg-tide" />
        {children}
      </h2>
      {aside}
    </div>
  );
}

function PrintModal({ htmlContent, onClose }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (iframeRef.current && htmlContent) {
      const doc = iframeRef.current.contentDocument;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();
      }
    }
  }, [htmlContent]);

  const handlePrint = () => {
    if (iframeRef.current) {
      iframeRef.current.contentWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="flex h-full w-full max-w-6xl flex-col rounded-md bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Print Preview</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className={PRIMARY_BUTTON_CLASS}
            >
              <Printer size={16} /> Print
            </button>
            <button
              onClick={onClose}
              className={iconBtn}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 overflow-hidden bg-slate-50 p-4">
          <iframe
            ref={iframeRef}
            className="h-full w-full rounded-md bg-white shadow-sm"
            title="Print Preview"
            frameBorder="0"
          />
        </div>
      </div>
    </div>
  );
}

export default function QuotationForm() {
  const { showToast } = useToast();
  const formatMoney = useCurrencyFormatter();

  const initialHeader = () => ({
    date: new Date().toISOString().split('T')[0],
    validity_date: '',
    line_id: null,
    rate_type: 'SPOT',
    destination_from: null,
    destination_to: null,
    danger_goods: 'NO',
    customer_id: null,
  });

  const [header, setHeader] = useState(initialHeader);
  const [includeTax, setIncludeTax] = useState(true);
  const [lineItems, setLineItems] = useState([newRow()]);

  const [customers, setCustomers] = useState([]);
  const [lines, setLines] = useState([]);
  const [ports, setPorts] = useState([]);
  const [billingItems, setBillingItems] = useState([]);
  const [cargoSizes, setCargoSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // 'new' = blank quotation, 'edit' = browsing saved quotations
  const [mode, setMode] = useState('new');
  const [savedList, setSavedList] = useState([]);
  const [editIndex, setEditIndex] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [hasSavedQuotations, setHasSavedQuotations] = useState(false);
  const [printHtml, setPrintHtml] = useState(null);

  const tableWrapRef = useRef(null);
  const prevCount = useRef(1);

  useEffect(() => {
    const loadMasterData = async () => {
      try {
        const [customersRes, linesRes, portsRes, itemsRes, sizesRes] = await Promise.all([
          apiFetch('/masters/customers/?page_size=100'),
          apiFetch('/masters/lines/?page_size=100'),
          apiFetch('/masters/ports/?page_size=100'),
          apiFetch('/masters/billing-items/?page_size=100'),
          apiFetch('/masters/cargo-sizes/?page_size=100'),
        ]);
        setCustomers(customersRes.results || customersRes);
        setLines(linesRes.results || linesRes);
        setPorts(portsRes.results || portsRes);
        setBillingItems(itemsRes.results || itemsRes);
        setCargoSizes(sizesRes.results || sizesRes);
        
        // Check if there are any saved quotations
        try {
          const quotRes = await apiFetch(`${QUOTATION_URL}?page_size=1`);
          const list = quotRes.results || quotRes;
          setHasSavedQuotations(list && list.length > 0);
        } catch {
          setHasSavedQuotations(false);
        }
      } catch (error) {
        console.error('Failed to load master data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadMasterData();
  }, []);

  // Scroll to the newly added row
  useEffect(() => {
    if (lineItems.length > prevCount.current && tableWrapRef.current) {
      tableWrapRef.current.scrollTop = tableWrapRef.current.scrollHeight;
    }
    prevCount.current = lineItems.length;
  }, [lineItems.length]);

  const handleHeaderChange = (field, value) => {
    setHeader((prev) => ({ ...prev, [field]: value }));
    if (field === 'customer_id') {
      const customer = customers.find((c) => c.id === parseInt(value));
      setSelectedCustomer(customer || null);
    }
  };

  // ---- line item rows (edited inline) ----
  const addRow = () => setLineItems((prev) => [...prev, newRow()]);

  const removeRow = (id) =>
    setLineItems((prev) => {
      const next = prev.filter((r) => r.id !== id);
      return next.length ? next : [newRow()]; // always keep one row
    });

  const updateRow = (id, field, value) =>
    setLineItems((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated = { ...r, [field]: value };
        if (field === 'billing_item_id') {
          const item = billingItems.find((bi) => bi.id === value);
          updated.vat_percentage = item && item.tax_id ? 5 : 0;
        }
        return updated;
      })
    );

  // amount = qty * rate, VAT on that amount
  const calc = (r) => {
    const base = (r.quantity || 0) * (r.rate || 0);
    const vatAmount = includeTax ? (base * (r.vat_percentage || 0)) / 100 : 0;
    return { base, vatAmount, total: base + vatAmount };
  };

  const totals = lineItems.reduce(
    (acc, r) => {
      const { base, vatAmount, total } = calc(r);
      return { 
        quantity: acc.quantity + (r.quantity || 0),
        rate: acc.rate + (r.rate || 0),
        net: acc.net + base, 
        vatTotal: acc.vatTotal + vatAmount, 
        total: acc.total + total 
      };
    },
    { quantity: 0, rate: 0, net: 0, vatTotal: 0, total: 0 }
  );

  const filledCount = lineItems.filter((r) => r.billing_item_id).length;

  const handleReset = () => {
    setHeader(initialHeader());
    setSelectedCustomer(null);
    setLineItems([newRow()]);
    setIncludeTax(true);
  };

  // ---- saved quotation handling ----
  const fetchSaved = async () => {
    const res = await apiFetch(`${QUOTATION_URL}?page_size=100`);
    const list = res.results || res;

    // Fetch full details for each quotation (including line items)
    const fullList = await Promise.all(
      list.map((q) => apiFetch(`${QUOTATION_URL}${q.id}/`).catch(() => q))
    );

    return [...fullList].sort((a, b) => a.id - b.id); // oldest -> newest
  };

  const applyRecord = (q) => {
    // Extract customer ID from either q.customer_id (old format) or q.customer (new format)
    let custId = q.customer_id ?? q.customer;
    
    // Try to find customer object from customers array first
    let customerObj = customers.find((c) => c.id === custId);
    
    // Fall back to customer_detail if available
    if (!customerObj && q.customer_detail) {
      customerObj = q.customer_detail;
    }

    setHeader({
      date: q.date || new Date().toISOString().split('T')[0],
      validity_date: q.validity_date || '',
      line_id: idOf(q.line ?? q.line_id),
      rate_type: q.rate_type || 'SPOT',
      destination_from: idOf(q.destination_from),
      destination_to: idOf(q.destination_to),
      danger_goods: q.danger_goods || 'NO',
      customer_id: custId !== undefined ? custId : null,
    });

    // Set selected customer manually (since applyRecord bypasses handleHeaderChange)
    setSelectedCustomer(customerObj || null);
    setIncludeTax(q.include_tax ?? true);

    const rows = (q.details || []).map((d) => ({
      ...newRow(),
      id: d.id || Date.now() + Math.random(),
      billing_item_id: idOf(d.billing_item ?? d.billing_item_id),
      cargo_size_id: idOf(d.cargo_size ?? d.cargo_size_id),
      quantity: parseFloat(d.quantity) || 0,
      rate: parseFloat(d.rate) || 0,
      vat_percentage: parseFloat(d.vat_percentage) || 0,
    }));
    setLineItems(rows.length ? rows : [newRow()]);
  };

  const enterEdit = async () => {
    setBusy(true);
    try {
      const list = await fetchSaved();
      if (!list.length) return showToast('No saved quotations found', 'info');
      const idx = list.length - 1; // start with the latest saved quotation
      setSavedList(list);
      setEditIndex(idx);
      setMode('edit');
      applyRecord(list[idx]);
      showToast(`Loaded ${list.length} quotation(s)`, 'success');
    } catch (e) {
      console.error('Error loading quotations:', e);
      showToast(`Error: ${e.message || 'Failed to load quotations'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const exitEdit = () => {
    setMode('new');
    setSavedList([]);
    setEditIndex(-1);
    handleReset();
  };

  const goTo = (idx) => {
    if (idx < 0 || idx >= savedList.length) return;
    setEditIndex(idx);
    applyRecord(savedList[idx]);
  };

  const handleRefresh = async () => {
    if (mode === 'new') return handleReset();
    setBusy(true);
    try {
      const currentId = savedList[editIndex]?.id;
      const list = await fetchSaved();
      const idx = Math.max(list.findIndex((q) => q.id === currentId), 0);
      setSavedList(list);
      setEditIndex(idx);
      if (list[idx]) applyRecord(list[idx]);
    } catch {
      showToast('Failed to refresh', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!header.customer_id) return showToast('Please select a customer', 'error');
    if (!header.line_id) return showToast('Please select a line', 'error');

    const rows = lineItems.filter((r) => r.billing_item_id);
    if (!rows.length) return showToast('Add at least one item with Particulars', 'error');

    const payload = {
      date: header.date,
      validity_date: header.validity_date || null,
      line: header.line_id,
      customer: header.customer_id,
      rate_type: header.rate_type,
      destination_from: header.destination_from || null,
      destination_to: header.destination_to || null,
      danger_goods: header.danger_goods,
      include_tax: includeTax,
      details: rows.map((row) => {
        const { vatAmount, total } = calc(row);
        return {
          billing_item: row.billing_item_id,
          cargo_size: row.cargo_size_id || null,
          quantity: row.quantity,
          rate: row.rate,
          vat_percentage: row.vat_percentage,
          vat_amount: vatAmount,
          total: total,
        };
      }),
    };

    setBusy(true);
    try {
      if (mode === 'edit') {
        const cur = savedList[editIndex];
        const res = await apiFetch(`${QUOTATION_URL}${cur.id}/`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSavedList((prev) =>
          prev.map((q, i) => (i === editIndex ? { ...q, ...payload, ...(res || {}) } : q))
        );
        showToast('Quotation updated', 'success');
      } else {
        await apiFetch(QUOTATION_URL, { method: 'POST', body: JSON.stringify(payload) });
        showToast('Quotation saved', 'success');
        handleReset();
      }
    } catch (e) {
      console.error('Save error:', e);
      showToast(`Failed to save quotation: ${e.message || 'Unknown error'}`, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    const cur = savedList[editIndex];
    if (!cur) return;
    if (!window.confirm('Delete this quotation? This cannot be undone.')) return;
    setBusy(true);
    try {
      await apiFetch(`${QUOTATION_URL}${cur.id}/`, { method: 'DELETE' });
    } catch (e) {
      console.error(e);
    }
    try {
      const list = await fetchSaved();
      if (list.some((q) => q.id === cur.id)) {
        showToast('Failed to delete quotation', 'error');
        return;
      }
      showToast('Quotation deleted', 'success');
      if (!list.length) return exitEdit();
      const idx = Math.min(editIndex, list.length - 1);
      setSavedList(list);
      setEditIndex(idx);
      if (list[idx]) applyRecord(list[idx]);
    } catch {
      showToast('Failed to delete quotation', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    if (mode === 'edit') exitEdit(); // Edit -> New Quotation
    else window.location.href = '/'; // New -> Dashboard
  };

  const handlePrintQuotation = async () => {
    if (!savedList[editIndex]) return;
    const quotation = savedList[editIndex];
    try {
      const response = await apiFetch(`${QUOTATION_URL}${quotation.id}/print/`);
      if (response.html) {
        setPrintHtml(response.html);
      }
    } catch (e) {
      console.error('Print error:', e);
      showToast('Failed to generate print', 'error');
    }
  };

  const handlePrintLatest = async () => {
    // If we haven't loaded the saved list yet, fetch it
    if (mode === 'new' && savedList.length === 0) {
      try {
        const list = await fetchSaved();
        if (!list.length) {
          showToast('No saved quotations found', 'info');
          return;
        }
        // Don't enter edit mode, just print the latest
        const latestQuotation = list[list.length - 1];
        const response = await apiFetch(`${QUOTATION_URL}${latestQuotation.id}/print/`);
        if (response.html) {
          setPrintHtml(response.html);
        }
      } catch (e) {
        console.error('Print error:', e);
        showToast('Failed to generate print', 'error');
      }
    } else if (mode === 'new' && savedList.length > 0) {
      // We have the list, print the latest
      const latestQuotation = savedList[savedList.length - 1];
      try {
        const response = await apiFetch(`${QUOTATION_URL}${latestQuotation.id}/print/`);
        if (response.html) {
          setPrintHtml(response.html);
        }
      } catch (e) {
        console.error('Print error:', e);
        showToast('Failed to generate print', 'error');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 size={18} className="animate-spin text-tide" /> Loading quotation form…
      </div>
    );
  }

  const isEdit = mode === 'edit';

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex flex-col gap-2 lg:h-[calc(100vh-3rem)] lg:overflow-hidden`}>
    <PageHeader
      title={isEdit ? 'Edit Quotation' : 'New Quotation'}
      description={isEdit ? `Record ${editIndex + 1} of ${savedList.length}` : undefined}
      titleClassName="text-lg font-semibold text-ink"
      spacing="none"
      className="shrink-0"
      actions={
        <>
          {isEdit && (
            <span className="self-center rounded-md border border-brass/40 bg-brass/10 px-3 py-2 text-sm font-medium text-brass">
              Editing saved quotation
            </span>
          )}
          <button
            onClick={handleClose}
            className={compactIconBtn}
            aria-label={isEdit ? 'Back to new quotation' : 'Close and go to dashboard'}
            title={isEdit ? 'Back to new quotation' : 'Close and go to dashboard'}
          >
            <X size={16} />
          </button>
        </>
      }
    />

      {/* ================= CUSTOMER + SHIPMENT (two side-by-side cards) ================= */}
      <div className="grid shrink-0 gap-2 grid-cols-1 lg:grid-cols-[280px_1fr]">
        {/* Customer */}
        <section className="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
          <SectionTitle>Customer</SectionTitle>
          <label className={labelCls}>Select customer*</label>
          <select
            value={header.customer_id ? String(header.customer_id) : ''}
            onChange={(e) =>
              handleHeaderChange('customer_id', e.target.value ? parseInt(e.target.value) : null)
            }
            className={fieldCls}
          >
            <option value="">Select a customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-md bg-slate-100 px-3 py-2">
            <div className="min-w-0">
              <dt className="text-xs font-semibold text-slate-500">Phone</dt>
              <dd className="truncate text-sm text-slate-900">{selectedCustomer?.phone || '-'}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-semibold text-slate-500">Place</dt>
              <dd className="truncate text-sm text-slate-900">{selectedCustomer?.country || '-'}</dd>
            </div>
            <div className="col-span-2 min-w-0">
              <dt className="text-xs font-semibold text-slate-500">Address</dt>
              <dd className="truncate text-sm text-slate-900" title={selectedCustomer?.address || ''}>
                {selectedCustomer?.address || '-'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Shipment / header */}
        <section className="rounded-md border border-slate-200 bg-white p-2.5 shadow-sm">
          <SectionTitle>Shipment details</SectionTitle>
          <div className="grid grid-cols-4 gap-2">
            <div>
              <DatePicker
                label="Date"
                value={header.date}
                onChange={(value) => handleHeaderChange('date', value)}
                valueFormat="iso"
                compact
              />
            </div>
            <div>
              <DatePicker
                label="Valid till"
                value={header.validity_date}
                onChange={(value) => handleHeaderChange('validity_date', value)}
                valueFormat="iso"
                compact
              />
            </div>
            <div>
              <label className={shipmentLabelCls}>Line*</label>
              <select
                value={header.line_id ? String(header.line_id) : ''}
                onChange={(e) =>
                  handleHeaderChange('line_id', e.target.value ? parseInt(e.target.value) : null)
                }
                className={fieldCls}
              >
                <option value="">Select line</option>
                {lines.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={shipmentLabelCls}>Rate type</label>
              <select
                value={header.rate_type}
                onChange={(e) => handleHeaderChange('rate_type', e.target.value)}
                className={fieldCls}
              >
                <option value="SPOT">Spot</option>
                <option value="MARKET">Market</option>
                <option value="CONTRACT">Contract</option>
              </select>
            </div>

            <div>
              <label className={shipmentLabelCls}>From port</label>
              <select
                value={header.destination_from ? String(header.destination_from) : ''}
                onChange={(e) =>
                  handleHeaderChange('destination_from', e.target.value ? parseInt(e.target.value) : null)
                }
                className={fieldCls}
              >
                <option value="">Select port</option>
                {ports.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={shipmentLabelCls}>To port</label>
              <select
                value={header.destination_to ? String(header.destination_to) : ''}
                onChange={(e) =>
                  handleHeaderChange('destination_to', e.target.value ? parseInt(e.target.value) : null)
                }
                className={fieldCls}
              >
                <option value="">Select port</option>
                {ports.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={shipmentLabelCls}>Dangerous goods</label>
              <select
                value={header.danger_goods}
                onChange={(e) => handleHeaderChange('danger_goods', e.target.value)}
                className={fieldCls}
              >
                <option value="NO">No</option>
                <option value="YES">Yes</option>
              </select>
            </div>
            <div className="mt-[18px]">
              <label className="flex h-8 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-2 hover:border-slate-400">
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={(e) => setIncludeTax(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-tide"
                />
                <span className="text-sm font-semibold text-slate-700">Calculate VAT</span>
              </label>
            </div>
          </div>
        </section>
      </div>

      {/* ================= QUOTATION DETAILS (takes all remaining height) ================= */}
      <section className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm lg:min-h-0">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <span className="h-4 w-1 rounded-full bg-tide" />
            Quotation details
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {filledCount} {filledCount === 1 ? 'item' : 'items'}
            </span>
          </h2>
          <button
            onClick={addRow}
            className={compactAddBtn}
          >
            <Plus size={15} /> Add item
          </button>
        </div>

        {/* Editable rows - only this area scrolls */}
        <div ref={tableWrapRef} className="min-h-0 flex-1 overflow-auto [scrollbar-gutter:stable]">
          <table className="w-full min-w-[860px] table-fixed text-sm">
            <colgroup>
              <col style={{ width: '4%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '4%' }} />
            </colgroup>
            <thead className="sticky top-0 z-10 bg-slate-100">
              <tr>
                <th className="px-3 py-1.5 text-center text-xs font-semibold text-slate-700">#</th>
                <th className="px-3 py-1.5 text-left text-xs font-semibold text-slate-700">Cargo size</th>
                <th className="px-3 py-1.5 text-left text-xs font-semibold text-slate-700">Particulars*</th>
                <th className="px-3 py-1.5 text-right text-xs font-semibold text-slate-700">Qty</th>
                <th className="px-3 py-1.5 text-right text-xs font-semibold text-slate-700">Rate</th>
                <th className="px-3 py-1.5 text-right text-xs font-semibold text-slate-700">Gross value</th>
                <th className="px-3 py-1.5 text-right text-xs font-semibold text-slate-700">VAT %</th>
                <th className="px-3 py-1.5 text-right text-xs font-semibold text-slate-700">VAT amt</th>
                <th className="px-3 py-1.5 text-right text-xs font-semibold text-slate-700">Total</th>
                <th className="px-3 py-1.5" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {lineItems.map((row, i) => {
                const { vatAmount, total } = calc(row);
                return (
                  <tr key={row.id} className="border-b border-slate-200 hover:bg-slate-100/60">
                    <td className="px-3 py-1 text-center text-xs font-semibold text-slate-400">{i + 1}</td>
                    <td className="px-2 py-1">
                      <select
                        value={row.cargo_size_id ? String(row.cargo_size_id) : ''}
                        onChange={(e) =>
                          updateRow(row.id, 'cargo_size_id', e.target.value ? parseInt(e.target.value) : null)
                        }
                        className={cellCls}
                      >
                        <option value="">Select</option>
                        {cargoSizes.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1">
                      <select
                        value={row.billing_item_id ? String(row.billing_item_id) : ''}
                        onChange={(e) =>
                          updateRow(row.id, 'billing_item_id', e.target.value ? parseInt(e.target.value) : null)
                        }
                        className={cellCls}
                      >
                        <option value="">Select item</option>
                        {billingItems.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        min="0"
                        value={row.quantity}
                        onChange={(e) => updateRow(row.id, 'quantity', parseFloat(e.target.value) || 0)}
                        className={cellNumCls}
                      />
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        min="0"
                        value={row.rate}
                        onChange={(e) => updateRow(row.id, 'rate', parseFloat(e.target.value) || 0)}
                        className={cellNumCls}
                      />
                    </td>
                    <td className="px-3 py-1 text-right font-semibold tabular-nums text-slate-900">
                      {formatMoney(calc(row).base)}
                    </td>
                    <td className="px-2 py-1">
                      <input
                        type="number"
                        min="0"
                        value={row.vat_percentage}
                        onChange={(e) => updateRow(row.id, 'vat_percentage', parseFloat(e.target.value) || 0)}
                        className={cellNumCls}
                      />
                    </td>
                    <td className="px-3 py-1 text-right tabular-nums text-slate-600">{formatMoney(vatAmount)}</td>
                    <td className="px-3 py-1 text-right font-bold tabular-nums text-slate-900">
                      {formatMoney(total)}
                    </td>
                    <td className="px-2 py-1 text-center">
                      <button
                        onClick={() => removeRow(row.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-tide"
                        title="Remove row"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals: net under Rate, tax under VAT amt, and gross under Total */}
        <div className="shrink-0 overflow-hidden border-t-2 border-brass bg-slate-100 [scrollbar-gutter:stable]">
          <table className="w-full min-w-[860px] table-fixed text-sm">
            <colgroup>
              <col style={{ width: '4%' }} />
              <col style={{ width: '25%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '7%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '4%' }} />
            </colgroup>
            <tfoot>
              <tr>
                <td colSpan={3} className="px-3 py-1 text-xs font-semibold text-slate-500">
                  Total
                </td>
                <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">
                  {totals.quantity}
                </td>
                <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">
                  {formatMoney(totals.rate)}
                </td>
                <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">
                  {formatMoney(totals.net)}
                </td>
                <td />
                <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">
                  {formatMoney(totals.vatTotal)}
                </td>
                <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-tide">
                  {formatMoney(totals.total)}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* ================= BOTTOM ACTION BAR ================= */}
      <div className="sticky bottom-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-100 px-3 py-1.5 shadow-sm lg:static">
        <button onClick={handleRefresh} disabled={busy} className={compactToolBtn} title="Reset form to initial state">
          <RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> Refresh
        </button>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {isEdit && (
            <button
              onClick={handlePrintQuotation}
              disabled={busy || !savedList[editIndex]}
              className={compactToolBtn}
              title="Print current quotation"
            >
              <Printer size={15} /> Print
            </button>
          )}

          {!isEdit && (
            <button
              onClick={handlePrintLatest}
              disabled={busy}
              className={compactToolBtn}
              title="Print the last saved quotation"
            >
              <Printer size={15} /> Print
            </button>
          )}

          {isEdit && (
            <button
              onClick={() => goTo(editIndex - 1)}
              disabled={busy || editIndex <= 0}
              title="Previous (older) quotation"
              className={iconBtn}
            >
              <ChevronLeft size={18} />
            </button>
          )}
          <button
            onClick={isEdit ? exitEdit : enterEdit}
            disabled={busy}
            title={isEdit ? 'Back to new quotation' : 'Open saved quotations'}
            className={
              isEdit
                ? `${compactToolBtn} border-tide bg-red-50 text-tide hover:bg-red-100`
                : compactToolBtn
            }
          >
            <Pencil size={15} /> Edit
          </button>
          {isEdit && (
            <button
              onClick={() => goTo(editIndex + 1)}
              disabled={busy || editIndex >= savedList.length - 1}
              title="Next (newer) quotation"
              className={iconBtn}
            >
              <ChevronRight size={18} />
            </button>
          )}

          {isEdit && (
            <button
              onClick={handleRemove}
              disabled={busy}
              className={`${DANGER_BUTTON_CLASS} !h-8 !px-3 !py-1.5 !text-xs`}
            >
              <Trash2 size={15} /> Delete
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={busy}
            className={compactPrimaryBtn}
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {isEdit ? 'Update' : 'Save'}
          </button>
        </div>
      </div>

      {printHtml && <PrintModal htmlContent={printHtml} onClose={() => setPrintHtml(null)} />}
    </div>
  );
}