import { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, RefreshCw, Pencil, ChevronLeft, ChevronRight,
  X, Save, Loader2,
} from 'lucide-react';
import { apiFetch } from '../../../shared/api';
import { useAuth } from '../../../features/auth/AuthContext';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';

// ---------- shared style tokens (project theme: tide red / brass / warm slate) ----------
const fieldCls =
  'h-8 w-full rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-900 ' +
  'placeholder:text-slate-400 hover:border-slate-400 focus:border-tide focus:outline-none focus:ring-1 focus:ring-tide';
const labelCls = 'mb-0.5 block text-xs font-semibold text-slate-600';

// inline cells inside the table: quiet until hovered / focused
const cellCls =
  'h-8 w-full rounded-md border border-transparent bg-transparent px-2 text-sm text-slate-900 ' +
  'hover:border-slate-300 hover:bg-white focus:border-tide focus:bg-white focus:outline-none focus:ring-1 focus:ring-tide';
const cellNumCls = `${cellCls} text-right tabular-nums`;

const toolBtn =
  'inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-semibold ' +
  'text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40';
const iconBtn =
  'inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 ' +
  'hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40';

// ---- Backend endpoint for saved quotations (adjust to your Django URL) ----
// Expected: GET list, POST create, PUT /<id>/ update, DELETE /<id>/ remove.
// Record shape: { id, quotation_no?, date, validity_date, line_id, rate_type, destination_from,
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

export default function QuotationForm() {
  const { user } = useAuth();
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
  const [message, setMessage] = useState(null); // { text, type }

  const showMessage = (text, type = 'info') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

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
      return { net: acc.net + base, vatTotal: acc.vatTotal + vatAmount, total: acc.total + total };
    },
    { net: 0, vatTotal: 0, total: 0 }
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
    let custId = q.customer_id;
    let customerObj = null;

    if (!custId && q.customer) {
      custId = q.customer.id;
      customerObj = q.customer;
    }
    if (custId && !customerObj) {
      customerObj = customers.find((c) => c.id === custId);
    }
    if (!customerObj && q.customer) {
      customerObj = q.customer;
    }

    setHeader({
      date: q.date || new Date().toISOString().split('T')[0],
      validity_date: q.validity_date || '',
      line_id: idOf(q.line_id ?? q.line),
      rate_type: q.rate_type || 'SPOT',
      destination_from: idOf(q.destination_from),
      destination_to: idOf(q.destination_to),
      danger_goods: q.danger_goods || 'NO',
      customer_id: custId,
    });

    setSelectedCustomer(customerObj || null);
    setIncludeTax(q.include_tax ?? true);

    const rows = (q.details || []).map((d) => ({
      ...newRow(),
      id: d.id || Date.now() + Math.random(),
      billing_item_id: idOf(d.billing_item_id ?? d.billing_item),
      cargo_size_id: idOf(d.cargo_size_id ?? d.cargo_size),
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
      if (!list.length) return showMessage('No saved quotations found', 'error');
      const idx = list.length - 1; // start with the latest saved quotation
      setSavedList(list);
      setEditIndex(idx);
      setMode('edit');
      applyRecord(list[idx]);
    } catch (e) {
      console.error(e);
      showMessage('Failed to load saved quotations', 'error');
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
    } catch (e) {
      showMessage('Failed to refresh', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async () => {
    if (!header.customer_id) return showMessage('Please select a customer', 'error');
    if (!header.line_id) return showMessage('Please select a line', 'error');

    const rows = lineItems.filter((r) => r.billing_item_id);
    if (!rows.length) return showMessage('Add at least one item with Particulars', 'error');

    const payload = {
      date: header.date,
      validity_date: header.validity_date || null,
      // keep the existing number when editing (it is not part of the header state)
      quotation_no: mode === 'edit' ? savedList[editIndex]?.quotation_no || '' : '',
      line_id: header.line_id,
      customer_id: header.customer_id,
      rate_type: header.rate_type,
      destination_from: header.destination_from || null,
      destination_to: header.destination_to || null,
      danger_goods: header.danger_goods,
      include_tax: includeTax,
      details: rows.map(({ id, ...r }) => {
        const { vatAmount, total } = calc(r);
        return {
          billing_item_id: r.billing_item_id,
          cargo_size_id: r.cargo_size_id || null,
          quantity: r.quantity,
          rate: r.rate,
          vat_percentage: r.vat_percentage,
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
        showMessage('Quotation updated', 'success');
      } else {
        await apiFetch(QUOTATION_URL, { method: 'POST', body: JSON.stringify(payload) });
        showMessage('Quotation saved', 'success');
        handleReset();
      }
    } catch (e) {
      console.error('Save error:', e);
      showMessage(`Failed to save quotation: ${e.message || 'Unknown error'}`, 'error');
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
      // some apiFetch wrappers throw on empty 204 bodies - re-check before reporting failure
      console.error(e);
    }
    try {
      const list = await fetchSaved();
      if (list.some((q) => q.id === cur.id)) {
        showMessage('Failed to delete quotation', 'error');
        return;
      }
      showMessage('Quotation deleted', 'success');
      if (!list.length) return exitEdit();
      const idx = Math.min(editIndex, list.length - 1);
      setSavedList(list);
      setEditIndex(idx);
      applyRecord(list[idx]);
    } catch (e) {
      showMessage('Failed to delete quotation', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleClose = () => {
    if (mode === 'edit') exitEdit(); // Edit -> New Quotation
    else window.location.href = '/'; // New -> Dashboard
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 size={18} className="animate-spin text-tide" /> Loading quotation form…
      </div>
    );
  }

  const isEdit = mode === 'edit';
  const currentNo = savedList[editIndex]?.quotation_no;

  return (
    <div className="flex w-full flex-col gap-2 lg:h-[calc(100vh-3rem)] lg:overflow-hidden">
      {/* ================= TITLE BAR (slim) ================= */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 pb-2">
        <div className="flex items-baseline gap-3">
          <h1 className="text-lg font-semibold text-slate-900">
            {isEdit ? 'Edit Quotation' : 'New Quotation'}
          </h1>
          <p className="text-xs text-slate-500">
            {isEdit
              ? `Record ${editIndex + 1} of ${savedList.length}${currentNo ? `  ·  No. ${currentNo}` : ''}`
              : 'Sea export'}
          </p>
          {isEdit && (
            <span className="rounded-full border border-brass/40 bg-brass/10 px-2.5 py-0.5 text-xs font-semibold text-brass">
              Editing saved quotation
            </span>
          )}
        </div>

        <button
          onClick={handleClose}
          className={iconBtn}
          title={isEdit ? 'Back to new quotation' : 'Close and go to dashboard'}
        >
          <X size={18} />
        </button>
      </div>

      {/* Toast (sits above the bottom action bar) */}
      {message && (
        <div
          role="status"
          className={`fixed bottom-20 right-6 z-50 max-w-sm rounded-md border px-4 py-2.5 text-sm font-medium shadow-lg ${
            message.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : message.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-800'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* ================= CUSTOMER + SHIPMENT (two side-by-side cards) ================= */}
      <div className="grid shrink-0 gap-2 lg:grid-cols-[minmax(300px,380px)_1fr]">
        {/* Customer */}
        <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <SectionTitle>Customer</SectionTitle>
          <label className={labelCls}>Select customer*</label>
          <select
            value={header.customer_id || ''}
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
        <section className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <SectionTitle>Shipment details</SectionTitle>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 md:grid-cols-4">
            <div>
              <label className={labelCls}>Date</label>
              <input
                type="date"
                value={header.date}
                onChange={(e) => handleHeaderChange('date', e.target.value)}
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Valid till</label>
              <input
                type="date"
                value={header.validity_date}
                onChange={(e) => handleHeaderChange('validity_date', e.target.value)}
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Line*</label>
              <select
                value={header.line_id || ''}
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
              <label className={labelCls}>Rate type</label>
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
              <label className={labelCls}>From port</label>
              <select
                value={header.destination_from || ''}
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
              <label className={labelCls}>To port</label>
              <select
                value={header.destination_to || ''}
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
              <label className={labelCls}>Dangerous goods</label>
              <select
                value={header.danger_goods}
                onChange={(e) => handleHeaderChange('danger_goods', e.target.value)}
                className={fieldCls}
              >
                <option value="NO">No</option>
                <option value="YES">Yes</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-2 hover:border-slate-400">
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={(e) => setIncludeTax(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-tide"
                />
                <span className="text-sm font-semibold text-slate-700">Include tax</span>
              </label>
            </div>
          </div>
        </section>
      </div>

      {/* ================= QUOTATION DETAILS (takes all remaining height) ================= */}
      <section className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm lg:min-h-0">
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
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-tide px-3 text-sm font-semibold text-tide hover:bg-red-50"
          >
            <Plus size={15} /> Add item
          </button>
        </div>

        {/* Editable rows - only this area scrolls */}
        <div ref={tableWrapRef} className="min-h-0 flex-1 overflow-auto [scrollbar-gutter:stable]">
          <table className="w-full min-w-[860px] table-fixed text-sm">
            <colgroup>
              <col style={{ width: '4%' }} />
              <col style={{ width: '27%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '4%' }} />
            </colgroup>
            <thead className="sticky top-0 z-10 shadow-[inset_0_-2px_0_var(--color-tide)]">
              <tr>
                <th className="px-3 py-2 text-center">#</th>
                <th className="px-3 py-2 text-left">Particulars*</th>
                <th className="px-3 py-2 text-left">Cargo size</th>
                <th className="px-3 py-2 text-right">Qty</th>
                <th className="px-3 py-2 text-right">Rate</th>
                <th className="px-3 py-2 text-right">VAT %</th>
                <th className="px-3 py-2 text-right">VAT amt</th>
                <th className="px-3 py-2 text-right">Total</th>
                <th className="px-3 py-2" aria-label="Actions" />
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
                        value={row.billing_item_id || ''}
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
                      <select
                        value={row.cargo_size_id || ''}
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

        {/* Totals: sit under their own columns (Net under Rate, Tax under VAT amt, Gross under Total) */}
        <div className="shrink-0 overflow-hidden border-t-2 border-brass bg-slate-100 [scrollbar-gutter:stable]">
          <table className="w-full min-w-[860px] table-fixed text-sm">
            <colgroup>
              <col style={{ width: '4%' }} />
              <col style={{ width: '27%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '8%' }} />
              <col style={{ width: '11%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '4%' }} />
            </colgroup>
            <tfoot>
              <tr>
                <td colSpan={4} className="px-3 py-1 text-xs font-semibold text-slate-500">
                  Total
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
      <div className="sticky bottom-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-slate-100 px-4 py-1.5 shadow-sm lg:static">
        <button onClick={handleRefresh} disabled={busy} className={toolBtn}>
          <RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> Refresh
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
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
                  ? 'inline-flex h-9 items-center gap-2 rounded-md border border-tide bg-red-50 px-3.5 text-sm font-semibold text-tide hover:bg-red-100 disabled:opacity-40'
                  : toolBtn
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
          </div>

          {isEdit && (
            <button
              onClick={handleRemove}
              disabled={busy}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-red-200 bg-white px-3.5 text-sm font-semibold text-tide hover:bg-red-50 disabled:opacity-40"
            >
              <Trash2 size={15} /> Delete
            </button>
          )}

          <button
            onClick={handleSave}
            disabled={busy}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-tide px-5 text-sm font-semibold text-white shadow-sm hover:bg-tide-dark disabled:opacity-50"
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {isEdit ? 'Update quotation' : 'Save quotation'}
          </button>
        </div>
      </div>
    </div>
  );
}