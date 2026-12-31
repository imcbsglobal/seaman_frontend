import { CustomerDetails } from "../DetailFields";
import SectionHeading from "../../../shared/SectionHeading";
import AttachmentPreview from "../../../shared/AttachmentPreview";
import { useRef, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { Button, DatePicker, StatusBadge, Table } from "../../../components";
import SearchableDropdown from "../../../components/common/SearchableDropdown";
import RequiredLabel from "../../../components/common/RequiredLabel";
import PageHeader from "../../../shared/PageHeader";
import { useCurrencyFormatter } from "../../../hooks/useCurrencyFormatter";
import { useToast } from "../../../context/useToast";
import { extractErrorMessage } from "../../../utils/errorFormatter";
import {
  FIELD_CONTROL_CLASS,
  COMPACT_FIELD_CLASS,
  COMPACT_LABEL_CLASS,
  PAGE_WIDTH_CLASS,
} from "../../../utils/uiStyles";
import {
  Contact, Ship, Container, Package, FileText, Receipt,
  Briefcase,
  Pencil,
  RefreshCw,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Upload,
  Save,
  Trash2,
  X,
  Loader,
} from "lucide-react";
import {
  fetchBookings,
  fetchNextJobNumber,
  createBooking,
  updateBooking,
  deleteBooking,
  mapApiToForm,
  mapFormToApi,
  makeEmptyJob,
  emptyBl,
  sumLines,
  fetchLines,
  fetchPorts,
  fetchCargoSizes,
  fetchVessels,
  fetchUsers,
  fetchCustomers,
  fetchUnits,
  fetchBillingItems,
  fetchQuotations,
  fetchQuotationDetail,
  uploadBookingAttachments,
} from "./bookingApi";

const tabs = [
  ["bl", "BL", FileText], ["containers", "Containers", Container], ["charges", "Charges", Receipt],
];

const asList = (data) => (Array.isArray(data) ? data : data?.results || []);

/* ---------- goods rows ----------
   One row = one container line: Container / Seal / Size (Marks and numbers)
   plus Description / No. (Pkg.) / Units / Wt. / Vol.
   Container, seal and size live in bl.containers. The other five columns are
   stored as one line per row in bl.description / packages / units / weight /
   volume, and bl.marks is rebuilt from the containers, so the API stays the same. */

const GOODS_LINE_FIELDS = ["description", "packages", "units", "weight", "volume"];

const blankContainer = () => ({ containerNo: "", sealNo: "", size: "" });

const splitLines = (text) => (text || "").split("\n");
const joinLines = (lines) => {
  const out = [...lines];
  while (out.length && out[out.length - 1] === "") out.pop(); // no trailing blank lines
  return out.join("\n");
};

const lineAt = (text, i) => splitLines(text)[i] ?? "";

function setLineAt(text, i, value) {
  const lines = splitLines(text);
  while (lines.length <= i) lines.push("");
  lines[i] = String(value).replace(/\n/g, " ");
  return joinLines(lines);
}

function insertLineAt(text, at) {
  const lines = splitLines(text);
  if (at >= lines.length) return text;
  lines.splice(at, 0, "");
  return joinLines(lines);
}

function removeLineAt(text, i) {
  const lines = splitLines(text);
  if (i >= lines.length) return text;
  lines.splice(i, 1);
  return joinLines(lines);
}

const marksFrom = (containers) =>
  containers
    .filter((c) => c.containerNo || c.sealNo)
    .map((c) => `CNTR # ${c.containerNo}\nSEAL ${c.sealNo}`)
    .join("\n");

/* ---------- shared styles ---------- */

const inputClass = COMPACT_FIELD_CLASS;
const labelClass = COMPACT_LABEL_CLASS;
const cardClass = "ui-panel";
// makes DatePicker match the other fields
const dateClass =
  "lg:col-span-2 [&_label]:!text-[11px] [&_label]:!font-medium [&_label]:!leading-4 [&_label]:!text-slate-600 [&_input]:!h-8 [&_input]:!text-xs";

/* ---------- small building blocks ---------- */

function Field({ label, span = "", required = false, children }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${span}`}>
      <span className={labelClass}>
        {label}
        {required && <span className="text-red-600 font-bold"> *</span>}
      </span>
      {children}
    </label>
  );
}

function Text({ label, span, value, onChange, list, type = "text", right, readOnly, disabled, required = false }) {
  return (
    <Field label={label} span={span} required={required}>
      <input
        type={type}
        value={value}
        list={list}
        readOnly={readOnly}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className={`${inputClass} ${right ? "text-right tabular-nums" : ""} ${readOnly ? "!bg-slate-50 font-semibold" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      />
    </Field>
  );
}

function Select({ label, span, value, onChange, options = [], placeholder = "Select...", disabled, required = false }) {
  return (
    <Field label={label} span={span} required={required}>
      <select
        value={value || ""}
        onChange={(e) => onChange?.(e.target.value ? parseInt(e.target.value) : "")}
        disabled={disabled}
        className={`${inputClass} !p-0 !px-2 cursor-pointer ${value ? "disabled:!bg-white disabled:!text-ink disabled:opacity-100 disabled:[-webkit-text-fill-color:currentColor]" : "disabled:opacity-50"}`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.code} - {opt.name || opt.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

function Area({ label, span, value, onChange, right, minHeight = "min-h-12" }) {
  return (
    <Field label={label} span={span}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD_CONTROL_CLASS} ${minHeight} flex-1 resize-none overflow-y-auto overflow-x-hidden !px-2 !py-1.5 !text-xs !leading-5 ${right ? "text-right tabular-nums" : ""}`}
      />
    </Field>
  );
}

function Btn({ icon: Icon, children, onClick, disabled, tone = "default", title, label }) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={label}
      icon={Icon}
      variant={tone === "primary" ? "primary" : tone === "danger" ? "danger" : "secondary"}
      size="sm"
    >
      {children}
    </Button>
  );
}

/* ---------- page ---------- */

function BookingUser({ value, users, login, onChange }) {
  return (
    <Field label="User" required>
      <select
        className={`${inputClass} !p-0 !px-2 cursor-pointer`}
        value={value || ""}
        onChange={(event) => onChange(event.target.value ? Number(event.target.value) : "")}
      >
        <option value="">{login || "Select user..."}</option>
        {users.map((entry) => (
          <option key={entry.id} value={entry.id}>
            {entry.username || `${entry.code} - ${entry.name}`}
          </option>
        ))}
      </select>
    </Field>
  );
}

export default function SeaExportPage() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const formatMoney = useCurrencyFormatter();
  const { showToast, confirmToast } = useToast();
  const saved = useRef({ job: null, bls: [emptyBl] });
  const handledEditNavigation = useRef(null);

  const [job, setJob] = useState(makeEmptyJob);
  const [bls, setBls] = useState([emptyBl]);
  const [idx, setIdx] = useState(0);
  const [headerOpen, setHeaderOpen] = useState(true);
  const [tab, setTab] = useState("bl");
  const [dirty, setDirty] = useState(false);
  const [cSel, setCSel] = useState(0); // selected container row
  const [chSel, setChSel] = useState(0); // selected charge row
  
  // State for manual vessel and line entry
  const [vesselOther, setVesselOther] = useState("");
  const [lineOther, setLineOther] = useState("");
  const [showVesselInput, setShowVesselInput] = useState(false);
  const [showLineInput, setShowLineInput] = useState(false);
  
  const [marksShown, setMarksShown] = useState(1); // rows on screen in Marks and numbers
  const [goodsShown, setGoodsShown] = useState(1); // rows on screen in Description of goods
  const [focusRow, setFocusRow] = useState(null); // { section, i }: row to scroll to / focus after "+"

  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [previewAttachment, setPreviewAttachment] = useState(null);

  // Edit mode: the saved bookings (oldest → newest) and which one is on screen
  const [bookings, setBookings] = useState([]);
  const [bookingIdx, setBookingIdx] = useState(-1); // -1 = not editing
  const editing = bookingIdx >= 0;

  // Master data
  const [lines, setLines] = useState([]);
  const [ports, setPorts] = useState([]);
  const [cargoSizes, setCargoSizes] = useState([]);
  const [vessels, setVessels] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);
  const login = user?.username?.trim();
  const loginUser = !job.bookingId && login && users.find((entry) =>
    entry.username?.trim().toLowerCase() === login.toLowerCase()
  );
  const bookingUserId = job.user || loginUser?.id || "";
  const [units, setUnits] = useState([]);
  const [billingItems, setBillingItems] = useState([]);
  const [quotations, setQuotations] = useState([]);

  const bl = bls[idx];
  const selectedCustomer = customers.find(
    (customer) => String(customer.id) === String(job.customer)
  );
  // Charge references survive save/reload and individual charge deletions.
  const selectedNumbers = [...new Set(bls.flatMap((bill) =>
    bill.charges.map((row) => row.quotation_number).filter(Boolean)
  ))];
  const canAddQuotation = (q) =>
    q.status === "PENDING" && q.customer && q.quotation_number &&
    (!job.customer || String(q.customer) === String(job.customer)) &&
    !selectedNumbers.includes(q.quotation_number);
  const quotationOptions = quotations.filter(canAddQuotation).map((q) => ({
    id: q.id,
    name: `${q.quotation_number} - ${q.customer_detail?.name || q.customer}`,
  }));

  const totalPkg = sumLines(bl.packages, 0);
  const totalWt = sumLines(bl.weight, 3);
  const totalVol = sumLines(bl.volume, 3);
  const setJobField = (key) => (value) => {
    setJob((j) => ({ ...j, [key]: value }));
    setDirty(true);
  };
  const setBlField = (key) => (value) => {
    setBls((list) => list.map((b, i) => (i === idx ? { ...b, [key]: value } : b)));
    setDirty(true);
  };

  useEffect(() => {
    Promise.allSettled([loadMasterData(), loadNextJobNo()]).then(() => setInitializing(false));
  }, []);

  async function loadNextJobNo() {
    try {
      const res = await fetchNextJobNumber();
      setJob((j) => ({ ...j, jobNo: res.job_number }));
    } catch (err) {
      console.error("Failed to load next job number:", err);
      showToast(`Failed to load next booking number: ${extractErrorMessage(err)}`, 'error');
    }
  }

  async function loadMasterData() {
    const results = await Promise.allSettled([
      fetchLines().then(setLines),
      fetchPorts().then(setPorts),
      fetchCargoSizes().then(setCargoSizes),
      fetchVessels().then(setVessels),
      fetchCustomers().then(setCustomers),
      fetchUsers().then(setUsers),
      fetchUnits().then(setUnits),
      fetchBillingItems().then(setBillingItems),
      fetchQuotations().then(setQuotations),
    ]);
    const failure = results.find(result => result.status === "rejected");
    if (failure) showToast(`Failed to load master data: ${extractErrorMessage(failure.reason)}`, "error");
  }

  // Put a booking (as returned by the API) onto the screen
  function applyBooking(api) {
    const { job: j, bls: b } = mapApiToForm(api);
    setJob(j);
    setAttachments(api.attachments || []);
    setPendingAttachments([]);
    setBls(b);
    setIdx(0);
    setCSel(0);
    setChSel(0);
    setDirty(false);
    setMarksShown(1);
    setGoodsShown(1);
    // Set toggle states for manual entries
    setVesselOther(j.vesselOther || "");
    setLineOther(j.lineOther || "");
    setShowVesselInput(!!j.vesselOther && !j.vessel);
    setShowLineInput(!!j.lineOther && !j.line);
    saved.current = { job: j, bls: b };
  }

  function resetJobHeader() {
    setHeaderOpen(true);
    setJob(makeEmptyJob());
    setAttachments([]);
    setPendingAttachments([]);
    setVesselOther("");
    setLineOther("");
    setShowVesselInput(false);
    setShowLineInput(false);
  }

  async function refreshPage() {
    if (dirty && !(await confirmToast("Discard the changes on this screen?", "Discard"))) return;
    resetJobHeader();
    setBls([emptyBl]);
    setIdx(0);
    setCSel(0);
    setChSel(0);
    setDirty(false);
    setMarksShown(1);
    setGoodsShown(1);
    setBookings([]);
    setBookingIdx(-1);
    loadNextJobNo();
    loadMasterData();
  }

  async function saveJob() {
    const hasMissingChargeQuantity = bls.some((bill) =>
      (bill.charges || []).some((charge) =>
        (charge.charge || charge.narration || charge.rate) && String(charge.qty ?? "") === ""
      )
    );
    if (hasMissingChargeQuantity) {
      return showToast("Enter a quantity for each charge", "error");
    }

    try {
      setLoading(true);
      const payload = mapFormToApi({ ...job, user: bookingUserId }, bls, vesselOther, lineOther);
      const isUpdate = !!job.bookingId;
      const result = isUpdate
        ? await updateBooking(job.bookingId, payload)
        : await createBooking(payload);
      let savedResult = result;
      if (pendingAttachments.length) {
        savedResult = await uploadBookingAttachments(result.id, pendingAttachments);
        setPendingAttachments([]);
      }
      fetchQuotations()
        .then(setQuotations)
        .catch((refreshError) => {
          console.error("Failed to refresh quotations after booking save:", refreshError);
          showToast(`Booking saved, but quotations could not be refreshed: ${extractErrorMessage(refreshError)}`, 'error');
        });
      applyBooking(savedResult);
      if (isUpdate && bookingIdx >= 0) {
        setBookings((list) => list.map((b, i) => (i === bookingIdx ? savedResult : b)));
      }
      showToast(isUpdate ? "Booking updated successfully" : "Booking created successfully", 'success');
      setLoading(false);
      const goToInvoice = await confirmToast(
        "Booking saved. Would you like to go to Invoicing or stay in Booking?",
        "Go to Invoicing",
        "Stay in Booking"
      );
      if (goToInvoice) {
        navigate("/seaexport/sea-export/invoice", { state: { bookingId: savedResult.id || result.id } });
        return;
      }

      if (!isUpdate || bookingIdx < 0) {
        // After creating a new booking, clear the form for next entry.
        resetJobHeader();
        setBls([emptyBl]);
        setIdx(0);
        setCSel(0);
        setChSel(0);
        setMarksShown(1);
        setGoodsShown(1);
        setBookingIdx(-1);
        setDirty(false);
        loadNextJobNo();
      }
    } catch (err) {
      const errorMsg = extractErrorMessage(err);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  }

  function showBooking(list, index) {
    applyBooking(list[index]);
    setBookingIdx(index);
  }

  // Edit: load the saved bookings and open the latest one
  async function editJob(targetId = null) {
    // Ignore React click events; only a booking ID or booking object is a target.
    targetId = targetId && typeof targetId === "object" ? targetId.id ?? null : targetId;
    if (dirty && !(await confirmToast("Discard the changes on this screen?", "Discard"))) return;
    try {
      setLoading(true);
      const list = asList(await fetchBookings()).slice().reverse(); // oldest → newest
      if (list.length === 0) {
        showToast("No saved bookings found.", 'info');
        return;
      }
      setBookings(list);
      const index = targetId == null
        ? list.length - 1
        : list.findIndex((item) => String(item.id) === String(targetId));
      if (index < 0) {
        showToast("The selected booking could not be found.", "error");
        return;
      }
      showBooking(list, index);
    } catch (err) {
      const errorMsg = extractErrorMessage(err);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const targetId = location.state?.editId;
    if (targetId == null || handledEditNavigation.current === String(targetId)) return;
    handledEditNavigation.current = String(targetId);
    navigate(location.pathname, { replace: true, state: null });
    editJob(targetId);
  }, [location.key]);

  // < and > buttons
  async function goTo(index) {
    if (index < 0 || index >= bookings.length) return;
    if (dirty && !(await confirmToast("Discard the changes on this screen?", "Discard"))) return;
    showBooking(bookings, index);
  }

  async function deleteJob() {
    if (!job.bookingId) return;
    if (!(await confirmToast(`Delete job ${job.jobNo}?`, "Delete"))) return;
    try {
      setLoading(true);
      await deleteBooking(job.bookingId);
      const rest = bookings.filter((_, i) => i !== bookingIdx);
      setBookings(rest);
      if (rest.length) {
        showBooking(rest, Math.min(bookingIdx, rest.length - 1));
      } else {
        // nothing left: back to a blank new job
        setBookingIdx(-1);
        resetJobHeader();
        setBls([emptyBl]);
        setIdx(0);
        setCSel(0);
        setChSel(0);
        setMarksShown(1);
        setGoodsShown(1);
        setDirty(false);
        loadNextJobNo();
      }
      showToast("Booking deleted successfully", 'success');
    } catch (err) {
      const errorMsg = extractErrorMessage(err);
      showToast(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  }

  function undo() {
    if (!saved.current.job) return;
    setJob(saved.current.job);
    setBls(saved.current.bls);
    setIdx(0);
    setDirty(false);
  }

  async function deleteBl() {
    if (!(await confirmToast(`Delete BL ${bl.blNo || "#" + (idx + 1)}?`, "Delete"))) return;
    setBls((list) => (list.length === 1 ? [emptyBl] : list.filter((_, i) => i !== idx)));
    setIdx((i) => Math.max(0, i - (bls.length > 1 ? 1 : 0)));
    setDirty(true);
  }

  /* Marks and numbers rows = containers. Description of goods rows = one line each of
     description / pkg / units / wt / vol. The two sections are independent: "+" in one
     section only adds a row to that section. */
  const containerRows = bl.containers || [];
  const selectedContainer = containerRows[cSel];
  const marksRowCount = Math.max(1, marksShown, containerRows.length);
  const goodsRowCount = Math.max(
    1,
    goodsShown,
    ...GOODS_LINE_FIELDS.map((f) => splitLines(bl[f]).length)
  );

  /* --- Marks and numbers --- */
  // changes: containerNo / sealNo / size
  function updateMarksRow(i, changes) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const containers = [...(b.containers || [])];
        while (containers.length <= i) containers.push(blankContainer());
        containers[i] = { ...containers[i], ...changes };
        return { ...b, containers, marks: marksFrom(containers) };
      })
    );
    setDirty(true);
  }

  function addMarksRowAfter(i) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const containers = [...(b.containers || [])];
        if (i + 1 < containers.length) containers.splice(i + 1, 0, blankContainer());
        return { ...b, containers, marks: marksFrom(containers) };
      })
    );
    setMarksShown(marksRowCount + 1);
    setFocusRow({ section: "marks", i: i + 1 });
    setDirty(true);
  }

  function deleteMarksRow(i) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const containers = [...(b.containers || [])];
        if (i < containers.length) containers.splice(i, 1);
        return { ...b, containers, marks: marksFrom(containers) };
      })
    );
    setMarksShown(Math.max(1, marksRowCount - 1));
    setDirty(true);
  }

  /* --- Description of goods --- */
  // changes: description / packages / units / weight / volume
  function updateGoodsRow(i, changes) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const next = { ...b };
        GOODS_LINE_FIELDS.forEach((f) => {
          if (f in changes) next[f] = setLineAt(b[f], i, changes[f]);
        });
        return next;
      })
    );
    setDirty(true);
  }

  function addGoodsRowAfter(i) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const next = { ...b };
        GOODS_LINE_FIELDS.forEach((f) => {
          next[f] = insertLineAt(b[f], i + 1);
        });
        return next;
      })
    );
    setGoodsShown(goodsRowCount + 1);
    setFocusRow({ section: "goods", i: i + 1 });
    setDirty(true);
  }

  function deleteGoodsRow(i) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const next = { ...b };
        GOODS_LINE_FIELDS.forEach((f) => {
          next[f] = removeLineAt(b[f], i);
        });
        return next;
      })
    );
    setGoodsShown(Math.max(1, goodsRowCount - 1));
    setDirty(true);
  }

  // after "+": bring the new row into view and focus its first box
  useEffect(() => {
    if (!focusRow) return;
    const row = document.querySelector(`[data-${focusRow.section}-row="${focusRow.i}"]`);
    row?.scrollIntoView({ block: "nearest" });
    row?.querySelector("input")?.focus();
    setFocusRow(null);
  }, [focusRow]);

  /* Containers tab (same rows as Marks and numbers) */
  function setContainerField(key, value) {
    updateMarksRow(cSel, { [key]: value });
  }

  function addContainer() {
    addMarksRowAfter(marksRowCount - 1);
    setCSel(marksRowCount);
  }

  function removeContainer() {
    if (!selectedContainer) return;
    deleteMarksRow(cSel);
    setCSel((c) => Math.max(0, c - 1));
  }

  /* charge actions (charges live on the current BL) */
  const newChargeRow = () => ({ charge: "", narration: "", qty: "", rate: "", quotation_number: "" });
  const chargeRows = bl.charges || [];
  const rowTotal = (c) => (parseFloat(c.qty) || 0) * (parseFloat(c.rate) || 0);
  const chargesTotal = chargeRows.reduce((sum, c) => sum + rowTotal(c), 0);

  function setChargeField(i, key, value) {
    setBls((list) =>
      list.map((b, bi) =>
        bi === idx
          ? { ...b, charges: (b.charges || []).map((c, k) => (k === i ? { ...c, [key]: value } : c)) }
          : b
      )
    );
    setDirty(true);
  }

  // plus icon: insert a new row right below this one
  function addChargeAt(i) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const rows = [...(b.charges || [])];
        rows.splice(i + 1, 0, newChargeRow());
        return { ...b, charges: rows };
      })
    );
    setChSel(i + 1);
    setDirty(true);
  }

  // delete icon: remove this row (a blank row is kept if it was the last one)
  function deleteChargeAt(i) {
    setBls((list) =>
      list.map((b, bi) => {
        if (bi !== idx) return b;
        const rows = (b.charges || []).filter((_, k) => k !== i);
        return { ...b, charges: rows.length ? rows : [newChargeRow()] };
      })
    );
    setChSel(0);
    setDirty(true);
  }

  function applyQuotationHeader(q) {
    const manualLine = q.line ? "" : q.line_name || "";
    setLineOther(manualLine);
    setShowLineInput(Boolean(manualLine));
    setJob((current) => ({
      ...current,
      customer: q.customer,
      line: q.line || "",
      lineOther: manualLine,
      portLoad: q.destination_from,
      portDisch: q.destination_to,
    }));
  }

  async function addQuotation(id) {
    if (!id || loading) return;
    try {
      setLoading(true);
      const q = await fetchQuotationDetail(id);
      if (!canAddQuotation(q)) {
        showToast("Choose an unused pending quotation for the same customer.", "error");
        return;
      }
      if (!q.details?.length) {
        showToast("Selected quotation has no line items", "warning");
        return;
      }
      const charges = q.details.map((detail) => ({
        charge: detail.billing_item_detail?.code || "",
        narration: detail.billing_item_detail?.name || "",
        qty: String(detail.quantity ?? ""),
        rate: String(detail.rate ?? ""),
        quotation_number: q.quotation_number,
      }));
      const routeDiffers = selectedNumbers.length > 0 && (
        (q.line || q.line_name) !== (job.line || lineOther) ||
        q.destination_from !== job.portLoad || q.destination_to !== job.portDisch
      );
      if (!selectedNumbers.length) applyQuotationHeader(q);
      if (routeDiffers) {
        showToast("Charges added. The quotation has a different line or route. The booking line and ports were kept.", "warning");
      } else {
        showToast(`Quotation ${q.quotation_number} added`, "success");
      }
      setBls((list) => list.map((bill) => ({
        ...bill,
        charges: [
          ...bill.charges.filter((row) =>
            row.charge || row.narration || row.rate || row.quotation_number ||
            (row.qty !== "" && row.qty !== "1")
          ),
          ...charges,
        ],
      })));
      setDirty(true);
    } catch (err) {
      showToast(`Failed to fetch quotation: ${extractErrorMessage(err)}`, "error");
    } finally {
      setLoading(false);
    }
  }

  async function removeQuotation(number) {
    if (!(await confirmToast(`Remove ${number} and its charges from all BLs?`, "Remove"))) return;
    setBls((list) => list.map((bill) => ({
      ...bill,
      charges: bill.charges.filter((row) => row.quotation_number !== number),
    })));
    if (number === selectedNumbers[0]) {
      const next = quotations.find((q) => q.quotation_number === selectedNumbers[1]);
      if (next) applyQuotationHeader(next);
    }
    setChSel(0);
    setDirty(true);
    showToast(`Quotation ${number} removed`, "info");
  }

  // Default row: whenever the Charges tab is open and the BL has no rows, add one blank row
  useEffect(() => {
    if (tab === "charges" && (bl.charges || []).length === 0) {
      setBls((list) =>
        list.map((b, i) => (i === idx ? { ...b, charges: [newChargeRow()] } : b))
      );
    }
  }, [tab, idx, bl.charges?.length]);

  // delete + add-below icons for one row
  const rowActionButtons = (onDelete, onAdd) => (
    <div className="flex items-center justify-center gap-1">
      <Button
        type="button"
        variant="danger"
        size="sm"
        icon={Trash2}
        title="Remove row"
        aria-label="Remove row"
        onClick={onDelete}
      />
      <button
        type="button"
        title="Add row below"
        aria-label="Add row below"
        onClick={onAdd}
        className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
  const marksActions = (i) => rowActionButtons(() => deleteMarksRow(i), () => addMarksRowAfter(i));
  const goodsActions = (i) => rowActionButtons(() => deleteGoodsRow(i), () => addGoodsRowAfter(i));

  const isEdit = editing;

  return (
    <div className={`${PAGE_WIDTH_CLASS} flex h-full min-h-0 flex-col gap-2 overflow-y-auto`}>
      <PageHeader icon={Briefcase} loading={initializing}
        title={isEdit ? 'Edit Booking' : 'New Booking'}
        spacing="none"
        actions={
          <>
            <button
              type="button"
              aria-controls="booking-header"
              aria-expanded={headerOpen}
              onClick={() => setHeaderOpen((open) => !open)}
              className="flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-ink"
            >
              {headerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {headerOpen ? "Hide header" : "Show header"}
            </button>
            <button
              onClick={() => {
                if (editing) {
                  setBookingIdx(-1);
                  resetJobHeader();
                  setBls([emptyBl]);
                  setIdx(0);
                  setCSel(0);
                  setDirty(false);
                } else {
                  navigate('/');
                }
              }}
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={isEdit ? 'Back to new booking' : 'Close and go to dashboard'}
              title={isEdit ? 'Back to new booking' : 'Close and go to dashboard'}
            >
              <X size={16} />
            </button>
          </>
        }
      />

      {/* Job header */}
      <div
        id="booking-header"
        className={`${cardClass} ${headerOpen ? "grid" : "hidden"} shrink-0 lg:grid-cols-[minmax(15rem,1fr)_3.5fr]`}
      >
        <section className="min-w-0 rounded-t-lg border-b border-slate-200 bg-slate-50 px-4 py-2.5 lg:rounded-l-lg lg:rounded-tr-none lg:border-b-0 lg:border-r">
          <SectionHeading icon={Contact} className="mb-2">Customer details</SectionHeading>
          <div className="mb-2">
            <Select
              label="Customer"
              value={job.customer}
              options={customers}
              onChange={setJobField("customer")}
              placeholder="Select customer..."
              disabled={loading || Boolean(selectedNumbers.length && job.customer)}
            />
          </div>
          <CustomerDetails customer={selectedCustomer} />
        </section>
        <section className="min-w-0 px-4 py-2.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <SectionHeading icon={Ship}>Shipment details</SectionHeading>
            {editing && <StatusBadge status={job.status || 'pending'} size="sm" />}
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3 xl:grid-cols-[1.25fr_1fr_0.9fr_0.9fr_1.2fr_1.2fr]">
            <div className="flex min-w-0 flex-col gap-1">
              <span className={labelClass}>Quotation No</span>
              <SearchableDropdown
                value=""
                onChange={addQuotation}
                options={quotationOptions}
                placeholder={selectedNumbers.length ? "Add quotation..." : "Select quotation..."}
                className="text-xs [&_button[aria-haspopup]]:!h-8 [&_button[aria-haspopup]]:!px-2 [&_button[aria-haspopup]]:!bg-red-50 [&_button[aria-haspopup]]:!border-red-200 [&_button[aria-haspopup]]:focus:!border-tide [&_[role=listbox]]:!w-[min(20rem,85vw)]"
                disabled={loading}
              />
            </div>
            <Text label="Job No" value={job.jobNo} readOnly />
            <DatePicker label="Date" containerClassName={dateClass.replace("lg:col-span-2 ", "")} compact value={job.date} valueFormat="iso" onChange={setJobField("date")} />
            <DatePicker label="Date of Sailing" containerClassName={dateClass.replace("lg:col-span-2 ", "")} compact value={job.sailDate} valueFormat="iso" onChange={setJobField("sailDate")} />

            <Field label="Vessel Name" required>
              {!showVesselInput ? (
                <select
                  value={job.vessel || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "others") {
                      setShowVesselInput(true);
                      setVesselOther(job.vessel || "");
                    } else {
                      setJobField("vessel")(val ? parseInt(val) : "");
                    }
                  }}
                  className={`${inputClass} !p-0 !px-2 cursor-pointer`}
                >
                  <option value="">Select vessel...</option>
                  {vessels.map((v) => <option key={v.id} value={v.id}>{v.code} - {v.name}</option>)}
                  <option value="others">--- Others (Enter manually) ---</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={vesselOther}
                  onChange={(e) => { setVesselOther(e.target.value); setJobField("vessel")(null); }}
                  onBlur={() => { if (!vesselOther.trim()) setShowVesselInput(false); }}
                  placeholder="Enter vessel name..."
                  autoFocus
                  className={inputClass}
                />
              )}
            </Field>

            <Field label="Line" required>
              {!showLineInput ? (
                <select
                  value={job.line || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "others") {
                      setShowLineInput(true);
                      setLineOther(job.line || "");
                    } else {
                      setJobField("line")(val ? parseInt(val) : "");
                    }
                  }}
                  className={`${inputClass} !p-0 !px-2 cursor-pointer`}
                >
                  <option value="">Select line...</option>
                  {lines.map((l) => <option key={l.id} value={l.id}>{l.code} - {l.name}</option>)}
                  <option value="others">--- Others (Enter manually) ---</option>
                </select>
              ) : (
                <input
                  type="text"
                  value={lineOther}
                  onChange={(e) => { setLineOther(e.target.value); setJobField("line")(null); }}
                  onBlur={() => { if (!lineOther.trim()) setShowLineInput(false); }}
                  placeholder="Enter line name..."
                  autoFocus
                  className={inputClass}
                />
              )}
            </Field>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4 xl:grid-cols-[1.3fr_1.3fr_1.1fr_1.1fr_0.8fr_0.8fr_0.8fr]">
            <Select label="Port of Loading" value={job.portLoad} options={ports} onChange={setJobField("portLoad")} placeholder="Select loading port..." required />
            <Select label="Port of Discharge" value={job.portDisch} options={ports} onChange={setJobField("portDisch")} placeholder="Select discharge port..." required />
            <BookingUser
              value={bookingUserId}
              users={users}
              login={job.bookingId ? (!job.user && job.createdBy) : (!loginUser && login)}
              onChange={setJobField("user")}
            />
            <Text label="Master B/L No." value={job.masterBl} onChange={setJobField("masterBl")} />
            <Text label="Voyage No." value={job.voyage} onChange={setJobField("voyage")} required />
            <Text label="Ref No." value={job.refNo} onChange={setJobField("refNo")} />
            <Text label="Via" value={job.via || ""} onChange={setJobField("via")} />
          </div>
        </section>
      </div>

      {/* Keep selected quotations visible when the form is collapsed. */}
      <section className={`${cardClass} flex min-w-0 flex-1 flex-col ${tab === "bl" ? "lg:min-h-[27rem]" : "lg:min-h-[20rem]"}`}>
        <div className="flex shrink-0 flex-col border-b border-slate-200 px-3 lg:flex-row lg:items-center lg:gap-3">
          <div role="tablist" className="flex shrink-0 gap-1">
            {tabs.map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`-mb-px flex h-10 items-center gap-2 border-b-2 px-2 text-xs font-semibold sm:px-4 transition-colors focus-visible:outline-2 focus-visible:outline-tide ${
                  tab === key ? "border-tide text-tide" : "border-transparent text-slate-500 hover:text-ink"
                }`}
              >
                <Icon size={15} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          {selectedNumbers.length > 0 && (
            <div
              role="group"
              aria-label="Selected quotations"
              title="Only quotations for this customer can be added."
              className="flex min-w-0 items-center gap-1.5 overflow-x-auto py-1 text-xs [scrollbar-width:thin] lg:border-l lg:border-slate-200 lg:pl-3"
            >
              {selectedNumbers.map((number) => (
                <button
                  key={number}
                  type="button"
                  disabled={loading}
                  onClick={() => removeQuotation(number)}
                  aria-label={`Remove quotation ${number} and its charges`}
                  className="flex shrink-0 items-center gap-1 rounded-md border border-red-100 bg-red-50 px-2 py-1 font-medium text-red-900 hover:border-red-200 hover:bg-red-100"
                >
                  {number} <X size={13} />
                </button>
              ))}
            </div>
          )}
          <div className="flex min-w-0 items-center gap-2 lg:ml-auto" aria-label="Booking attachments">
            <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-red-800 bg-tide px-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-red-800">
              <Upload size={14} aria-hidden="true" />
              Upload PDF or image
              <input
                type="file"
                accept="application/pdf,image/*"
                multiple
                disabled={loading}
                className="sr-only"
                onChange={(event) => {
                  const selected = Array.from(event.target.files || []);
                  setPendingAttachments((current) => [...current, ...selected]);
                  if (selected.length) setDirty(true);
                  event.target.value = "";
                }}
              />
            </label>
            {(attachments.length > 0 || pendingAttachments.length > 0) && (
              <div className="flex max-w-64 min-w-0 items-center gap-1 overflow-x-auto whitespace-nowrap text-xs [scrollbar-width:none]">
                {attachments.map((file) => (
                  <button key={file.id} type="button" onClick={() => setPreviewAttachment(file)} className="max-w-36 shrink-0 truncate rounded bg-slate-100 px-2 py-1 text-left text-tide underline" title={`View ${file.name}`}>
                    {file.name}
                  </button>
                ))}
                {pendingAttachments.map((file, index) => (
                  <span key={`${file.name}-${file.lastModified}-${index}`} className="flex max-w-40 shrink-0 items-center gap-1 rounded bg-amber-50 px-2 py-1 text-amber-900" title={`${file.name} — uploads when you save`}>
                    <span className="truncate">{file.name}</span>
                    <button type="button" disabled={loading} aria-label={`Remove ${file.name}`} className="shrink-0 rounded p-0.5 hover:bg-amber-100" onClick={() => setPendingAttachments((current) => current.filter((_, i) => i !== index))}><X size={13} /></button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col px-3 py-2">
          {tab === "bl" && (
            <div className="grid min-h-0 flex-1 grid-cols-2 gap-x-3 gap-y-2 lg:grid-cols-12 lg:grid-rows-[auto_minmax(11rem,1fr)_auto_auto_auto]">
              {/* Row 1: header fields */}
              <Text label="Type" span="lg:col-span-1" value={bl.type} onChange={setBlField("type")} />
              <Text label="BL No." span="lg:col-span-2" value={bl.blNo} onChange={setBlField("blNo")} />
              <Text label="Bill of Entry No." span="lg:col-span-2" value={bl.billOfEntry} onChange={setBlField("billOfEntry")} />
              <Text label="Shipper" span="lg:col-span-3" value={bl.shipper} onChange={setBlField("shipper")} />
              <Text label="Consignee" span="lg:col-span-2" value={bl.consignee} onChange={setBlField("consignee")} />
              <Text label="Notify" span="lg:col-span-2" value={bl.notify} onChange={setBlField("notify")} />

              {/* Row 2: two sections side by side, filling the free space. Each has its own scrollbar,
                  and both use the same row heights so row N lines up. */}
              <div className="col-span-2 grid min-h-0 grid-cols-1 gap-3 lg:col-span-12 lg:col-start-1 lg:row-start-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
                {/* Section 1: Marks and numbers */}
                <div className="flex min-h-48 min-w-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white lg:min-h-0">
                  <SectionHeading as="h3" icon={Container} className="shrink-0 border-b border-slate-200 px-4 py-2.5">Marks and numbers</SectionHeading>
                  <Table
                    className="min-h-0 min-w-0 flex-1"
                    containerClassName="min-h-0 flex-1 rounded-none border-0"
                    scrollContainerClassName="min-h-0 flex-1 overflow-auto"
                    tableClassName="w-full min-w-[26rem] table-fixed"
                    maxHeight={null}
                    searchable={false}
                    sortable={false}
                    paginated={false}
                    data={Array.from({ length: marksRowCount }, (_, rowIndex) => ({ id: rowIndex, rowIndex }))}
                    columns={[
                      {
                        key: 'containerNo',
                        label: 'Container ',
                        width: 'w-[30%]',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => {
                          const container = containerRows[row.rowIndex] || blankContainer();
                          return <input aria-label="Container " className={inputClass} value={container.containerNo} onChange={(e) => updateMarksRow(row.rowIndex, { containerNo: e.target.value.toUpperCase() })} />;
                        },
                      },
                      {
                        key: 'sealNo',
                        label: 'Seal ',
                        width: 'w-[24%]',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => {
                          const container = containerRows[row.rowIndex] || blankContainer();
                          return <input aria-label="Seal " className={inputClass} value={container.sealNo} onChange={(e) => updateMarksRow(row.rowIndex, { sealNo: e.target.value })} />;
                        },
                      },
                      {
                        key: 'size',
                        label: 'Size',
                        width: 'w-[24%]',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => {
                          const container = containerRows[row.rowIndex] || blankContainer();
                          return (
                            <select aria-label="Size" className={`${inputClass} !p-0 !px-2 cursor-pointer`} value={container.size || ""} onChange={(e) => updateMarksRow(row.rowIndex, { size: e.target.value ? parseInt(e.target.value) : "" })}>
                              <option value="">Select size...</option>
                              {cargoSizes.map((size) => <option key={size.id} value={size.id}>{size.name || size.code}</option>)}
                            </select>
                          );
                        },
                      },
                      { key: 'actions', label: 'Action', width: 'w-[22%]', className: '!px-1 text-center', render: (_, row) => marksActions(row.rowIndex) },
                    ]}
                  />
                </div>

                {/* Section 2: Description of goods, with the Total row pinned to the bottom */}
                <div className="flex min-h-48 min-w-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white lg:min-h-0">
                  <SectionHeading as="h3" icon={Package} className="shrink-0 border-b border-slate-200 px-4 py-2.5">Description of goods</SectionHeading>
                  <Table
                    className="min-h-0 min-w-0 flex-1"
                    containerClassName="min-h-0 flex-1 rounded-none border-0"
                    scrollContainerClassName="min-h-0 flex-1 overflow-auto"
                    tableClassName="w-full min-w-[38rem] table-fixed"
                    footerContainerClassName="shrink-0 border-t border-slate-200 bg-slate-50"
                    maxHeight={null}
                    searchable={false}
                    sortable={false}
                    paginated={false}
                    data={Array.from({ length: goodsRowCount }, (_, rowIndex) => ({ id: rowIndex, rowIndex }))}
                    columns={[
                      {
                        key: 'description',
                        label: 'Description',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => <input aria-label="Description of goods" className={inputClass} value={lineAt(bl.description, row.rowIndex)} onChange={(e) => updateGoodsRow(row.rowIndex, { description: e.target.value })} />,
                      },
                      {
                        key: 'packages',
                        label: 'No. (Pkg.)',
                        width: 'w-28',
                        className: 'text-right whitespace-nowrap',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => <input aria-label="No. (Pkg.)" className={`${inputClass} text-right tabular-nums`} inputMode="decimal" value={lineAt(bl.packages, row.rowIndex)} onChange={(e) => updateGoodsRow(row.rowIndex, { packages: e.target.value })} />,
                      },
                      {
                        key: 'units',
                        label: 'Units',
                        width: 'w-28',
                        className: 'whitespace-nowrap',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => (
                          <select
                            aria-label="Units"
                            className={`${inputClass} !p-0 !px-2 cursor-pointer`}
                            value={lineAt(bl.units, row.rowIndex)}
                            onChange={(e) => updateGoodsRow(row.rowIndex, { units: e.target.value })}
                          >
                            <option value="">Select unit...</option>
                            {units.map((unit) => (
                              <option key={unit.id} value={unit.code}>
                                {unit.code} - {unit.name}
                              </option>
                            ))}
                          </select>
                        ),
                      },
                      {
                        key: 'weight',
                        label: 'Wt. (KG)',
                        width: 'w-28',
                        className: 'text-right whitespace-nowrap',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => <input aria-label="Wt. (KG)" className={`${inputClass} text-right tabular-nums`} inputMode="decimal" value={lineAt(bl.weight, row.rowIndex)} onChange={(e) => updateGoodsRow(row.rowIndex, { weight: e.target.value })} />,
                      },
                      {
                        key: 'volume',
                        label: 'Vol. (CBM)',
                        width: 'w-28',
                        className: 'text-right whitespace-nowrap',
                        cellClassName: '!px-1 !py-1',
                        render: (_, row) => <input aria-label="Vol. (CBM)" className={`${inputClass} text-right tabular-nums`} inputMode="decimal" value={lineAt(bl.volume, row.rowIndex)} onChange={(e) => updateGoodsRow(row.rowIndex, { volume: e.target.value })} />,
                      },
                      { key: 'actions', label: 'Action', width: 'w-24', className: '!px-2 text-center', render: (_, row) => goodsActions(row.rowIndex) },
                    ]}
                    footerContent={
                      <>
                        <colgroup>
                          <col />
                          <col className="w-28" />
                          <col className="w-28" />
                          <col className="w-28" />
                          <col className="w-28" />
                          <col className="w-24" />
                        </colgroup>
                        <tfoot className="text-xs font-semibold text-ink">
                          <tr>
                            <td className="h-11 px-3">Total</td>
                            <td className="p-1"><input aria-label="Total No. (Pkg.)" readOnly className={`${inputClass} !bg-white text-right font-semibold tabular-nums`} value={totalPkg} /></td>
                            <td className="p-1"><input aria-label="Total units" readOnly className={`${inputClass} !bg-white font-semibold`} value="" /></td>
                            <td className="p-1"><input aria-label="Total Wt. (KG)" readOnly className={`${inputClass} !bg-white text-right font-semibold tabular-nums`} value={totalWt} /></td>
                            <td className="p-1"><input aria-label="Total Vol. (CBM)" readOnly className={`${inputClass} !bg-white text-right font-semibold tabular-nums`} value={totalVol} /></td>
                            <td className="p-1" />
                          </tr>
                        </tfoot>
                      </>
                    }
                  />
                </div>
              </div>

              {/* Freight Details box: spans the three rows on the left */}
              <Area
                label="Freight Details, Charges"
                span="col-span-2 lg:col-span-3 lg:col-start-1 lg:row-span-3 lg:row-start-3"
                minHeight="min-h-28"
                value={bl.freightDetails}
                onChange={setBlField("freightDetails")}
              />

              {/* Right of Freight Details */}
              <div className="col-span-2 grid grid-cols-2 content-start gap-x-3 gap-y-2 lg:col-span-9 lg:col-start-4 lg:row-span-3 lg:row-start-3 lg:grid-cols-9">
                <Text label="Country of Origin" span="lg:col-span-3" value={bl.countryOrigin} onChange={setBlField("countryOrigin")} />
                <Text label="Receipt Place" span="lg:col-span-2" value={bl.receiptPlace} onChange={setBlField("receiptPlace")} />
                <Text label="Delivery Place" span="lg:col-span-2" value={bl.deliveryPlace} onChange={setBlField("deliveryPlace")} />

                <Text label="Signed on behalf" span="lg:col-span-3" value={bl.signedOnBehalf} onChange={setBlField("signedOnBehalf")} />
                <div className="flex min-w-0 flex-col gap-1 lg:col-span-2">
                  <span className={labelClass}>Freight</span>
                  <div className="flex h-8 items-center gap-4 text-xs">
                    {["Prepaid", "Collect"].map((v) => (
                      <label key={v} className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="radio"
                          name="freight"
                          checked={bl.freight === v}
                          onChange={() => setBlField("freight")(v)}
                          className="accent-tide"
                        />
                        {v}
                      </label>
                    ))}
                  </div>
                </div>
                <Text label="Collect Charge" span="lg:col-span-2" right value={bl.collectCharge} onChange={setBlField("collectCharge")} />
                <Text label="Delivery Via" span="lg:col-span-2" value={bl.via} onChange={setBlField("via")} />
              </div>
            </div>
          )}

          {tab === "containers" && (
            <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[16rem_1fr]">
              <div className="flex flex-col gap-2 rounded-md border border-slate-200 bg-slate-50 p-3">
                <Text
                  label="Container"
                  value={selectedContainer?.containerNo || ""}
                  onChange={(v) => setContainerField("containerNo", v.toUpperCase())}
                />
                <Text
                  label="Seal"
                  value={selectedContainer?.sealNo || ""}
                  onChange={(v) => setContainerField("sealNo", v)}
                />
                <Select
                  label="Size"
                  value={selectedContainer?.size || ""}
                  options={cargoSizes.map((c) => ({ id: c.id, code: c.code, name: c.name }))}
                  onChange={(v) => setContainerField("size", v)}
                  placeholder="Select size..."
                />
                <div className="mt-1 flex gap-2 border-t border-slate-200 pt-3">
                  <Btn icon={Plus} onClick={addContainer}>Add</Btn>
                  <Btn icon={Trash2} tone="danger" onClick={removeContainer} disabled={!selectedContainer}>Remove</Btn>
                </div>
              </div>

              <div className="flex-1 overflow-hidden rounded-md border border-slate-200 bg-white">
                <div className="overflow-x-auto overflow-y-auto flex-1" style={{ maxHeight: '100%' }}>
                  <table className="w-full table-fixed text-left text-sm border-collapse bg-white">
                    <thead className="sticky top-0 z-10">
                      <tr className="border-b border-slate-200 bg-slate-100">
                        <th className="px-4 py-2.5 w-16 font-semibold text-slate-700 text-xs tracking-wide text-center">Sl no</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-700 text-xs tracking-wide font-medium">Container</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-700 text-xs tracking-wide">Size</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-700 text-xs tracking-wide">Seal No</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {containerRows.map((row, idx) => (
                        <tr
                          key={idx}
                          onClick={() => setCSel(idx)}
                          className="border-b border-slate-100 transition-colors hover:bg-red-50/60 last:border-b-0 cursor-pointer"
                        >
                          <td className="px-4 py-2.5 text-slate-700 text-center">{idx + 1}</td>
                          <td className="px-4 py-2.5 text-slate-700 font-medium">{row.containerNo}</td>
                          <td className="px-4 py-2.5 text-slate-700">{cargoSizes.find((s) => s.id === row.size)?.name || ''}</td>
                          <td className="px-4 py-2.5 text-slate-700">{row.sealNo}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "charges" && (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <Table
                className="min-h-48 flex-1"
                containerClassName="min-h-0 flex-1 overflow-hidden rounded-none border-0 bg-transparent"
                scrollContainerClassName="min-h-0 flex-1 overflow-auto"
                tableClassName="w-full table-fixed"
                data={chargeRows.map((row, index) => ({ ...row, rowIndex: index }))}
                columns={[
                  { key: 'rowIndex', label: 'Sl no', width: 'w-16', className: 'text-center', render: (_, row) => row.rowIndex + 1 },
                  { key: 'charge', label: 'Charge', cellClassName: '!px-1 !py-1', render: (value, row) => (
                    <SearchableDropdown
                      value={value || ""}
                      onChange={(nextValue) => setChargeField(row.rowIndex, 'charge', nextValue || "")}
                      options={billingItems.map(item => ({ id: item.code, name: `${item.code} - ${item.name}` }))}
                      placeholder="Select charge"
                      labelKey="name"
                      valueKey="id"
                      className="text-xs"
                    />
                  ) },
                  { key: 'narration', label: 'Narration', cellClassName: '!px-1 !py-1', render: (value, row) => <input aria-label="Narration" className={inputClass} value={value} onFocus={() => setChSel(row.rowIndex)} onChange={(e) => setChargeField(row.rowIndex, 'narration', e.target.value)} /> },
                  { key: 'quotation_number', label: 'Quotation #', width: 'w-28', cellClassName: '!px-1 !py-1', render: (value) => <span className="text-xs font-medium text-slate-700">{value || '-'}</span> },
                  { key: 'qty', label: 'Qty', width: 'w-28', className: 'text-right', cellClassName: '!px-1 !py-1', render: (value, row) => <input aria-label="Qty" className={`${inputClass} text-right tabular-nums`} inputMode="decimal" value={value} onFocus={() => setChSel(row.rowIndex)} onChange={(e) => setChargeField(row.rowIndex, 'qty', e.target.value)} /> },
                  { key: 'rate', label: 'Rate', width: 'w-32', className: 'text-right', cellClassName: '!px-1 !py-1', render: (value, row) => <input aria-label="Rate" className={`${inputClass} text-right tabular-nums`} inputMode="decimal" value={value} onFocus={() => setChSel(row.rowIndex)} onChange={(e) => setChargeField(row.rowIndex, 'rate', e.target.value)} /> },
                  { key: 'total', label: 'Total', width: 'w-36', className: 'text-right', render: (_, row) => <span className="font-medium tabular-nums">{formatMoney(rowTotal(row))}</span> },
                  { key: 'actions', label: 'Action', width: 'w-24', className: '!px-2 text-center', render: (_, row) => (
                    <div className="flex items-center justify-center gap-1">
                      <Button type="button" variant="danger" size="sm" icon={Trash2} title="Remove row" aria-label="Remove row" onClick={(e) => { e.stopPropagation(); deleteChargeAt(row.rowIndex); }} />
                      <button type="button" title="Add row below" aria-label="Add row below" onClick={(e) => { e.stopPropagation(); addChargeAt(row.rowIndex); }} className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-200"><Plus className="h-4 w-4" /></button>
                    </div>
                  ) },
                ]}
                searchable={false}
                sortable={false}
                paginated={false}
                maxHeight={null}
                onRowClick={(row) => setChSel(row.rowIndex)}
              />

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
                <span className="font-medium text-slate-600">
                  BL No <span className="ml-1 font-semibold text-ink">{bl.blNo}</span>
                </span>
                <div className="ml-auto flex items-center gap-3">
                  <span className="font-medium text-slate-600">Total</span>
                  <span className="min-w-32 text-right text-base font-semibold tabular-nums text-ink">
                    {formatMoney(chargesTotal)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= BOTTOM ACTION BAR ================= */}
      <div className="ui-action-bar">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {editing && (
            <Btn
              icon={ChevronLeft}
              title="Previous booking"
              label="Previous booking"
              onClick={() => goTo(bookingIdx - 1)}
              disabled={loading || bookingIdx <= 0}
            />
          )}
          <Btn icon={Pencil} onClick={() => editJob()} disabled={loading}>Edit</Btn>
          {editing && (
            <Btn
              icon={ChevronRight}
              title="Next booking"
              label="Next booking"
              onClick={() => goTo(bookingIdx + 1)}
              disabled={loading || bookingIdx >= bookings.length - 1}
            />
          )}
          
          {editing && (
            <Btn icon={Trash2} tone="danger" onClick={deleteJob} disabled={loading}>Remove</Btn>
          )}
          <Btn icon={RefreshCw} onClick={refreshPage} disabled={loading}>Refresh</Btn>
          <Btn
            icon={loading ? Loader : Save}
            tone="primary"
            onClick={saveJob}
            disabled={!dirty || loading}
          >
            {loading ? "Saving..." : job.bookingId ? "Update" : "Save"}
          </Btn>
        </div>
      </div>

      {previewAttachment && (
        <AttachmentPreview file={previewAttachment} onClose={() => setPreviewAttachment(null)} />
      )}

    </div>
  );
}
