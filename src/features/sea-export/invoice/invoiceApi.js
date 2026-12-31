import { apiFetch } from "../../../shared/api";

const BASE_URL = "/transactions/invoices";

/* ---------- invoices ---------- */

export async function fetchInvoices() {
  return apiFetch(`${BASE_URL}/`);
}

export async function fetchInvoice(id) {
  return apiFetch(`${BASE_URL}/${id}/`);
}

export async function fetchInvoicesByBooking(bookingId) {
  return apiFetch(`${BASE_URL}/?booking=${bookingId}`);
}

export async function printInvoice(id) {
  return apiFetch(`${BASE_URL}/${id}/print/`);
}

export async function previewInvoice(data) {
  return apiFetch(`${BASE_URL}/print-preview/`, { method: "POST", body: JSON.stringify(data) });
}

export async function createInvoice(data) {
  return apiFetch(`${BASE_URL}/`, { method: "POST", body: JSON.stringify(data) });
}

export async function updateInvoice(id, data) {
  return apiFetch(`${BASE_URL}/${id}/`, { method: "PUT", body: JSON.stringify(data) });
}

export async function deleteInvoice(id) {
  return apiFetch(`${BASE_URL}/${id}/`, { method: "DELETE" });
}

export async function fetchBookingsForInvoicing() {
  return apiFetch("/transactions/bookings/?status=pending");
}

export async function fetchBookingDetail(id) {
  return apiFetch(`/transactions/bookings/${id}/`);
}

export async function getNextInvoiceNumber() {
  return apiFetch("/transactions/invoices/next-number/");
}

