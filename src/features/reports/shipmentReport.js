import { apiFetch } from '../../shared/api';

export async function fetchReportPages(url) {
  const list = [];
  let query = '?page_size=100';
  do {
    const page = await apiFetch(`${url}${query}`);
    list.push(...(page.results || page));
    query = page.next ? new URL(page.next, window.location.href).search : '';
  } while (query);
  return list;
}

export const emptyFilters = {
  search: '', portLoad: '', portDisch: '', lineName: '', vesselName: '',
  customerName: '', dateFrom: '', dateTo: '',
};

export const selectors = [
  { key: 'portLoad', label: 'Port of Loading', all: 'All ports' },
  { key: 'portDisch', label: 'Port of Discharge', all: 'All ports' },
  { key: 'lineName', label: 'Line', all: 'All lines' },
  { key: 'vesselName', label: 'Vessel', all: 'All vessels' },
  { key: 'customerName', label: 'Customer', all: 'All customers' },
];

export function reportRows(bookings, vessels, lines, ports) {
  const byId = (list) => new Map(list.map(({ id, name }) => [String(id), name]));
  const vesselMap = byId(vessels);
  const lineMap = byId(lines);
  const portMap = byId(ports);
  const name = (map, value) => value?.name || map.get(String(value?.id ?? value)) || '';
  return bookings.map((b) => ({
    ...b,
    customerName: b.customer_detail?.name || b.customer?.name || '',
    vesselName: b.vessel_name || name(vesselMap, b.vessel),
    lineName: b.line_name || name(lineMap, b.line),
    portLoad: name(portMap, b.port_of_loading),
    portDisch: name(portMap, b.port_of_discharge),
  }));
}
