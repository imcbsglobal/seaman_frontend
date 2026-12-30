import SectionHeading from "../../../shared/SectionHeading";
import DetailFields from "../DetailFields";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../../components";
import PageHeader from "../../../shared/PageHeader";
import { COMPACT_FIELD_CLASS, COMPACT_LABEL_CLASS, PAGE_WIDTH_CLASS } from "../../../utils/uiStyles";
import { Receipt, FileText, DollarSign, X, ChevronLeft, ChevronRight, Pencil, Trash2, RefreshCw, Printer, Save, Contact, Ship, Plus } from "lucide-react";
import { useToast } from "../../../context/useToast";
import { extractErrorMessage } from "../../../utils/errorFormatter";
import {
  fetchInvoices, fetchBookingDetail, createInvoice, updateInvoice, deleteInvoice,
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
const invoiceLineValues = (booking, bl, invoiceLines = []) => {
  const values = Object.fromEntries((bl?.charges || []).map((charge) => [
    String(charge.id),
    { narration: charge.narration || "", job_number: booking?.job_number || "" },
  ]));
  invoiceLines.forEach((line) => {
    const chargeId = typeof line.booking_charge === "object"
      ? line.booking_charge?.id
      : line.booking_charge;
    if (chargeId == null) return;
    values[String(chargeId)] = {
      narration: line.narration || "",
      job_number: line.job_number || "",
    };
  });
  return values;
};
const money = (v) => Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sell = (c) => Number(c.sell_amount ?? Number(c.rate || 0) * Number(c.qty || 1));
const inBase = (c) => sell(c) * Number(c.ex_rate || 1);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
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

export default function InvoicingPage() {
  const { showToast, confirmToast } = useToast();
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
  const invoice = invoices.find((v) => v.id === invoiceId);
  const editing = invoiceId !== null;
  const ordered = [...invoices].reverse(); // oldest to newest
  const pos = ordered.findIndex((v) => v.id === invoiceId);

  const canLeave = async () => !dirty || confirmToast("Discard the changes on this screen?", "Discard");

  function reset(b) {
    setForm({ ...emptyForm(), party: customerFor(b)?.name || "" });
    const nextBl = b?.bls?.[0] || null;
    setSelectedBlId(nextBl?.id ?? null);
    setIncludedChargeIds(null);
    setLineValues(invoiceLineValues(b, nextBl));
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
      setLineValues(invoiceLineValues(selectedBooking, invoiceBl, v.lines || []));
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
        })));
      setInvoiceId(v.id);
      setDirty(false);
    } catch (err) { showToast(`Failed to load invoice: ${extractErrorMessage(err)}`, "error"); }
    finally { setBusy(false); }
  }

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
  };
  const setLineValue = (charge, field, value) => {
    setLineValues((current) => ({
      ...current,
      [String(charge.id)]: {
        ...(current[String(charge.id)] || {
          narration: charge.narration || "",
          job_number: booking?.job_number || "",
        }),
        [field]: value,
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
    }]);
    setDirty(true);
  }

  function setManualLine(id, field, value) {
    setManualLines((current) => current.map((line) =>
      line.id === id ? { ...line, [field]: value } : line
    ));
    setDirty(true);
  }

  function removeManualLine(id) {
    setManualLines((current) => current.filter((line) => line.id !== id));
    setDirty(true);
  }

  async function saveInvoice() {
    if (!chosen.length && !manualLines.length) return showToast("Select or add at least one charge", "error");
    if (manualLines.some((line) =>
      !line.manual_charge.trim() || line.manual_amount === "" || !Number.isFinite(Number(line.manual_amount))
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

  function printDoc(dummy) {
    const rows = [
      ...chosen.map((c) => ({
        charge: chargeName(c, bookingMasters.billingItems),
        narration: getLineValue(c).narration,
        jobNumber: getLineValue(c).job_number,
        amount: inBase(c),
      })),
      ...manualLines.map((line) => ({
        charge: line.manual_charge,
        narration: line.narration,
        jobNumber: "",
        amount: Number(line.manual_amount || 0),
      })),
    ];
    const total = rows.reduce((s, r) => s + r.amount, 0);
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;width:0;height:0;border:0";
    frame.onload = () => {
      frame.contentWindow.onafterprint = () => frame.remove();
      frame.contentWindow.print();
    };
    frame.srcdoc = `<body style="font-family:Arial">
      <img src="/logo.png" height="60">
      <h2>${esc(dummy ? "Dummy invoice" : "Invoice")} ${dummy ? "" : esc(invoice.invoice_number)}</h2>
      <p>${esc(dummy ? form.party : invoice.party)}<br>Job: ${esc(booking.job_number)}<br>Date: ${esc(dummy ? form.date : invoice.invoice_date)}</p>
      <table width="100%" border="1" cellpadding="6" style="border-collapse:collapse">
      <tr><th align="left">Charge</th><th align="left">Narration</th><th align="left">Job No</th><th align="right">Amount (AED)</th></tr>
      ${rows.map((r) => `<tr><td>${esc(r.charge)}</td><td>${esc(r.narration)}</td><td>${esc(r.jobNumber)}</td><td align="right">${money(r.amount)}</td></tr>`).join("")}
      <tr><th colspan="3" align="left">Total</th><th align="right">${money(total)}</th></tr></table></body>`;
    document.body.appendChild(frame);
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
            {bookings.map((b) => <option key={b.id} value={b.id}>{b.job_number}</option>)}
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
              <input aria-label="Manual charge" className={input} value={c.manual_charge} disabled={busy} onChange={(e) => setManualLine(c.id, "manual_charge", e.target.value)} />
            ) : chargeName(c, bookingMasters.billingItems) },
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
                className={`${input} text-right tabular-nums`}
                value={c.manual_amount}
                disabled={busy}
                onChange={(e) => setManualLine(c.id, "manual_amount", e.target.value)}
              />
            ) : money(sell(c)) },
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
            ) : null },
          ]} />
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
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50 px-3 py-2">
          <span className="ml-auto text-sm font-medium text-slate-600">Total (BC)</span>
          <span className="text-base font-semibold tabular-nums">
            {money(chosen.reduce((total, charge) => total + inBase(charge), 0)
              + manualLines.reduce((total, line) => total + Number(line.manual_amount || 0), 0))}
          </span>
        </div>
      </section>

      <div className="ui-action-bar">
        <div className="ml-auto flex flex-wrap gap-2">
          {editing && <Button size="sm" variant="secondary" icon={ChevronLeft} title="Previous invoice" aria-label="Previous invoice" onClick={() => openInvoice(ordered[pos - 1])} disabled={busy || pos <= 0} />}
          <Button size="sm" variant="secondary" icon={Pencil} onClick={editLatest} disabled={busy}>Edit</Button>
          {editing && <Button size="sm" variant="secondary" icon={ChevronRight} title="Next invoice" aria-label="Next invoice" onClick={() => openInvoice(ordered[pos + 1])} disabled={busy || pos >= ordered.length - 1} />}
          {editing && <Button size="sm" variant="danger" icon={Trash2} onClick={removeInvoice} disabled={busy || !invoice}>Remove</Button>}
          <Button size="sm" variant="secondary" icon={RefreshCw} onClick={refresh} disabled={busy}>Refresh</Button>
          <Button size="sm" variant="secondary" icon={Printer} onClick={() => printDoc(!editing)} disabled={busy || !booking || (editing && !invoice)}>Print</Button>
          <Button size="sm" variant="primary" icon={Save} onClick={saveInvoice} disabled={busy || !booking || (editing ? !dirty : (!chosen.length && !manualLines.length))}>{editing ? "Update" : "Save"}</Button>
        </div>
      </div>
    </div>
  );
}
