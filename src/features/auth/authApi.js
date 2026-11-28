const API_URL = import.meta.env.VITE_API_URL;

async function post(path, body) {
  // Demo mode: no backend configured yet.
  if (!API_URL) {
    await new Promise((r) => setTimeout(r, 500));
    return { token: "demo-token", user: { username: body.username, clientId: body.client_id, role: body.client_id ? "user" : "superadmin" } };
  }

  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.message || "Login failed. Check your details and try again.");
  }
  return data; // { token, user }
}

export const loginRequest = ({ clientId, username, password }) =>
  post("/login/", { client_id: clientId, username, password });

export const superLoginRequest = ({ username, password }) =>
  post("/superadmin/login/", { username, password });