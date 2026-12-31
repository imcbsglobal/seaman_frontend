import { extractErrorMessage } from "../../utils/errorFormatter";
import { fetchWithNetworkStatus } from "../../shared/networkStatus";

const API_URL = import.meta.env.VITE_API_URL;

async function post(path, body) {
  // Demo mode: no backend configured yet.
  if (!API_URL) {
    await new Promise((r) => setTimeout(r, 500));
    return {
      access_token: "demo-access-token",
      refresh_token: "demo-refresh-token",
      user: {
        username: body.username,
        clientId: body.client_id,
        role: body.client_id ? "user" : "superadmin",
      },
    };
  }

  try {
    const res = await fetchWithNetworkStatus(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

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
      throw new Error(
        message === "An error occurred"
          ? `Request failed (${res.status}${res.statusText ? `: ${res.statusText}` : ""}).`
          : message
      );
    }
    return data;
  } finally {
    // Clear sensitive data from memory after request completes
    if (body && typeof body === "object") {
      if (body.password) {
        body.password = "";
      }
    }
  }
}

export const loginRequest = ({ clientId, username, password }) => {
  const payload = { client_id: clientId, username, password };
  return post("/login/", payload).finally(() => {
    payload.password = "";
  });
};

export const superLoginRequest = ({ username, password }) => {
  const payload = { username, password };
  return post("/superadmin/login/", payload).finally(() => {
    payload.password = "";
  });
};

/**
 * Refresh the access token using a refresh token.
 * Returns new access_token and refresh_token (old refresh token is invalidated).
 */
export const refreshTokenRequest = (refreshToken) => {
  return post("/refresh/", { refresh_token: refreshToken });
};