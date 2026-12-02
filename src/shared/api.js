const API_URL = import.meta.env.VITE_API_URL;
const API_ROOT = (API_URL ?? "").replace(/\/auth\/?$/, "");

function errorText(data) {
  if (data?.detail) return data.detail;
  const first = data && Object.values(data)[0];
  return Array.isArray(first) ? first[0] : null;
}

export async function apiFetch(path, options = {}) {
  let token;
  try {
    token = JSON.parse(localStorage.getItem("seaman_auth"))?.token;
  } catch {
    token = undefined;
  }

  const base = path.startsWith("/masters/") || path.startsWith("/transactions/") ? API_ROOT : API_URL;
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(errorText(data) || "Request failed.");
  return data;
}