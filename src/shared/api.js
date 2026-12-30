import { extractErrorMessage } from "../utils/errorFormatter";

const API_URL = import.meta.env.VITE_API_URL;
const API_ROOT = (API_URL ?? "").replace(/\/auth\/?$/, "");

function getAccessToken() {
  try {
    return JSON.parse(localStorage.getItem("seaman_auth"))?.access_token;
  } catch {
    return undefined;
  }
}

// Share overlapping reads only. A new visit after completion always reads fresh data.
const pendingReads = new Map();

export async function apiFetch(path, options = {}) {
  const token = getAccessToken();
  if (Object.keys(options).length || !token) {
    if (options.method && options.method.toUpperCase() !== "GET") pendingReads.clear();
    return request(path, options, token);
  }

  const pending = pendingReads.get(path);
  if (pending?.token === token) return pending.promise;

  const promise = request(path, options, token);
  pendingReads.set(path, { token, promise });
  try {
    return await promise;
  } finally {
    if (pendingReads.get(path)?.promise === promise) pendingReads.delete(path);
  }
}

async function request(path, options, token) {

  const base = path.startsWith("/masters/") || path.startsWith("/transactions/") ? API_ROOT : API_URL;
  
  let res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  // If access token expired (401), try to refresh
  if (res.status === 401 && token) {
    try {
      // Attempt token refresh
      const refreshToken = JSON.parse(localStorage.getItem("seaman_auth"))?.refresh_token;
      if (refreshToken) {
        const refreshRes = await fetch(`${API_URL}/refresh/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (refreshRes.ok) {
          const newTokens = await refreshRes.json();
          
          // Update stored tokens
          const auth = JSON.parse(localStorage.getItem("seaman_auth"));
          auth.access_token = newTokens.access_token;
          auth.refresh_token = newTokens.refresh_token;
          localStorage.setItem("seaman_auth", JSON.stringify(auth));
          
          // Retry original request with new access token
          token = newTokens.access_token;
          res = await fetch(`${base}${path}`, {
            ...options,
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
              ...options.headers,
            },
          });
        } else {
          // Refresh failed, user needs to login again
          localStorage.removeItem("seaman_auth");
          // Redirect to login
          window.location.href = "/login";
          throw new Error("Session expired. Please log in again.");
        }
      } else {
        // No refresh token, force logout
        localStorage.removeItem("seaman_auth");
        window.location.href = "/login";
        throw new Error("Session expired. Please log in again.");
      }
    } catch (error) {
      console.error("Token refresh error:", error);
      localStorage.removeItem("seaman_auth");
      window.location.href = "/login";
      throw error;
    }
  }

  if (res.status === 204) return null;
  const responseText = await res.text();
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = responseText;
    }
  }
  if (!res.ok) {
    const message = extractErrorMessage(data);
    const error = new Error(
      message === "An error occurred"
        ? `Request failed (${res.status}${res.statusText ? `: ${res.statusText}` : ""}).`
        : message
    );
    error.response = data; // Attach full response data to error
    throw error;
  }
  return data;
}