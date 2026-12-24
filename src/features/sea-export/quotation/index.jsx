import { useState, useEffect, useRef } from 'react';
import {
  Plus, Trash2, RefreshCw, Pencil, ChevronLeft, ChevronRight,
  X, Save, Loader2, Printer, MessageCircle,
} from 'lucide-react';
import { apiFetch } from '../../../shared/api';
import { useToast } from '../../../context/useToast.js';
import { useCurrencyFormatter } from '../../../hooks/useCurrencyFormatter';
import { Button } from '../../../components';
import DatePicker from '../../../components/forms/DatePicker';
import Table from '../../../components/data/Table';
import PageHeader from '../../../shared/PageHeader';
import SearchableDropdown from '../../../components/common/SearchableDropdown';
import {
  FIELD_CONTROL_CLASS,
  FIELD_LABEL_CLASS,
  ICON_BUTTON_CLASS,
  PAGE_WIDTH_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
} from '../../../utils/uiStyles';

const fieldCls = `${FIELD_CONTROL_CLASS} !h-8 !px-2 !py-1 !text-xs`;
const labelCls = FIELD_LABEL_CLASS;
const shipmentLabelCls = 'mb-0.5 block text-xs font-medium leading-4 text-slate-700';

const cellCls =
  'h-7 w-full rounded-md border-0 bg-transparent px-1 py-1 text-xs text-slate-800 outline-none focus:bg-white focus:ring-1 focus:ring-tide/40 placeholder:text-black';
const cellNumCls = `${cellCls} text-right tabular-nums`;
const iconBtn = ICON_BUTTON_CLASS;
const compactToolBtn = `${SECONDARY_BUTTON_CLASS} !h-8 !px-3 !py-1.5 !text-xs`;
const compactPrimaryBtn = `${PRIMARY_BUTTON_CLASS} !h-8 !px-3 !py-1.5 !text-xs`;
const compactAddBtn = `${compactToolBtn} border-tide text-tide hover:bg-red-50`;
const compactIconBtn = `${ICON_BUTTON_CLASS} !size-8`;

// Read-only status badge (compact, same height as the other inputs)
const statusBadgeCls = (status) => {
  const base =
    'flex h-8 items-center rounded-md border px-2 text-xs font-semibold uppercase tracking-wide';
  // Same colour pattern as the Quotation Report page
  switch ((status || 'PENDING').toUpperCase()) {
    case 'CLOSED':
      return `${base} border-green-300 bg-green-100 text-green-700`;
    case 'REJECTED':
      return `${base} border-red-300 bg-red-100 text-red-700`;
    case 'PENDING':
      return `${base} border-yellow-300 bg-yellow-100 text-yellow-700`;
    default:
      return `${base} border-slate-300 bg-slate-100 text-slate-700`;
  }
};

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
  rate: '',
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

function PrintModal({ htmlContent, onClose, quotation }) {
  const iframeRef = useRef(null);
  const originalTitle = useRef(document.title);

  const actualHtml = typeof htmlContent === 'string' ? htmlContent : htmlContent?.html;
  // Remove characters that are not allowed in file names
  const filename = (typeof htmlContent === 'string' ? '' : htmlContent?.filename || '')
    .replace(/[\\/:*?"<>|]/g, '-')
    .trim();

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc && actualHtml) {
      doc.open();
      doc.write(actualHtml);
      doc.close();
      if (filename) doc.title = filename;
    }
  }, [actualHtml, filename]);

  // Always restore the page title if the modal is closed
  useEffect(() => {
    const title = originalTitle.current;
    return () => {
      document.title = title;
    };
  }, []);

  const handlePrint = () => {
    const frame = iframeRef.current;
    if (!frame) return;

    if (filename) {
      frame.contentDocument.title = filename;
      document.title = filename; // Chrome uses this one for "Save as PDF"
    }

    const restore = () => {
      document.title = originalTitle.current;
    };
    frame.contentWindow.addEventListener('afterprint', restore, { once: true });
    window.addEventListener('afterprint', restore, { once: true });

    // Give Chrome time to pick up the new tab title before the print dialog opens
    setTimeout(() => {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="flex h-full w-full max-w-6xl flex-col rounded-md bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Print Preview</h2>
          <div className="flex items-center gap-3">
            <button onClick={handlePrint} className={PRIMARY_BUTTON_CLASS}>
              <Printer size={16} /> Print
            </button>
            <button onClick={onClose} className={iconBtn}>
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

function ShareViaWhatsAppModal({ quotation, customerPhone, onClose, showToast }) {
  const [whatsappNumber, setWhatsappNumber] = useState(customerPhone || '');

  const handleShare = () => {
    // Validate phone number (basic validation)
    if (!whatsappNumber.trim()) {
      showToast('Please enter a WhatsApp number', 'error');
      return;
    }

    // Format the message with comprehensive quotation details
    const qId = quotation?.id || 'N/A';
    const qDate = quotation?.date ? new Date(quotation.date).toLocaleDateString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A';
    const validityDate = quotation?.validity_date ? new Date(quotation.validity_date).toLocaleDateString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A';
    const customerName = quotation?.customer_detail?.name || quotation?.customer?.name || 'Customer';
    const lineName = quotation?.line_detail?.name || quotation?.line?.name || 'N/A';
    const rateType = quotation?.rate_type || 'N/A';
    const goodsType = quotation?.goods_type || 'N/A';
    
    // Get route details
    const fromPort = quotation?.destination_from_detail?.name || quotation?.destination_from?.name || 'N/A';
    const toPort = quotation?.destination_to_detail?.name || quotation?.destination_to?.name || 'N/A';
    
    // Calculate totals
    const qTotal = quotation?.details?.reduce((sum, d) => sum + parseFloat(d.total || 0), 0) || 0;
    const qNet = quotation?.details?.reduce((sum, d) => {
      const base = (d.quantity || 0) * (d.rate || 0);
      return sum + base;
    }, 0) || 0;
    // const qVat = quotation?.details?.reduce((sum, d) => sum + parseFloat(d.vat_amount || 0), 0) || 0;
    const qVat = 0; // VAT calculation disabled
    const itemCount = (quotation?.details || []).length;

    // Build detailed line items
    let lineItemsText = '';
    (quotation?.details || []).forEach((item, index) => {
      const itemName = item?.billing_item_detail?.name || item?.billing_item?.name || 'N/A';
      const qty = parseFloat(item.quantity || 0).toFixed(2);
      const rate = parseFloat(item.rate || 0).toFixed(2);
      const total = parseFloat(item.total || 0).toFixed(2);
      lineItemsText += `${index + 1}. ${itemName} | Qty: ${qty} | Rate: ${rate} | Total: ${total}\n`;
    });

    const message = `Hi ${customerName},

Here are the quotation details for your reference:

📋 QUOTATION INFORMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━
Quotation No: Q${qId}
Date: ${qDate}
Valid Till: ${validityDate}
Customer: ${customerName}
Shipping Line: ${lineName}
Rate Type: ${rateType}

📍 ROUTE DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━
From Port: ${fromPort}
To Port: ${toPort}
Goods Type: ${goodsType}

📦 LINE ITEMS (${itemCount} Item${itemCount !== 1 ? 's' : ''})
━━━━━━━━━━━━━━━━━━━━━━━━━━
${lineItemsText}

💰 AMOUNT SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━
Subtotal: ${qNet}
VAT/Tax: ${qVat}
Total Amount: ${qTotal}

Please find the attached quotation for more details and terms & conditions.

Regards,
Seaman Shipping LLC`;

    // Format phone number: remove any non-digit characters and ensure it starts with country code
    let formattedNumber = whatsappNumber.replace(/\D/g, '');
    
    // If the number doesn't start with country code (less than 10 digits or doesn't start with 91 for India),
    // add India's country code (91)
    if (!formattedNumber.match(/^91/) && formattedNumber.length <= 10) {
      formattedNumber = '91' + formattedNumber;
    }

    // Create WhatsApp API URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;

    // Open WhatsApp in a new window
    window.open(whatsappUrl, '_blank');
    showToast('Opening WhatsApp...', 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-sm max-h-[90vh] rounded-md bg-white shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 shrink-0">
          <h2 className="text-lg font-semibold text-slate-900">Share via WhatsApp</h2>
          <button
            onClick={onClose}
            className={iconBtn}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto space-y-4 px-6 py-4">
          <div>
            <label className={labelCls}>WhatsApp Number*</label>
            <input
              type="text"
              placeholder="e.g., +91 98765 43210 or 98765 43210"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className={fieldCls}
            />
            <p className="mt-1 text-xs text-slate-500">
              Enter the customer's WhatsApp number with country code (e.g., +91 for India)
            </p>
          </div>

          <div className="rounded-md bg-slate-50 p-3">
            <p className="text-sm font-medium text-slate-900 mb-2">Message preview:</p>
            <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-mono">
              {`Hi ${quotation?.customer_detail?.name || quotation?.customer?.name || 'Customer'},

Here are the quotation details for your reference:

📋 QUOTATION INFORMATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Quotation No: Q${quotation?.id}
Date: ${quotation?.date ? new Date(quotation.date).toLocaleDateString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A'}
Valid Till: ${quotation?.validity_date ? new Date(quotation.validity_date).toLocaleDateString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A'}
Customer: ${quotation?.customer_detail?.name || quotation?.customer?.name || 'Customer'}
Shipping Line: ${quotation?.line_detail?.name || quotation?.line?.name || 'N/A'}
Rate Type: ${quotation?.rate_type || 'N/A'}

📍 ROUTE DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
From Port: ${quotation?.destination_from_detail?.name || quotation?.destination_from?.name || 'N/A'}
To Port: ${quotation?.destination_to_detail?.name || quotation?.destination_to?.name || 'N/A'}
Goods Type: ${quotation?.goods_type || 'N/A'}

📦 LINE ITEMS (${(quotation?.details || []).length} Item${(quotation?.details || []).length !== 1 ? 's' : ''})
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${(quotation?.details || []).map((item, idx) => `${idx + 1}. ${item?.billing_item_detail?.name || item?.billing_item?.name || 'N/A'} | Qty: ${parseFloat(item.quantity || 0).toFixed(2)} | Rate: ${parseFloat(item.rate || 0).toFixed(2)} | Total: ${parseFloat(item.total || 0).toFixed(2)}`).join('\n')}

💰 AMOUNT SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subtotal: ${((quotation?.details || []).reduce((sum, d) => sum + ((d.quantity || 0) * (d.rate || 0)), 0)).toFixed(2)}
VAT/Tax: ${((quotation?.details || []).reduce((sum, d) => sum + parseFloat(d.vat_amount || 0), 0)).toFixed(2)}
Total Amount: ${((quotation?.details || []).reduce((sum, d) => sum + parseFloat(d.total || 0), 0)).toFixed(2)}

Please find the attached quotation for more details and terms & conditions.

Regards,
Seaman Shipping LLC`}
            </p>
          </div>
        </div>

        {/* Footer - Always visible */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-3 shrink-0">
          <button
            onClick={onClose}
            className={SECONDARY_BUTTON_CLASS}
          >
            Cancel
          </button>
          <button
            onClick={handleShare}
            className={PRIMARY_BUTTON_CLASS}
          >
            <MessageCircle size={16} /> Share on WhatsApp
          </button>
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
    goods_type: 'FAK',
    status: 'PENDING',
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
  
  // State for manual line entry in quotation
  const [lineOther, setLineOther] = useState("");
  const [showLineInput, setShowLineInput] = useState(false);

  // 'new' = blank quotation, 'edit' = browsing saved quotations
  const [mode, setMode] = useState('new');
  const [savedList, setSavedList] = useState([]);
  const [editIndex, setEditIndex] = useState(-1);
  const [busy, setBusy] = useState(false);
  const [hasSavedQuotations, setHasSavedQuotations] = useState(false);
  const [printHtml, setPrintHtml] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);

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
        // if (field === 'billing_item_id') {
        //   const item = billingItems.find((bi) => bi.id === value);
        //   updated.vat_percentage = item && item.tax_id ? 5 : 0;
        // }
        return updated;
      })
    );

  // amount = qty * rate, VAT on that amount - COMMENTED OUT VAT CALCULATION
  const calc = (r) => {
    const base = (r.quantity || 0) * (parseFloat(r.rate) || 0);
    // const vatAmount = includeTax ? (base * (r.vat_percentage || 0)) / 100 : 0;
    const vatAmount = 0; // VAT calculation disabled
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
        total: acc.total + total,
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
      goods_type: q.goods_type || 'FAK',
      status: q.status || 'PENDING',
      customer_id: custId !== undefined ? custId : null,
    });

    // Set manual line entry state
    if (q.line_name && !q.line) {
      setLineOther(q.line_name);
      setShowLineInput(true);
    } else {
      setLineOther("");
      setShowLineInput(false);
    }

    // Set selected customer manually (since applyRecord bypasses handleHeaderChange)
    setSelectedCustomer(customerObj || null);
    setIncludeTax(q.include_tax ?? true);

    const rows = (q.details || []).map((d) => ({
      ...newRow(),
      id: d.id || Date.now() + Math.random(),
      billing_item_id: idOf(d.billing_item ?? d.billing_item_id),
      cargo_size_id: idOf(d.cargo_size ?? d.cargo_size_id),
      quantity: parseFloat(d.quantity) || 0,
      rate: d.rate || d.rate === 0 ? parseFloat(d.rate) : '',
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
    if (!header.line_id && !lineOther.trim()) return showToast('Please select or enter a line', 'error');

    const rows = lineItems.filter((r) => r.billing_item_id);
    if (!rows.length) return showToast('Add at least one item with Particulars', 'error');

    // NOTE: `status` is intentionally NOT sent - it is read-only on this screen.
    const payload = {
      date: header.date,
      validity_date: header.validity_date || null,
      line: header.line_id || null,
      line_name: lineOther || "",
      customer: header.customer_id,
      rate_type: header.rate_type,
      destination_from: header.destination_from || null,
      destination_to: header.destination_to || null,
      goods_type: header.goods_type,
      // include_tax: includeTax, // VAT calculation disabled
      include_tax: false, // VAT not needed
      details: rows.map((row) => {
        const { total } = calc(row);
        return {
          billing_item: row.billing_item_id,
          cargo_size: row.cargo_size_id || null,
          quantity: row.quantity,
          rate: row.rate,
          // vat_percentage: row.vat_percentage, // VAT calculation disabled
          // vat_amount: vatAmount, // VAT calculation disabled
          vat_percentage: 0, // Set to 0 as VAT not needed
          vat_amount: 0, // Set to 0 as VAT not needed
          total: total,
        };
      }),
    };
    
    console.log('Saving quotation with payload:', payload);
    console.log('Details count:', payload.details.length);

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
    if (busy || !savedList[editIndex]) return;
    const quotation = savedList[editIndex];
    setBusy(true);
    try {
      const response = await apiFetch(`${QUOTATION_URL}${quotation.id}/print/`);
      if (response.html) {
        // Store the filename from the backend
        setPrintHtml({ html: response.html, filename: response.filename });
      }
    } catch (e) {
      console.error('Print error:', e);
      showToast('Failed to generate print', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleShareQuotation = () => {
    if (!savedList[editIndex]) {
      showToast('Please save the quotation first', 'info');
      return;
    }
    setShowShareModal(true);
  };

  const handlePrintLatest = async () => {
    if (busy) return;
    setBusy(true);
    try {
      // If we haven't loaded the saved list yet, fetch it
      if (mode === 'new' && savedList.length === 0) {
        const list = await fetchSaved();
        if (!list.length) {
          showToast('No saved quotations found', 'info');
          return;
        }
        // Don't enter edit mode, just print the latest
        const latestQuotation = list[list.length - 1];
        const response = await apiFetch(`${QUOTATION_URL}${latestQuotation.id}/print/`);
        if (response.html) {
          setPrintHtml({ html: response.html, filename: response.filename });
        }
      } else if (mode === 'new' && savedList.length > 0) {
        // We have the list, print the latest
        const latestQuotation = savedList[savedList.length - 1];
        const response = await apiFetch(`${QUOTATION_URL}${latestQuotation.id}/print/`);
        if (response.html) {
          setPrintHtml({ html: response.html, filename: response.filename });
        }
      }
    } catch (e) {
      console.error('Print error:', e);
      showToast('Failed to generate print', 'error');
    } finally {
      setBusy(false);
    }
  };

  const isEdit = mode === 'edit';

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 size={18} className="animate-spin text-tide" /> Loading quotation form…
      </div>
    );
  }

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
          <SearchableDropdown
            label="Select customer"
            value={header.customer_id}
            onChange={(value) => handleHeaderChange('customer_id', value)}
            options={customers}
            placeholder="Select a customer"
            labelKey="name"
            valueKey="id"
            required
          />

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
              <label className={shipmentLabelCls}>
                Valid till
                <span className="text-red-600 font-bold"> *</span>
              </label>
              <DatePicker
                label=""
                value={header.validity_date}
                onChange={(value) => handleHeaderChange('validity_date', value)}
                valueFormat="iso"
                compact
              />
            </div>
            <div>
              <label className={shipmentLabelCls}>
                Line
                <span className="text-red-600 font-bold"> *</span>
              </label>
              {!showLineInput ? (
                <select
                  value={header.line_id ? String(header.line_id) : ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "others") {
                      setShowLineInput(true);
                      setLineOther(header.line_id || "");
                    } else {
                      handleHeaderChange('line_id', val ? parseInt(val) : null);
                      setShowLineInput(false);
                    }
                  }}
                  className={fieldCls}
                >
                  <option value="">Select line</option>
                  {lines.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                  <option value="others">--- Others (Enter manually) ---</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={lineOther}
                  onChange={(e) => {
                    setLineOther(e.target.value);
                    // Keep line_id as null when in manual mode, use lineOther for the name
                    handleHeaderChange('line_id', null);
                  }}
                  onBlur={() => {
                    if (!lineOther.trim()) {
                      setShowLineInput(false);
                    }
                  }}
                  placeholder="Enter line name..."
                  autoFocus
                  className={fieldCls}
                />
              )}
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
              <label className={shipmentLabelCls}>
                From port
                <span className="text-red-600 font-bold"> *</span>
              </label>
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
              <label className={shipmentLabelCls}>
                To port
                <span className="text-red-600 font-bold"> *</span>
              </label>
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
              <label className={shipmentLabelCls}>
                Goods Type
                <span className="text-red-600 font-bold"> *</span>
              </label>
              <select
                value={header.goods_type}
                onChange={(e) => handleHeaderChange('goods_type', e.target.value)}
                className={fieldCls}
              >
                <option value="">Select goods type</option>
                <option value="DANGEROUS">Dangerous</option>
                <option value="FAK">FAK</option>
                <option value="IMCO_CARGO">IMCO Cargo</option>
              </select>
            </div>

            {/* Status (edit only, read-only) + Calculate VAT share the last cell */}
            <div className={isEdit ? 'grid grid-cols-2 gap-2' : ''}>
              {isEdit && (
                <div>
                  <label className={shipmentLabelCls}>Status</label>
                  <div className={statusBadgeCls(header.status)} title="Status (read only)">
                    {header.status || 'PENDING'}
                  </div>
                </div>
              )}
              {/* VAT calculation checkbox - COMMENTED OUT
              <div>
                <span className={`${shipmentLabelCls} invisible`}>VAT</span>
                <label className="flex h-8 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-2 hover:border-slate-400">
                  <input
                    type="checkbox"
                    checked={includeTax}
                    onChange={(e) => setIncludeTax(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-tide"
                  />
                  <span className="whitespace-nowrap text-xs font-semibold text-slate-700">Calculate VAT</span>
                </label>
              </div>
              */}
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
        <Table
          className="min-h-0 flex-1"
          containerClassName="min-h-0 flex-1 overflow-hidden rounded-none border-0 bg-transparent"
          scrollContainerClassName="min-h-0 flex-1 overflow-auto"
          tableClassName="w-full min-w-[860px] table-fixed text-sm"
          footerContainerClassName="shrink-0 overflow-hidden border-t-2 border-brass bg-slate-100"
          maxHeight={null}
          scrollContainerRef={tableWrapRef}
          searchable={false}
          sortable={false}
          paginated={false}
          data={lineItems.map((row, index) => ({ ...row, rowNumber: index + 1 }))}
          columns={[
            { key: 'rowNumber', label: '#', width: 'w-[4%]', className: 'text-center text-slate-400' },
            {
              key: 'cargo_size_id',
              label: 'Cargo size',
              width: 'w-[12%]',
              cellClassName: '!px-1 !py-1',
              render: (value, row) => (
                <select
                  value={value ? String(value) : ''}
                  onChange={(e) => updateRow(row.id, 'cargo_size_id', e.target.value ? parseInt(e.target.value) : null)}
                  className={cellCls}
                >
                  <option value="">Select</option>
                  {cargoSizes.map((size) => <option key={size.id} value={size.id}>{size.name}</option>)}
                </select>
              ),
            },
            {
              key: 'billing_item_id',
              label: 'Particulars*',
              width: 'w-[28%]',
              cellClassName: '!px-1 !py-1',
              render: (value, row) => (
                <SearchableDropdown
                  value={value}
                  onChange={(nextValue) => updateRow(row.id, 'billing_item_id', nextValue)}
                  options={billingItems}
                  placeholder="Select item"
                  labelKey="name"
                  valueKey="id"
                  className="text-xs"
                />
              ),
            },
            {
              key: 'quantity',
              label: 'Qty',
              width: 'w-[10%]',
              headerClassName: 'justify-center',
              className: 'text-right',
              cellClassName: '!px-1 !py-1',
              render: (value, row) => (
                <input
                  type="number"
                  min="0"
                  value={value}
                  onChange={(e) => updateRow(row.id, 'quantity', parseFloat(e.target.value) || 0)}
                  className={`${cellNumCls} [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  style={{ WebkitAppearance: 'textfield' }}
                />
              ),
            },
            {
              key: 'rate',
              label: 'Rate',
              width: 'w-[12%]',
              headerClassName: 'justify-center',
              className: 'text-right',
              cellClassName: '!px-1 !py-1',
              render: (value, row) => (
                <input
                  type="number"
                  min="0"
                  value={value}
                  onChange={(e) => updateRow(row.id, 'rate', e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
                  placeholder="-"
                  className={`${cellNumCls} [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  style={{ WebkitAppearance: 'textfield' }}
                />
              ),
            },
            {
              key: 'grossValue',
              label: 'Gross value',
              width: 'w-[12%]',
              headerClassName: 'justify-center',
              className: 'text-right font-semibold tabular-nums',
              render: (_, row) => formatMoney(calc(row).base),
            },
            {
              key: 'total',
              label: 'Total',
              width: 'w-[12%]',
              headerClassName: 'justify-center',
              className: 'text-right font-bold tabular-nums text-slate-900',
              render: (_, row) => formatMoney(calc(row).total),
            },
            {
              key: 'actions',
              label: '',
              width: 'w-[10%]',
              className: 'text-center',
              render: (_, row) => (
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => removeRow(row.id)}
                  title="Remove row"
                  aria-label="Remove row"
                />
              ),
            },
          ]}
          footerContent={
            <>
              <colgroup>
                <col style={{ width: '4%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '28%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '10%' }} />
              </colgroup>
              <tfoot>
                <tr>
                  <td colSpan={3} className="px-3 py-1 text-xs font-semibold text-slate-500">Total</td>
                  <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">{totals.quantity}</td>
                  <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">{formatMoney(totals.rate)}</td>
                  <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-slate-900">{formatMoney(totals.net)}</td>
                  <td className="px-3 py-1 text-right text-sm font-bold tabular-nums text-tide">{formatMoney(totals.total)}</td>
                  <td />
                </tr>
              </tfoot>
            </>
          }
        />
      </section>

      {/* ================= BOTTOM ACTION BAR ================= */}
      <div className="sticky bottom-0 z-20 flex shrink-0 flex-wrap items-center justify-end gap-2 rounded-md border border-slate-200 bg-slate-100 px-3 py-1.5 shadow-sm lg:static">
        {/* When editing: show < Edit > Remove Refresh Share Print Update */}
        {isEdit && (
          <>
            <button
              onClick={() => goTo(editIndex - 1)}
              disabled={busy || editIndex <= 0}
              title="Previous (older) quotation"
              className={iconBtn}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={isEdit ? exitEdit : enterEdit}
              disabled={busy}
              title={isEdit ? 'Back to new quotation' : 'Open saved quotations'}
              className={`${compactToolBtn} border-tide text-tide hover:bg-red-50`}
            >
              <Pencil size={15} /> Edit
            </button>
            <button
              onClick={() => goTo(editIndex + 1)}
              disabled={busy || editIndex >= savedList.length - 1}
              title="Next (newer) quotation"
              className={iconBtn}
            >
              <ChevronRight size={18} />
            </button>

            <Button
              variant="danger"
              size="sm"
              icon={Trash2}
              onClick={handleRemove}
              disabled={busy}
            >
              Remove
            </Button>

            <button onClick={handleRefresh} disabled={busy} className={compactToolBtn} title="Refresh current quotation">
              <RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> Refresh
            </button>

            <button
              onClick={handleShareQuotation}
              disabled={busy || !savedList[editIndex]}
              className={compactToolBtn}
              title="Share quotation via WhatsApp"
            >
              <MessageCircle size={15} /> Share
            </button>

            <button
              onClick={handlePrintQuotation}
              disabled={busy || !savedList[editIndex]}
              className={compactToolBtn}
              title="Print current quotation"
            >
              <Printer size={15} /> Print
            </button>

            <button
              onClick={handleSave}
              disabled={busy}
              className={compactPrimaryBtn}
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Update
            </button>
          </>
        )}

        {/* When creating new: show Edit Refresh Print Save on the right */}
        {!isEdit && (
          <>
            <button
              onClick={isEdit ? exitEdit : enterEdit}
              disabled={busy}
              title="Open saved quotations"
              className={compactToolBtn}
            >
              <Pencil size={15} /> Edit
            </button>

            <button onClick={handleRefresh} disabled={busy} className={compactToolBtn} title="Reset form to initial state">
              <RefreshCw size={15} className={busy ? 'animate-spin' : ''} /> Refresh
            </button>

            <button
              onClick={handlePrintLatest}
              disabled={busy}
              className={compactToolBtn}
              title="Print the last saved quotation"
            >
              <Printer size={15} /> Print
            </button>

            <button
              onClick={handleSave}
              disabled={busy}
              className={compactPrimaryBtn}
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              Save
            </button>
          </>
        )}
      </div>

      {printHtml && <PrintModal htmlContent={printHtml} quotation={savedList[editIndex]} onClose={() => setPrintHtml(null)} />}
      {showShareModal && (
        <ShareViaWhatsAppModal
          quotation={savedList[editIndex]}
          customerPhone={selectedCustomer?.phone || ''}
          onClose={() => setShowShareModal(false)}
          showToast={showToast}
        />
      )}
    </div>
  );
}