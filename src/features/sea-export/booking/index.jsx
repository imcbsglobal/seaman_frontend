import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import BlPreview from "./BlPreview";
import {
  Ban,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  Printer,
  Save,
  Search,
  Trash2,
  Undo2,
  X,
} from "lucide-react";

/* ---------- data ---------- */

const emptyJob = {
  jobNo: "", date: "", sailDate: "", vessel: "", voyage: "", masterBl: "", refNo: "",
  line: "", agent: "", portLoad: "", portDisch: "", salesPerson: "", cargoType: "FCL",
};

const emptyBl = {
  serial: "A", type: "R", blNo: "", billOfEntry: "", shipper: "", consignee: "", notify: "",
  movement: "", terms: "", bookingParty: "",
  marks: "", description: "", packages: "", units: "", weight: "", volume: "", salesPerson: "",
  freightDetails: "",
  portLoad: "", portDisch: "", totalPkg: "", blIssuedAt: "", grossWt: "", totalCbm: "",
  countryOrigin: "", portDelivery: "", receiptPlace: "", deliveryPlace: "", signedOnBehalf: "",
  freight: "Collect", collectCharge: "", destAgent: "",
};

// Sample data copied from the desktop screen. Replace with the API response later.
const demoJob = {
  ...emptyJob,
  jobNo: "SX-18-0001", date: "2018-01-14", sailDate: "2020-02-18",
  vessel: "MAERSK PANGANI", voyage: "008W", masterBl: "591443685",
  line: "MAERSK", portLoad: "JEBEL ALI", portDisch: "PORT SUDAN", salesPerson: "SM",
};
const demoBl = {
  ...emptyBl,
  blNo: "DXB801008700", shipper: "AL MARSA TRANSPORT",
  consignee: "AL ZWAAHI MULTI ACTIVITIES", notify: "AL ZWAAHI MULTI ACTIVITIES",
  description: "1X40HC", packages: "550", units: "CRTN", weight: "26600",
  portLoad: "JEBEL ALI", totalPkg: "550", grossWt: "26600", totalCbm: "0",
};

const documents = [
  ["bol", "Bill of Lading"], ["manifest", "Manifest"], ["invoice", "Invoice"],
  ["riderContainers", "Rider Sheet Containers"], ["jobSummary", "Job Summary Sheet"], ["rider", "Rider Sheet"],
  ["freightManifest", "Freight Manifest"], ["nonPrinted", "Non Printed BL's"], ["loadingConf", "Loading Confirmation"],
  ["charges", "Statement of Charges"], ["purchases", "Purchases"], ["coverPage", "Job Sheet - Cover Page"],
];

const tabs = [
  ["bl", "BL"], ["containers", "Containers"], ["charges", "Charges"], ["process", "Process"],
];

/* ---------- small building blocks ---------- */

const inputClass =
  "h-8 w-full rounded border border-slate-300 bg-white px-2 text-sm text-slate-900 outline-none focus:border-tide focus:ring-2 focus:ring-tide/25 read-only:bg-slate-50";

function Field({ label, span = "", children }) {
  return (
    <label className={`flex min-w-0 flex-col gap-0.5 ${span}`}>
      <span className="truncate text-[11px] font-medium text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function Text({ label, span, value, onChange, list, type = "text", right, readOnly }) {
  return (
    <Field label={label} span={span}>
      <input
        type={type}
        value={value}
        list={list}
        readOnly={readOnly}
        onChange={(e) => onChange?.(e.target.value)}
        className={`${inputClass} ${right ? "text-right" : ""} ${readOnly ? "font-semibold" : ""}`}
      />
    </Field>
  );
}

function Area({ label, span, value, onChange }) {
  return (
    <Field label={label} span={span}>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-12 w-full flex-1 resize-none rounded border border-slate-300 bg-white p-2 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25"
      />
    </Field>
  );
}

function Btn({ icon: Icon, children, onClick, disabled, tone = "default", title, label }) {
  const tones = {
    default: "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
    primary: "border-tide bg-tide text-white hover:bg-tide-dark",
    danger: "border-slate-300 bg-white text-red-700 hover:bg-red-50",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={label}
      className={`inline-flex h-8 items-center gap-1.5 rounded border px-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-tide ${tones[tone]}`}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

/* ---------- page ---------- */

export default function SeaExportPage() {
  const navigate = useNavigate();
  const saved = useRef({ job: demoJob, bls: [demoBl] });

  const [job, setJob] = useState(demoJob);
  const [bls, setBls] = useState([demoBl]);
  const [idx, setIdx] = useState(0);
  const [tab, setTab] = useState("bl");
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const [doc, setDoc] = useState("bol");
  const [rider, setRider] = useState(false);
  const [original, setOriginal] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);

  const bl = bls[idx];
  const setJobField = (key) => (value) => {
    setJob((j) => ({ ...j, [key]: value }));
    setDirty(true);
  };
  const setBlField = (key) => (value) => {
    setBls((list) => list.map((b, i) => (i === idx ? { ...b, [key]: value } : b)));
    setDirty(true);
  };

  /* job actions */
  function newJob() {
    if (dirty && !window.confirm("Discard the changes on this screen?")) return;
    setJob(emptyJob);
    setBls([emptyBl]);
    setIdx(0);
    setDirty(true);
    setNotice("");
  }
  function saveJob() {
    // TODO: send { job, bls } to the backend here.
    saved.current = { job, bls };
    setDirty(false);
    setNotice("Saved on this screen only. Connect the API to store it.");
  }
  function undo() {
    setJob(saved.current.job);
    setBls(saved.current.bls);
    setIdx(0);
    setDirty(false);
    setNotice("");
  }
  function deleteJob() {
    if (!window.confirm(`Delete job ${job.jobNo || "(new)"}?`)) return;
    saved.current = { job: emptyJob, bls: [emptyBl] };
    setJob(emptyJob);
    setBls([emptyBl]);
    setIdx(0);
    setDirty(false);
  }

  /* BL actions */
  function addBl() {
    setBls((list) => [...list, { ...emptyBl, serial: String.fromCharCode(65 + (list.length % 26)) }]);
    setIdx(bls.length);
    setDirty(true);
  }
  function deleteBl() {
    if (!window.confirm(`Delete BL ${bl.blNo || "#" + (idx + 1)}?`)) return;
    setBls((list) => (list.length === 1 ? [emptyBl] : list.filter((_, i) => i !== idx)));
    setIdx((i) => Math.max(0, i - (bls.length > 1 ? 1 : 0)));
    setDirty(true);
  }

  function preview() {
    if (doc === "bol") {
      setPreviewOpen(true);
      return;
    }
    const label = documents.find(([key]) => key === doc)[1];
    setNotice(`${label} hasn't been built yet.`);
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto lg:overflow-hidden">
      <datalist id="movements">
        {["CY/CY", "CFS/CFS", "CY/CFS", "CFS/CY", "Door/Door"].map((v) => <option key={v} value={v} />)}
      </datalist>
      <datalist id="terms">
        {["EXW", "FCA", "FOB", "CFR", "CIF", "CPT", "CIP", "DAP", "DPU", "DDP"].map((v) => <option key={v} value={v} />)}
      </datalist>
      <datalist id="salesPersons">
        <option value="SM" />
      </datalist>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-slate-200 bg-white p-2">
        <h1 className="text-base font-semibold text-ink">Sea Export</h1>

        <div className="flex gap-1">
          <Btn icon={ChevronsLeft} disabled title="Needs the job list API" label="First job" />
          <Btn icon={ChevronLeft} disabled title="Needs the job list API" label="Previous job" />
          <Btn icon={ChevronRight} disabled title="Needs the job list API" label="Next job" />
          <Btn icon={ChevronsRight} disabled title="Needs the job list API" label="Last job" />
        </div>

        <div className="flex items-center gap-3 text-sm">
          {["FCL", "LCL"].map((v) => (
            <label key={v} className="flex items-center gap-1.5">
              <input
                type="radio"
                name="cargoType"
                checked={job.cargoType === v}
                onChange={() => setJobField("cargoType")(v)}
                className="accent-tide"
              />
              {v}
            </label>
          ))}
        </div>

        <div className="ml-auto flex flex-wrap gap-1.5">
          <Btn icon={Ban} disabled title="Needs the API">Terminate</Btn>
          <Btn icon={Search} disabled title="Needs the job list API">Search</Btn>
          <Btn icon={Plus} onClick={newJob}>New</Btn>
          <Btn icon={Save} tone="primary" onClick={saveJob} disabled={!dirty}>Save</Btn>
          <Btn icon={Undo2} onClick={undo} disabled={!dirty}>Undo</Btn>
          <Btn icon={Trash2} tone="danger" onClick={deleteJob}>Delete</Btn>
          <Btn icon={X} onClick={() => navigate("/")}>Close</Btn>
        </div>
      </div>

      {/* Job header */}
      <section className="grid grid-cols-2 gap-x-2 gap-y-1.5 rounded-md border border-slate-200 bg-white p-2 lg:grid-cols-12">
        <Text label="Job #" span="lg:col-span-2" value={job.jobNo} readOnly />
        <Text label="Date" span="lg:col-span-2" type="date" value={job.date} onChange={setJobField("date")} />
        <Text label="Date of Sailing" span="lg:col-span-2" type="date" value={job.sailDate} onChange={setJobField("sailDate")} />
        <Text label="Vessel Name" span="lg:col-span-2" value={job.vessel} onChange={setJobField("vessel")} />
        <Text label="Voyage No." span="lg:col-span-1" value={job.voyage} onChange={setJobField("voyage")} />
        <Text label="Master B/L No." span="lg:col-span-2" value={job.masterBl} onChange={setJobField("masterBl")} />
        <Text label="Ref No." span="lg:col-span-1" value={job.refNo} onChange={setJobField("refNo")} />

        <Text label="Line" span="lg:col-span-2" value={job.line} onChange={setJobField("line")} />
        <Text label="Agent (Discharge Port)" span="lg:col-span-3" value={job.agent} onChange={setJobField("agent")} />
        <Text label="Port of Loading" span="lg:col-span-2" value={job.portLoad} onChange={setJobField("portLoad")} />
        <Text label="Port of Discharge" span="lg:col-span-2" value={job.portDisch} onChange={setJobField("portDisch")} />
        <Text label="Sales Person" span="lg:col-span-3" list="salesPersons" value={job.salesPerson} onChange={setJobField("salesPerson")} />
      </section>

      {/* Tabs + BL navigator */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="flex gap-1">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`h-8 rounded-md px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-tide ${
                tab === key ? "bg-ink text-white" : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <span className="mr-1 text-sm font-semibold text-ink">
            BL {idx + 1} of {bls.length}
          </span>
          <Btn icon={ChevronsLeft} onClick={() => setIdx(0)} disabled={idx === 0} label="First BL" />
          <Btn icon={ChevronLeft} onClick={() => setIdx((i) => i - 1)} disabled={idx === 0} label="Previous BL" />
          <Btn icon={ChevronRight} onClick={() => setIdx((i) => i + 1)} disabled={idx === bls.length - 1} label="Next BL" />
          <Btn icon={ChevronsRight} onClick={() => setIdx(bls.length - 1)} disabled={idx === bls.length - 1} label="Last BL" />
          <Btn icon={Plus} onClick={addBl}>Add</Btn>
          <Btn icon={Trash2} tone="danger" onClick={deleteBl}>Delete</Btn>
        </div>
      </div>

      {/* Tab content */}
      <section className="flex min-h-0 flex-1 flex-col rounded-md border border-slate-200 bg-white p-2">
        {tab === "bl" && (
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-x-2 gap-y-1.5 lg:grid-cols-12 lg:grid-rows-[auto_auto_minmax(4rem,1fr)_auto]">
            <Text label="Sl." span="lg:col-span-1" value={bl.serial} onChange={setBlField("serial")} />
            <Text label="Type" span="lg:col-span-1" value={bl.type} onChange={setBlField("type")} />
            <Text label="BL No." span="lg:col-span-2" value={bl.blNo} onChange={setBlField("blNo")} />
            <Text label="Bill of Entry No." span="lg:col-span-2" value={bl.billOfEntry} onChange={setBlField("billOfEntry")} />
            <Text label="Shipper" span="lg:col-span-2" value={bl.shipper} onChange={setBlField("shipper")} />
            <Text label="Consignee" span="lg:col-span-2" value={bl.consignee} onChange={setBlField("consignee")} />
            <Text label="Notify" span="lg:col-span-2" value={bl.notify} onChange={setBlField("notify")} />

            <Text label="Movement" span="lg:col-span-3" list="movements" value={bl.movement} onChange={setBlField("movement")} />
            <Text label="Terms of Shipment" span="lg:col-span-3" list="terms" value={bl.terms} onChange={setBlField("terms")} />
            <Text label="Booking Party" span="col-span-2 lg:col-span-6" value={bl.bookingParty} onChange={setBlField("bookingParty")} />

            <Area label="Marks and numbers" span="col-span-2 lg:col-span-3" value={bl.marks} onChange={setBlField("marks")} />
            <Area label="Description of goods" span="col-span-2 lg:col-span-5" value={bl.description} onChange={setBlField("description")} />
            <div className="col-span-2 grid grid-cols-2 content-start gap-x-2 gap-y-1.5 lg:col-span-4">
              <Text label="No. (Pkg.)" right value={bl.packages} onChange={setBlField("packages")} />
              <Text label="Units" value={bl.units} onChange={setBlField("units")} />
              <Text label="Wt. (KG)" right value={bl.weight} onChange={setBlField("weight")} />
              <Text label="Vol. (CBM)" right value={bl.volume} onChange={setBlField("volume")} />
              <Text label="Sales Person" span="col-span-2" list="salesPersons" value={bl.salesPerson} onChange={setBlField("salesPerson")} />
            </div>

            <Area label="Freight Details, Charges" span="col-span-2 lg:col-span-3" value={bl.freightDetails} onChange={setBlField("freightDetails")} />
            <div className="col-span-2 grid grid-cols-2 content-start gap-x-2 gap-y-1.5 lg:col-span-9 lg:grid-cols-6">
              <Text label="Port of Loading" value={bl.portLoad} onChange={setBlField("portLoad")} />
              <Text label="Port of Discharge" value={bl.portDisch} onChange={setBlField("portDisch")} />
              <Text label="Total Pkg." right value={bl.totalPkg} onChange={setBlField("totalPkg")} />
              <Text label="BL Issued at" value={bl.blIssuedAt} onChange={setBlField("blIssuedAt")} />
              <Text label="Gr. Wt. (KG)" right value={bl.grossWt} onChange={setBlField("grossWt")} />
              <Text label="Total (CBM)" right value={bl.totalCbm} onChange={setBlField("totalCbm")} />

              <Text label="Country of Origin" value={bl.countryOrigin} onChange={setBlField("countryOrigin")} />
              <Text label="Port of Delivery" value={bl.portDelivery} onChange={setBlField("portDelivery")} />
              <Text label="Receipt Place" value={bl.receiptPlace} onChange={setBlField("receiptPlace")} />
              <Text label="Delivery Place" value={bl.deliveryPlace} onChange={setBlField("deliveryPlace")} />
              <Text label="Signed on behalf" span="col-span-2" value={bl.signedOnBehalf} onChange={setBlField("signedOnBehalf")} />

              <div className="flex min-w-0 flex-col gap-0.5 lg:col-span-2">
                <span className="text-[11px] font-medium text-slate-500">Freight</span>
                <div className="flex h-8 items-center gap-4 text-sm">
                  {["Prepaid", "Collect"].map((v) => (
                    <label key={v} className="flex items-center gap-1.5">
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
              <Text label="Delivery Destination Agent" span="col-span-2" value={bl.destAgent} onChange={setBlField("destAgent")} />
            </div>
          </div>
        )}

        {(tab === "containers" || tab === "charges") && (
          <p className="p-2 text-sm text-slate-500">
            The {tab === "containers" ? "Containers" : "Charges"} tab hasn't been built yet.
          </p>
        )}

        {tab === "process" && (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="min-h-0 flex-1 overflow-auto rounded border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                  <tr>
                    {["Sl.", "BL No.", "Booking Party", "Consignee", "Shipper"].map((h) => (
                      <th key={h} className="px-3 py-2 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bls.map((b, i) => (
                    <tr
                      key={i}
                      onClick={() => setIdx(i)}
                      className={`cursor-pointer border-t border-slate-100 ${i === idx ? "bg-tide/10" : "hover:bg-slate-50"}`}
                    >
                      <td className="px-3 py-2">{b.serial}</td>
                      <td className="px-3 py-2">{b.blNo}</td>
                      <td className="px-3 py-2">{b.bookingParty}</td>
                      <td className="px-3 py-2">{b.consignee}</td>
                      <td className="px-3 py-2">{b.shipper}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1fr_16rem]">
              <fieldset className="rounded border border-slate-200 px-3 pb-3 pt-1">
                <legend className="px-1 text-xs font-medium text-slate-500">Document to print</legend>
                <div className="grid grid-flow-col grid-rows-6 gap-x-6 gap-y-1.5 text-sm">
                  {documents.map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="document"
                        checked={doc === key}
                        onChange={() => setDoc(key)}
                        className="accent-tide"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col justify-between gap-3 text-sm">
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={rider} onChange={(e) => setRider(e.target.checked)} className="accent-tide" />
                    Rider description
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={original} onChange={(e) => setOriginal(e.target.checked)} className="accent-tide" />
                    Print original / express BL
                  </label>
                </div>
                <Btn icon={Printer} tone="primary" onClick={preview}>Print / Preview</Btn>
              </div>
            </div>
          </div>
        )}
      </section>

      {previewOpen && (
        <BlPreview job={job} bls={bls} startIndex={idx} original={original} onClose={() => setPreviewOpen(false)} />
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center gap-2">
        {["Job Enq", "Input Dates", "Instructions"].map((label) => (
          <Btn key={label} onClick={() => setNotice(`${label} hasn't been built yet.`)}>
            {label}
          </Btn>
        ))}
        {notice && <p role="status" className="ml-auto text-sm text-slate-600">{notice}</p>}
      </div>
    </div>
  );
}