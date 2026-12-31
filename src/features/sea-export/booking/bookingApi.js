import { apiFetch } from "../../../shared/api";

const BASE_URL = "/transactions/bookings";

/* ---------- empty form models ---------- */

export const makeEmptyJob = () => ({
  jobNo: "",
  date: new Date().toISOString().split("T")[0],
  sailDate: "",
  vessel: "",
  vesselOther: "",
  voyage: "",
  masterBl: "",
  refNo: "",
  line: "",
  lineOther: "",
  via: "",
  portLoad: "",
  portDisch: "",
  customer: "",
  user: "",
  status: "pending",
  bookingId: null,
});

export const emptyBl = {
  type: "", blNo: "", billOfEntry: "", shipper: "", consignee: "", notify: "",
  marks: "", description: "", packages: "", units: "", weight: "", volume: "",
  freightDetails: "",
  portLoad: "", portDisch: "", totalPkg: "", blIssuedAt: "", grossWt: "", totalCbm: "",
  countryOrigin: "", portDelivery: "", receiptPlace: "", deliveryPlace: "", signedOnBehalf: "",
  freight: "Collect", collectCharge: "", via: "",
  containers: [],
  charges: [],
};

/* ---------- bookings ---------- */

export async function fetchBookings() {
  return apiFetch(`${BASE_URL}/`);
}

export async function fetchBooking(id) {
  return apiFetch(`${BASE_URL}/${id}/`);
}

export async function fetchNextJobNumber() {
  return apiFetch(`${BASE_URL}/next_job_number/`);
}

export async function createBooking(data) {
  return apiFetch(`${BASE_URL}/`, { method: "POST", body: JSON.stringify(data) });
}

export async function updateBooking(id, data) {
  return apiFetch(`${BASE_URL}/${id}/`, { method: "PUT", body: JSON.stringify(data) });
}

export async function uploadBookingAttachments(id, files) {
  const body = new FormData();
  files.forEach((file) => body.append("files", file));
  return apiFetch(`${BASE_URL}/${id}/attachments/`, { method: "POST", body });
}

export async function deleteBooking(id) {
  return apiFetch(`${BASE_URL}/${id}/`, { method: "DELETE" });
}

// Sum the first number on each line of a multi-line box ("20", "10 CTNS", "1,250.5" ...)
export function sumLines(text, decimals = 3) {
  let total = 0;
  let found = false;
  String(text || "").split(/\r?\n/).forEach((line) => {
    const m = line.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
    if (m) {
      total += parseFloat(m[0]);
      found = true;
    }
  });
  return found ? String(Number(total.toFixed(decimals))) : "";
}

/* ---------- mapping ---------- */

const s = (v) => (v === null || v === undefined ? "" : String(v));
const idOrEmpty = (v) => (v === null || v === undefined ? "" : v);
const idOrNull = (v) => (v === "" || v === undefined ? null : v);
const numOr = (v, d) => (v === "" || v === null || v === undefined ? d : v);

export function mapApiToForm(api) {
  const job = {
    jobNo: s(api.job_number),
    date: api.date || "",
    sailDate: api.date_of_sailing || "",
    vessel: idOrEmpty(api.vessel),
    vesselOther: s(api.vessel_name || ""),
    voyage: s(api.voyage_number),
    masterBl: s(api.master_bl_number),
    refNo: s(api.ref_no),
    line: idOrEmpty(api.line),
    lineOther: s(api.line_name || ""),
    via: s(api.via || ""),
    portLoad: idOrEmpty(api.port_of_loading),
    portDisch: idOrEmpty(api.port_of_discharge),
    customer: idOrEmpty(api.customer_id),
    user: idOrEmpty(api.user_master_id),
    createdBy: s(api.created_by),
    status: s(api.status || "pending"),
    bookingId: api.id ?? null,
  };

  const bls = (api.bls || []).map((b) => ({
    type: s(b.bl_type),
    blNo: s(b.bl_number),
    billOfEntry: s(b.bill_of_entry_number),
    shipper: s(b.shipper),
    consignee: s(b.consignee),
    notify: s(b.notify),
    marks: s(b.marks_and_numbers),
    description: s(b.description),
    packages: s(b.packages),
    units: s(b.units),
    weight: s(b.weight),
    volume: s(b.volume),
    freightDetails: s(b.freight_details),
    portLoad: idOrEmpty(b.port_of_loading),
    portDisch: idOrEmpty(b.port_of_discharge),
    totalPkg: s(b.total_packages),
    blIssuedAt: s(b.bl_issued_at),
    grossWt: s(b.gross_weight),
    totalCbm: s(b.total_cbm),
    countryOrigin: s(b.country_of_origin),
    portDelivery: idOrEmpty(b.port_of_delivery),
    receiptPlace: s(b.receipt_place),
    deliveryPlace: s(b.delivery_place),
    signedOnBehalf: s(b.signed_on_behalf),
    freight: b.freight || "Collect",
    collectCharge: s(b.collect_charge),
    via: s(b.via),
    containers: (b.containers || []).map((c) => ({
      containerNo: s(c.container_number),
      sealNo: s(c.seal_number),
      size: idOrEmpty(c.size),
    })),
    charges: (b.charges || []).map((c) => ({
      charge: s(c.charge),
      narration: s(c.narration),
      qty: s(c.qty),
      rate: s(c.rate),
      quotation_number: s(c.quotation_number),
    })),
  }));

  return { job, bls: bls.length ? bls : [emptyBl] };
}

export function mapFormToApi(job, bls, vesselOther = "", lineOther = "") {
  return {
    job_number: job.jobNo || "",
    ref_no: job.refNo || "",
    date: job.date || new Date().toISOString().split("T")[0],
    date_of_sailing: job.sailDate || null,
    vessel: idOrNull(job.vessel),
    vessel_name: vesselOther || "",
    voyage_number: job.voyage || "",
    master_bl_number: job.masterBl || "",
    line: idOrNull(job.line),
    line_name: lineOther || "",
    via: job.via || "",
    port_of_loading: idOrNull(job.portLoad),
    port_of_discharge: idOrNull(job.portDisch),
    customer_id: idOrNull(job.customer),
    user_master_id: idOrNull(job.user),
    bls: bls.map((b) => ({
      bl_type: b.type,
      bl_number: b.blNo,
      bill_of_entry_number: b.billOfEntry,
      shipper: b.shipper,
      consignee: b.consignee,
      notify: b.notify,
      marks_and_numbers: b.marks,
      description: b.description,
      packages: b.packages,
      units: b.units,
      weight: b.weight,
      volume: b.volume,
      freight_details: b.freightDetails,
      port_of_loading: idOrNull(b.portLoad),
      port_of_discharge: idOrNull(b.portDisch),
      total_packages: sumLines(b.packages, 0),
      bl_issued_at: b.blIssuedAt,
      gross_weight: sumLines(b.weight, 3),
      total_cbm: sumLines(b.volume, 3),
      country_of_origin: b.countryOrigin,
      port_of_delivery: idOrNull(b.portDelivery),
      receipt_place: b.receiptPlace,
      delivery_place: b.deliveryPlace,
      signed_on_behalf: b.signedOnBehalf,
      freight: b.freight || "Collect",
      collect_charge: b.collectCharge === "" ? null : b.collectCharge,
      via: b.via,
      containers: (b.containers || [])
        .filter((c) => c.containerNo || c.sealNo || c.size)
        .map((c) => ({
          container_number: c.containerNo,
          seal_number: c.sealNo,
          size: idOrNull(c.size),
        })),
      charges: (b.charges || [])
        .filter((c) => c.charge || c.narration || c.rate)
        .map((c) => ({
          charge: c.charge,
          narration: c.narration,
          qty: numOr(c.qty, 0),
          rate: numOr(c.rate, 0),
          quotation_number: c.quotation_number || "",
        })),
    })),
  };
}

/* ---------- master data ---------- */

const list = (data) => (Array.isArray(data) ? data : data?.results || []);

export const fetchLines = async () => list(await apiFetch("/masters/lines/"));
export const fetchPorts = async () => list(await apiFetch("/masters/ports/"));
export const fetchCargoSizes = async () => list(await apiFetch("/masters/cargo-sizes/"));
export const fetchVessels = async () => list(await apiFetch("/masters/vessels/"));
export const fetchUsers = async () => list(await apiFetch("/masters/users/"));
export const fetchUnits = async () => list(await apiFetch("/masters/units/"));
export const fetchBillingItems = async () => list(await apiFetch("/masters/billing-items/"));
export const fetchCustomers = async () => list(await apiFetch("/masters/customers/"));

/* ---------- quotations ---------- */
export async function fetchQuotations() {
  return list(await apiFetch("/transactions/quotations/?status=PENDING"));
}

export async function fetchQuotationDetail(id) {
  return apiFetch(`/transactions/quotations/${id}/`);
}
