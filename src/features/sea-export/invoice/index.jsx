import SectionHeading from "../../../shared/SectionHeading";
import DetailFields from "../DetailFields";
import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../../components";
import SearchableDropdown from "../../../components/common/SearchableDropdown";
import PageHeader from "../../../shared/PageHeader";
import { COMPACT_FIELD_CLASS, COMPACT_LABEL_CLASS, PAGE_WIDTH_CLASS } from "../../../utils/uiStyles";
import { Receipt, FileText, DollarSign, X, ChevronLeft, ChevronRight, Pencil, Trash2, RefreshCw, Printer, Save, Contact, Ship, Plus } from "lucide-react";
import { useToast } from "../../../context/useToast";
import { extractErrorMessage } from "../../../utils/errorFormatter";
import {
  fetchInvoices, fetchBookingDetail, createInvoice, updateInvoice, deleteInvoice, printInvoice, previewInvoice,
  fetchBookingsForInvoicing, getNextInvoiceNumber,
} from "./invoiceApi";
import {
  fetchLines, fetchPorts, fetchVessels, fetchUsers, fetchCustomers, fetchBillingItems,
} from "../booking/bookingApi";

const input = COMPACT_FIELD_CLASS;
const labelClass = `flex min-w-0 flex-col gap-1 ${COMPACT_LABEL_CLASS}`;
const card = "ui-panel";
const box = `${card} flex min-h-40 flex-col overflow-hidden`;
const today = () => new Date().toLocaleDateString("en-CA"); // local yyyy-mm-dd
const list = (d) => (Array.isArray(d) ? d : d?.results || []);
const pendingBookings = (d) => list(d).filter((b) => String(b.status || "pending").toLowerCase() === "pending");
const formatDate = (value) => {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "-";
};
const masterName = (value, records) => {
  if (value && typeof value === "object") return value.name || value.code || "-";
  const record = records.find((item) => String(item.id) === String(value));
  return record?.name || record?.code || "-";
};
const chargeName = (charge, billingItems) => (
  billingItems.find((item) => String(item.code) === String(charge.charge))?.name
  || charge.narration
  || charge.charge
  || "-"
);
const billingTax = (code, billingItems) => Number(
  billingItems.find((item) => String(item.code) === String(code))?.tax_percentage || 0
);
const invoiceLineValues = (booking, bl, invoiceLines = [], billingItems = []) => {
  const values = Object.fromEntries((bl?.charges || []).map((charge) => [
    String(charge.id),
    {
      narration: charge.narration || "",
      job_number: booking?.job_number || "",
      line_amount: String(inBase(charge)),
      vat_percentage: String(billingTax(charge.charge, billingItems)),
    },
  ]));
  invoiceLines.forEach((line) => {
    const chargeId = typeof line.booking_charge === "object"
      ? line.booking_charge?.id
      : line.booking_charge;
    if (chargeId == null) return;
    values[String(chargeId)] = {
      narration: line.narration || "",
      job_number: line.job_number || "",
      manual_charge: line.manual_charge || "",
      line_amount: String(line.line_amount ?? line.amount ?? "0"),
      vat_percentage: String(line.vat_percentage ?? billingTax(line.charge, billingItems)),
    };
  });
  return values;
};
const money = (v) => Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sell = (c) => Number(c.sell_amount ?? Number(c.rate || 0) * Number(c.qty || 1));
const inBase = (c) => sell(c) * Number(c.ex_rate || 1);
const emptyForm = () => ({ party: "", date: today() });

function Grid({ cols, rows, empty }) {
  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <table className="w-full text-xs">
        <thead className="sticky top-0 bg-slate-100">
          <tr>
            {cols.map((c, i) => (
              <th key={i} className={`border-b border-r border-slate-200 px-2 py-1.5 font-semibold ${c.right ? "text-right" : "text-left"}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} className="hover:bg-slate-50">
              {cols.map((c, j) => (
                <td key={j} className={`border-b border-r border-slate-100 px-2 py-1 ${c.right ? "text-right tabular-nums" : ""}`}>{c.cell(r, i)}</td>
              ))}
            </tr>
          ))}
          {!rows.length && (
            <tr><td colSpan={cols.length} className="px-2 py-6 text-center text-slate-400">{empty}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function InvoicePrintPreview({ printDocument, onClose }) {
  const iframeRef = useRef(null);
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc || !printDocument?.html) return;
    doc.open();
    doc.write(printDocument.html);
    doc.close();
    doc.title = printDocument.filename || "Invoice";
  }, [printDocument]);

  const print = () => {
    const frame = iframeRef.current;
    if (!frame) return;
    const title = document.title;
    const filename = (printDocument.filename || "Invoice").replace(/[\\/:*?"<>|]/g, "-");
    frame.contentDocument.title = filename;
    document.title = filename;
    const restore = () => { document.title = title; };
    frame.contentWindow.addEventListener("afterprint", restore, { once: true });
    window.addEventListener("afterprint", restore, { once: true });
    setTimeout(() => { frame.contentWindow.focus(); frame.contentWindow.print(); }, 250);
  };

  if (!printDocument) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
      <div className="flex h-full w-full max-w-6xl flex-col rounded-lg bg-white shadow-xl">
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-3">
          <SectionHeading icon={Printer}>Print Preview</SectionHeading>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="primary" icon={Printer} onClick={print}>Print</Button>
            <button type="button" aria-label="Close print preview" onClick={onClose} className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100"><X size={18} /></button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden bg-slate-100 p-3 sm:p-4">
          <iframe ref={iframeRef} title="Invoice print preview" className="h-full w-full rounded-md border-0 bg-white shadow-sm" />
        </div>
      </div>
    </div>
  );
}

export default function InvoicingPage() {
  const { showToast, confirmToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [initializing, setInitializing] = useState(true);
  const [bookings, setBookings] = useState([]);
  const [bookingMasters, setBookingMasters] = useState({ lines: [], ports: [], vessels: [], users: [], customers: [], billingItems: [] });
  const [invoices, setInvoices] = useState([]);
  const [booking, setBooking] = useState(null);
  const [selectedBlId, setSelectedBlId] = useState(null);
  const [includedChargeIds, setIncludedChargeIds] = useState(null);
  const [lineValues, setLineValues] = useState({});
  const [manualLines, setManualLines] = useState([]);
  const [invoiceId, setInvoiceId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [nextNumber, setNextNumber] = useState("");
  const [printDocument, setPrintDocument] = useState(null);
  const handledEditNavigation = useRef(null);
  const handledBookingNavigation = useRef(null);

  useEffect(() => {
    const bookingsRequest = loadPendingBookings();
    const loadOptions = async (key, fetchOptions) => {
      const options = await fetchOptions();
      setBookingMasters(current => ({ ...current, [key]: options }));
    };
    const mastersRequest = Promise.allSettled([
      loadOptions("lines", fetchLines),
      loadOptions("ports", fetchPorts),
      loadOptions("vessels", fetchVessels),
      loadOptions("users", fetchUsers),
      loadOptions("customers", fetchCustomers),
      loadOptions("billingItems", fetchBillingItems),
    ]).then(results => {
      const failure = results.find(result => result.status === "rejected");
      if (failure) showToast(`Failed to load booking details: ${extractErrorMessage(failure.reason)}`, "error");
    });
    const numberRequest = getNextInvoiceNumber()
      .then((response) => {
        const nextNum = response?.next_number || (typeof response === 'string' ? response : "");
        setNextNumber(nextNum);
      })
      .catch((err) => {
        console.error("Failed to fetch next invoice number:", err);
        showToast(`Failed to load invoice number: ${extractErrorMessage(err)}`, "error");
      });
    Promise.allSettled([bookingsRequest, mastersRequest, numberRequest])
      .then(() => setInitializing(false));
  }, []);

  async function loadInvoices() {
    try {
      const data = list(await fetchInvoices());
      setInvoices(data);
      return data;
    } catch (err) {
      showToast(`Failed to load invoices: ${extractErrorMessage(err)}`, "error");
      return [];
    }
  }

  async function loadPendingBookings() {
    try {
      setBookings(pendingBookings(await fetchBookingsForInvoicing()));
    } catch (err) {
      console.error("Failed to load pending bookings:", err);
      showToast(`Failed to load bookings: ${extractErrorMessage(err)}`, "error");
    }
  }

  const bl = booking?.bls?.find((item) => String(item.id) === String(selectedBlId)) || booking?.bls?.[0];
  const charges = bl?.charges || [];
  const blDetails = bl ? [
    ["Country of Origin", bl.country_of_origin],
    ["Receipt Place", bl.receipt_place],
    ["Delivery Place", bl.delivery_place],
    ["Signed on behalf", bl.signed_on_behalf],
    ["Freight", bl.freight],
    ["Collect Charge", bl.collect_charge == null || bl.collect_charge === "" ? "-" : money(bl.collect_charge)],
    ["Delivery Via", bl.via],
  ] : [];
  function customerFor(job) {
    if (!job) return null;
    const id = job.customer_id ?? job.customer?.id ?? job.customer;
    const master = bookingMasters.customers.find((entry) => String(entry.id) === String(id));
    return { ...master, ...(typeof job.customer === "object" ? job.customer : {}), ...job.customer_detail };
  }

  const customer = customerFor(booking);
  const bookingDetails = booking ? [
    ["Date of Sailing", formatDate(booking.date_of_sailing)],
    ["Vessel Name", booking.vessel_name || masterName(booking.vessel, bookingMasters.vessels)],
    ["Line", booking.line_name || masterName(booking.line, bookingMasters.lines)],
    ["Port of Loading", masterName(booking.port_of_loading, bookingMasters.ports)],
    ["Port of Discharge", masterName(booking.port_of_discharge, bookingMasters.ports)],
    ["User", booking.user_master_id ? masterName(booking.user_master_id, bookingMasters.users) : booking.created_by],
    ["Master B/L No.", booking.master_bl_number || "-"],
    ["Voyage No.", booking.voyage_number || "-"],
    ["Ref No.", booking.ref_no || "-"],
    ["Via", booking.via || "-"],
  ] : [];
  const chosen = includedChargeIds === null
    ? charges
    : charges.filter((charge) => includedChargeIds.includes(String(charge.id)));
  const invoiceRows = [
    ...chosen.map((charge) => ({ ...charge, invoiceLineType: "booking" })),
    ...manualLines.map((line) => ({ ...line, invoiceLineType: "manual" })),
  ];
  const billingItemOptions = bookingMasters.billingItems.map((item) => ({
    id: String(item.code),
    name: [item.code, item.name].filter(Boolean).join(" - "),
  }));
  const invoice = invoices.find((v) => v.id === invoiceId);
  const editing = invoiceId !== null;
  const jobOptions = booking
    ? [booking, ...bookings.filter((item) => String(item.id) !== String(booking.id))]
    : bookings;
  const ordered = [...invoices].reverse(); // oldest to newest
  const pos = ordered.findIndex((v) => v.id === invoiceId);

  const canLeave = async () => !dirty || confirmToast("Discard the changes on this screen?", "Discard");

  function reset(b) {
    setForm({ ...emptyForm(), party: customerFor(b)?.name || "" });
    const nextBl = b?.bls?.[0] || null;
    setSelectedBlId(nextBl?.id ?? null);
    setIncludedChargeIds(null);
    setLineValues(invoiceLineValues(b, nextBl, [], bookingMasters.billingItems));
    setManualLines([]);
    setInvoiceId(null);
    setDirty(false);
  }

  function clearScreen() {
    setBooking(null);
    reset(null);
  }

  async function selectJob(id) {
    if (!(await canLeave())) return;
    if (!id) return clearScreen();
    try {
      setBusy(true);
      const b = await fetchBookingDetail(id);
      setBooking(b);
      reset(b);
    } catch (err) { 
      console.error("Failed to load job:", err);
      showToast(`Failed to load job: ${extractErrorMessage(err)}`, "error"); 
    }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const targetBookingId = location.state?.bookingId;
    if (targetBookingId == null || handledBookingNavigation.current === String(targetBookingId)) return;
    handledBookingNavigation.current = String(targetBookingId);
    navigate(location.pathname, { replace: true, state: null });
    selectJob(targetBookingId);
  }, [location.key]);

  // open a saved invoice on screen (edit mode)
  async function showInvoice(v) {
    try {
      setBusy(true);
      const selectedBooking = await fetchBookingDetail(v.booking?.id ?? v.booking);
      const invoiceBlId = typeof (v.bl_id ?? v.bl) === "object"
        ? (v.bl_id ?? v.bl)?.id
        : (v.bl_id ?? v.bl);
      const invoiceBl = selectedBooking?.bls?.find((item) => String(item.id) === String(invoiceBlId))
        || selectedBooking?.bls?.[0]
        || null;
      setBooking(selectedBooking);
      setSelectedBlId(invoiceBl?.id ?? null);
      setLineValues(invoiceLineValues(selectedBooking, invoiceBl, v.lines || [], bookingMasters.billingItems));
      setForm({ party: v.party || "", date: v.invoice_date });
      const savedLines = v.lines || [];
      const savedChargeIds = savedLines.map((line) => {
        const charge = typeof line.booking_charge === "object" ? line.booking_charge?.id : line.booking_charge;
        return String(charge);
      }).filter((id) => id !== "undefined" && id !== "null");
      setIncludedChargeIds(savedLines.length ? savedChargeIds : null);
      setManualLines(savedLines
        .filter((line) => line.booking_charge == null && String(line.manual_charge || "").trim())
        .map((line, index) => ({
          id: `manual-${line.id ?? index}`,
          manual_charge: line.manual_charge,
          narration: line.narration || "",
          manual_amount: String(line.manual_amount ?? line.amount ?? ""),
          vat_percentage: String(line.vat_percentage ?? billingTax(line.manual_charge, bookingMasters.billingItems)),
        })));
      setInvoiceId(v.id);
      setDirty(false);
    } catch (err) { showToast(`Failed to load invoice: ${extractErrorMessage(err)}`, "error"); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const targetId = location.state?.editId;
    if (targetId == null || handledEditNavigation.current === String(targetId)) return;
    handledEditNavigation.current = String(targetId);
    navigate(location.pathname, { replace: true, state: null });
    loadInvoices().then((savedInvoices) => {
      const selected = savedInvoices.find((item) => String(item.id) === String(targetId));
      if (selected) showInvoice(selected);
      else showToast("The selected invoice could not be found", "error");
    });
  }, [location.key]);

  const openInvoice = async (v) => {
    if (v && await canLeave()) return showInvoice(v);
  };

  async function editLatest() {
    const data = await loadInvoices();
    if (!data.length) return showToast("No saved invoices found", "info");
    openInvoice(data[0]);
  }

  async function refresh() {
    if (!(await canLeave())) return;
    clearScreen();
    loadPendingBookings();
  }

  const set = (key) => (e) => { setForm((f) => ({ ...f, [key]: e.target.value })); setDirty(true); };
  const getLineValue = (charge) => lineValues[String(charge.id)] || {
    narration: charge.narration || "",
    job_number: booking?.job_number || "",
    line_amount: String(inBase(charge)),
    vat_percentage: String(billingTax(charge.charge, bookingMasters.billingItems)),
  };
  const lineAmount = (line) => Number(line.invoiceLineType === "manual"
    ? line.manual_amount
    : getLineValue(line).line_amount) || 0;
  const lineVatPercent = (line) => Number(line.invoiceLineType === "manual"
    ? line.vat_percentage
    : getLineValue(line).vat_percentage) || 0;
  const lineVatAmount = (line) => Math.round((lineAmount(line) * lineVatPercent(line) / 100 + Number.EPSILON) * 100) / 100;
  const lineTotal = (line) => lineAmount(line) + lineVatAmount(line);
  const setLineValue = (charge, field, value) => {
    setLineValues((current) => ({
      ...current,
      [String(charge.id)]: {
        ...(current[String(charge.id)] || {
          narration: charge.narration || "",
          job_number: booking?.job_number || "",
          line_amount: String(inBase(charge)),
          vat_percentage: String(billingTax(charge.charge, bookingMasters.billingItems)),
        }),
        [field]: value,
        ...(field === "manual_charge" ? { vat_percentage: String(billingTax(value, bookingMasters.billingItems)) } : {}),
      },
    }));
    setDirty(true);
  };

  function addManualLine() {
    setManualLines((current) => [...current, {
      id: `manual-${Date.now()}-${Math.random()}`,
      manual_charge: "",
      narration: "",
      manual_amount: "",
      vat_percentage: "0",
    }]);
    setDirty(true);
  }

  function setManualLine(id, field, value) {
    setManualLines((current) => current.map((line) =>
      line.id === id ? {
        ...line,
        [field]: value,
        ...(field === "manual_charge" ? { vat_percentage: String(billingTax(value, bookingMasters.billingItems)) } : {}),
      } : line
    ));
    setDirty(true);
  }

  function removeBookingCharge(charge) {
    setIncludedChargeIds((current) => (current === null
      ? charges.filter((item) => String(item.id) !== String(charge.id)).map((item) => String(item.id))
      : current.filter((id) => String(id) !== String(charge.id))));
    setDirty(true);
  }

  function removeManualLine(id) {
    setManualLines((current) => current.filter((line) => line.id !== id));
    setDirty(true);
  }

  async function saveInvoice() {
    if (!chosen.length && !manualLines.length) return showToast("Select or add at least one charge", "error");
    if (chosen.some((line) => {
      const value = getLineValue(line);
      return value.line_amount === "" || !Number.isFinite(Number(value.line_amount)) ||
        value.vat_percentage === "" || !Number.isFinite(Number(value.vat_percentage));
    })) return showToast("Enter a valid amount and VAT percentage for each charge", "error");
    if (manualLines.some((line) =>
      !line.manual_charge.trim() || line.manual_amount === "" || !Number.isFinite(Number(line.manual_amount)) ||
      line.vat_percentage === "" || !Number.isFinite(Number(line.vat_percentage))
    )) {
      return showToast("Enter a charge name and amount for each manual item", "error");
    }
    const fields = {
      party: form.party,
      invoice_date: form.date,
      lines: [
        ...chosen.map((charge) => ({
          booking_charge: charge.id,
          ...getLineValue(charge),
        })),
        ...manualLines.map((line) => ({
          booking_charge: null,
          manual_charge: line.manual_charge,
          manual_amount: line.manual_amount,
          line_amount: line.manual_amount,
          vat_percentage: line.vat_percentage,
          narration: line.narration,
          job_number: "",
        })),
      ],
    };
    try {
      setBusy(true);
      const result = editing
        ? await updateInvoice(invoiceId, {
            booking: booking.id, bl: bl.id,
            ...fields,
          })
        : await createInvoice({ booking: booking.id, bl: bl.id, ...fields });
      if (editing) {
        await loadInvoices();
        setInvoiceId(result.id);
        setDirty(false);
      } else {
        clearScreen(); // back to a blank new invoice
        loadPendingBookings();
        // Refresh next invoice number
        getNextInvoiceNumber().then((d) => setNextNumber(d.next_number))
            .catch((err) => showToast(`Failed to refresh invoice number: ${extractErrorMessage(err)}`, "error"));
      }
      showToast(editing ? "Invoice updated" : "Invoice saved", "success");
    } catch (err) { showToast(`Failed to save invoice: ${extractErrorMessage(err)}`, "error"); }
    finally { setBusy(false); }
  }

  async function removeInvoice() {
    if (!(await confirmToast(`Delete invoice ${invoice.invoice_number}?`, "Delete"))) return;
    try {
      setBusy(true);
      await deleteInvoice(invoiceId);
      clearScreen();
      loadPendingBookings();
      // Refresh next invoice number
      getNextInvoiceNumber().then((d) => setNextNumber(d.next_number))
        .catch((err) => showToast(`Failed to refresh invoice number: ${extractErrorMessage(err)}`, "error"));
      showToast("Invoice deleted", "success");
    } catch (err) { showToast(`Failed to delete invoice: ${extractErrorMessage(err)}`, "error"); }
    finally { setBusy(false); }
  }

  async function printDoc() {
    if (!booking) {
      try {
        setBusy(true);
        const savedInvoices = await loadInvoices();
        if (!savedInvoices.length) {
          showToast("No saved invoices found", "info");
          return;
        }
        setPrintDocument(await printInvoice(savedInvoices[0].id));
      } catch (err) {
        showToast(`Failed to prepare invoice print: ${extractErrorMessage(err)}`, "error");
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!bl) return showToast("Select an invoice B/L before printing", "info");
    try {
      setBusy(true);
      const response = await previewInvoice({
        booking: booking.id,
        bl: bl.id,
        party: form.party,
        invoice_date: form.date,
        invoice_number: editing ? invoice.invoice_number : nextNumber || "DRAFT",
        lines: [
          ...chosen.map((charge) => ({
            booking_charge: charge.id,
            ...getLineValue(charge),
          })),
          ...manualLines.map((line) => ({
            booking_charge: null,
            manual_charge: line.manual_charge,
            manual_amount: line.manual_amount || 0,
            line_amount: line.manual_amount || 0,
            vat_percentage: line.vat_percentage || 0,
            narration: line.narration,
          })),
        ],
      });
      setPrintDocument(response);
    } catch (err) {
      showToast(`Failed to prepare invoice print: ${extractErrorMessage(err)}`, "error");
    } finally {
      setBusy(false);
    }
  }

  async function close() {
    if (!editing) return navigate("/");
    if (await canLeave()) clearScreen();
  }

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex h-full min-h-0 flex-col gap-2 overflow-y-auto`}>
      <PageHeader icon={DollarSign} loading={initializing}
        title={editing ? `Invoice ${invoice?.invoice_number || ""}` : "New Invoice"}
        spacing="none"
        actions={
          <button
            onClick={close}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-700"
            aria-label={editing ? "Back to new invoice" : "Close and go to dashboard"}
            title={editing ? "Back to new invoice" : "Close and go to dashboard"}
          >
            <X size={16} />
          </button>
        }
      />

      <section className={`${card} grid shrink-0 grid-cols-2 gap-x-3 gap-y-2 p-3 lg:grid-cols-8`}>
        <label className={`${labelClass} lg:col-span-2`}>Job No
          <select className={`${input} !p-0 !px-2 !bg-red-50 !border-red-200 focus:!border-tide`} value={booking?.id || ""} disabled={busy || editing} onChange={(e) => selectJob(e.target.value)}>
            <option value="">Select job...</option>
            {jobOptions.map((b) => {
              const customerName = customerFor(b)?.name;
              return (
                <option key={b.id} value={b.id}>
                  {[b.job_number, customerName].filter(Boolean).join(" - ")}
                </option>
              );
            })}
          </select>
        </label>        
        <label className={`${labelClass} lg:col-span-2`}>Invoice No
          <input readOnly className={`${input} !bg-slate-50`} value={invoice?.invoice_number || nextNumber} placeholder="Generating..." />
        </label>
        <label className={`${labelClass} lg:col-span-2`}>B/L No
          <input readOnly className={`${input} !bg-slate-50`} value={bl?.bl_number || ""} />
        </label>
        <label className={`${labelClass} lg:col-span-2`}>Date
          <input type="date" className={input} disabled={!booking} value={form.date} onChange={set("date")} />
        </label>
      </section>

      {booking && (
        <div className={`${card} grid shrink-0 overflow-hidden lg:grid-cols-[minmax(15rem,2fr)_5fr]`}>
          <section className="min-w-0 border-b border-slate-200 bg-slate-50 px-4 py-2.5 lg:border-b-0 lg:border-r">
            <SectionHeading icon={Contact} className="mb-2">Customer details</SectionHeading>
            <DetailFields
              columns="sm:grid-cols-4 lg:grid-cols-2"
              fields={[
                ["Customer Name", form.party || customer?.name || null],
                ["Phone No.", customer?.phone || null],
                ["Place", customer?.country || null],
                ["Address", customer?.address || null],
              ]}
            />
          </section>
          <section className="min-w-0 px-4 py-2.5">
            <SectionHeading icon={Ship} className="mb-2">Shipment details</SectionHeading>
            <DetailFields fields={bookingDetails} columns="sm:grid-cols-3 xl:grid-cols-5" />
          </section>
        </div>
      )}

      <section className={`${box} flex-1 ${bl ? "min-h-[24rem] md:min-h-[19rem]" : ""}`}>
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 py-2">
          <SectionHeading icon={Receipt}>Charges</SectionHeading>
          <Button size="sm" variant="secondary" icon={Plus} onClick={addManualLine} disabled={busy || !booking}>Add item</Button>
        </div>
        <Grid rows={invoiceRows} empty="Select a job to see its charges or add a manual item"
          cols={[
            { label: "Sl No", cell: (_, index) => index + 1 },
            { label: "Charge", cell: (c) => c.invoiceLineType === "manual" ? (
              <SearchableDropdown
                value={String(c.manual_charge || "")}
                onChange={(value) => setManualLine(c.id, "manual_charge", value || "")}
                options={[
                  ...(c.manual_charge && !billingItemOptions.some((option) => option.id === String(c.manual_charge))
                    ? [{ id: String(c.manual_charge), name: String(c.manual_charge) }]
                    : []),
                  ...billingItemOptions,
                ]}
                placeholder="Select charge..."
                className="text-xs [&_button[aria-haspopup]]:!h-8 [&_button[aria-haspopup]]:!px-2"
                disabled={busy}
                portal
              />
            ) : (
              <SearchableDropdown
                value={String(getLineValue(c).manual_charge || c.charge || "")}
                onChange={(value) => setLineValue(c, "manual_charge", value || "")}
                options={[
                  ...(!billingItemOptions.some((option) => option.id === String(getLineValue(c).manual_charge || c.charge || ""))
                    ? [{ id: String(getLineValue(c).manual_charge || c.charge || ""), name: String(getLineValue(c).manual_charge || c.charge || "")}]
                    : []),
                  ...billingItemOptions,
                ]}
                placeholder="Select charge..."
                className="text-xs [&_button[aria-haspopup]]:!h-8 [&_button[aria-haspopup]]:!px-2"
                disabled={busy}
                portal
              />
            ) },
            { label: "Narration", cell: (c) => (
              <input
                aria-label={c.invoiceLineType === "manual" ? "Manual narration" : `Narration for ${c.charge}`}
                className={input}
                value={c.invoiceLineType === "manual" ? c.narration : getLineValue(c).narration}
                disabled={busy}
                onChange={(e) => c.invoiceLineType === "manual"
                  ? setManualLine(c.id, "narration", e.target.value)
                  : setLineValue(c, "narration", e.target.value)}
              />
            ) },
            { label: "Job No", cell: (c) => c.invoiceLineType === "manual" ? (
              <span className="text-slate-400">-</span>
            ) : (
              <input
                aria-label={`Job number for ${c.charge}`}
                className={input}
                value={getLineValue(c).job_number}
                disabled={busy}
                onChange={(e) => setLineValue(c, "job_number", e.target.value)}
              />
            ) },
            { label: "Amount", right: true, cell: (c) => c.invoiceLineType === "manual" ? (
              <input
                type="number"
                min="0"
                step="any"
                aria-label="Manual amount"
                className={`${input} text-right tabular-nums [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                style={{ WebkitAppearance: "textfield" }}
                value={c.manual_amount}
                disabled={busy}
                onChange={(e) => setManualLine(c.id, "manual_amount", e.target.value)}
              />
            ) : (
              <input
                type="number"
                min="0"
                step="any"
                aria-label={`Amount for ${c.charge}`}
                className={`${input} text-right tabular-nums [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                style={{ WebkitAppearance: "textfield" }}
                value={getLineValue(c).line_amount}
                disabled={busy}
                onChange={(e) => setLineValue(c, "line_amount", e.target.value)}
              />
            ) },
            { label: "VAT %", right: true, cell: (c) => (
              <input
                type="number"
                min="0"
                step="0.01"
                aria-label={`VAT percentage for ${c.charge || c.manual_charge || "item"}`}
                className={`${input} text-right tabular-nums [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                style={{ WebkitAppearance: "textfield" }}
                value={c.invoiceLineType === "manual" ? c.vat_percentage : getLineValue(c).vat_percentage}
                disabled={busy}
                onChange={(e) => c.invoiceLineType === "manual"
                  ? setManualLine(c.id, "vat_percentage", e.target.value)
                  : setLineValue(c, "vat_percentage", e.target.value)}
              />
            ) },
            { label: "VAT Amount", right: true, cell: (c) => money(lineVatAmount(c)) },
            { label: "Total", right: true, cell: (c) => money(lineTotal(c)) },
            { label: "Action", cell: (c) => c.invoiceLineType === "manual" ? (
              <Button
                type="button"
                size="sm"
                variant="danger"
                icon={Trash2}
                aria-label="Remove manual charge"
                title="Remove manual charge"
                onClick={() => removeManualLine(c.id)}
                disabled={busy}
              />
            ) : (
              <Button
                type="button"
                size="sm"
                variant="danger"
                icon={Trash2}
                aria-label={`Remove ${c.charge} charge`}
                title={`Remove ${c.charge} charge`}
                onClick={() => removeBookingCharge(c)}
                disabled={busy}
              />
            ) },
          ]} />
        <div className="grid shrink-0 grid-cols-[4%_10%_17%_17%_17%_15%_9%_7%_4%] items-center border-t-2 border-amber-500 bg-slate-50 px-2 py-2 text-xs font-semibold text-ink">
          <span className="col-span-4">Total</span>
          <span className="pr-2 text-right tabular-nums">{money(invoiceRows.reduce((sum, line) => sum + lineAmount(line), 0))}</span>
          <span />
          <span className="pr-2 text-right tabular-nums">{money(invoiceRows.reduce((sum, line) => sum + lineVatAmount(line), 0))}</span>
          <span className="pr-2 text-right tabular-nums text-tide">{money(invoiceRows.reduce((sum, line) => sum + lineTotal(line), 0))}</span>
          <span />
        </div>
        {bl && (
          <div className="shrink-0 border-t border-slate-200 px-3 py-2">
            <SectionHeading as="h3" icon={FileText} className="mb-2">B/L details</SectionHeading>
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 md:grid-cols-4">
              {blDetails.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <p className="text-[11px] font-medium leading-4 text-slate-600">{label}</p>
                  <p className="truncate text-xs font-medium text-slate-900" title={value || "-"}>{value || "-"}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="ui-action-bar">
        <div className="ml-auto flex flex-wrap gap-2">
          {editing && <Button size="sm" variant="secondary" icon={ChevronLeft} title="Previous invoice" aria-label="Previous invoice" onClick={() => openInvoice(ordered[pos - 1])} disabled={busy || pos <= 0} />}
          <Button size="sm" variant="secondary" icon={Pencil} onClick={editLatest} disabled={busy}>Edit</Button>
          {editing && <Button size="sm" variant="secondary" icon={ChevronRight} title="Next invoice" aria-label="Next invoice" onClick={() => openInvoice(ordered[pos + 1])} disabled={busy || pos >= ordered.length - 1} />}
          {editing && <Button size="sm" variant="danger" icon={Trash2} onClick={removeInvoice} disabled={busy || !invoice}>Remove</Button>}
          <Button size="sm" variant="secondary" icon={RefreshCw} onClick={refresh} disabled={busy}>Refresh</Button>
          <Button size="sm" variant="secondary" icon={Printer} onClick={printDoc} disabled={busy || (!!booking && (!bl || !invoiceRows.length))}>Print</Button>
          <Button size="sm" variant="primary" icon={Save} onClick={saveInvoice} disabled={busy || !booking || (editing ? !dirty : (!chosen.length && !manualLines.length))}>{editing ? "Update" : "Save"}</Button>
        </div>
      </div>
      <InvoicePrintPreview printDocument={printDocument} onClose={() => setPrintDocument(null)} />
    </div>
  );
}
