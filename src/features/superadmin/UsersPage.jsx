import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Trash2, UserPlus } from "lucide-react";
import PageHeader from "../../shared/PageHeader";
import Modal from "../../shared/Modal";
import PasswordInput from "../../shared/PasswordInput";
import { apiFetch } from "../../shared/api";

const fieldClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25 disabled:bg-slate-100";

const detailRows = [
  ["Customer", "company"],
  ["Client ID", "clientId"],
  ["Package", "package"],
  ["Status", "status"],
  ["Expiry date", "expiryDate"],
  ["Days left", "remainingDays"],
];

function AddUserModal({ onClose, onCreated }) {
  const [clientId, setClientId] = useState("");
  const [client, setClient] = useState(null);
  const [lookupState, setLookupState] = useState("idle"); // idle | loading | error
  const [lookupError, setLookupError] = useState("");
  const [form, setForm] = useState({ username: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Auto-fetch client details shortly after the Client ID is typed
  useEffect(() => {
    const id = clientId.trim();
    if (!id) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await apiFetch(`/superadmin/client-lookup/?client_id=${encodeURIComponent(id)}`);
        if (!cancelled) {
          setClient(data);
          setLookupState("idle");
        }
      } catch (err) {
        if (!cancelled) {
          setLookupError(err.message);
          setLookupState("error");
        }
      }
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [clientId]);

  function onClientIdChange(e) {
    const value = e.target.value;
    setClientId(value);
    setClient(null);
    setLookupError("");
    setLookupState(value.trim() ? "loading" : "idle");
  }

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const canCreate = client && client.status?.toLowerCase() === "active" && !client.isExpired;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const row = await apiFetch("/superadmin/users/", {
        method: "POST",
        body: JSON.stringify({
          client_id: client.clientId,
          username: form.username.trim(),
          password: form.password,
        }),
      });
      onCreated(row);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Add user" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Client ID
          <div className="relative">
            <input
              value={clientId}
              onChange={onClientIdChange}
              placeholder="e.g. OCUWOT7VR8YJU"
              autoComplete="off"
              autoFocus
              className={`${fieldClass} pr-10`}
            />
            {lookupState === "loading" && (
              <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-slate-500" />
            )}
          </div>
        </label>

        {lookupState === "error" && (
          <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {lookupError}
          </p>
        )}

        {client && (
          <dl className="mt-4 grid gap-x-6 gap-y-2 rounded-md bg-slate-50 p-4 text-sm sm:grid-cols-2">
            {detailRows.map(([label, key]) => (
              <div key={key} className="flex gap-2">
                <dt className="w-24 shrink-0 text-slate-500">{label}</dt>
                <dd className="min-w-0 break-words font-medium text-ink">{String(client[key] ?? "") || "—"}</dd>
              </div>
            ))}
          </dl>
        )}

        {client && !canCreate && (
          <p role="alert" className="mt-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
            This licence is not active, so users can't be created for it.
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Username
            <input
              name="username"
              value={form.username}
              onChange={update}
              required
              disabled={!canCreate}
              autoComplete="off"
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <PasswordInput
              name="password"
              value={form.password}
              onChange={update}
              required
              minLength={6}
              disabled={!canCreate}
              autoComplete="new-password"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canCreate || saving}
            className="inline-flex items-center gap-2 rounded-md bg-tide px-4 py-2.5 text-sm font-semibold text-white hover:bg-tide-dark disabled:opacity-60"
          >
            <UserPlus size={16} />
            {saving ? "Creating…" : "Create user"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function PasswordCell({ userId }) {
  const [value, setValue] = useState(null);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (show) {
      setShow(false);
      return;
    }
    if (value === null) {
      setLoading(true);
      try {
        const data = await apiFetch(`/superadmin/users/${userId}/password/`);
        setValue(data.password);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        return;
      }
      setLoading(false);
    }
    setShow(true);
  }

  if (error) {
    return (
      <span className="text-xs text-slate-500" title={error}>
        Not available
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span className="font-mono">{show ? value : "••••••••"}</span>
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        aria-label={show ? "Hide password" : "Show password"}
        className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-50"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </span>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    apiFetch("/superadmin/users/")
      .then(setUsers)
      .catch((e) => setError(e.message));
  }, []);

  async function toggleActive(u) {
    try {
      const row = await apiFetch(`/superadmin/users/${u.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !u.isActive }),
      });
      setUsers((list) => list.map((x) => (x.id === u.id ? row : x)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(u) {
    if (!window.confirm(`Delete user "${u.username}"?`)) return;
    try {
      await apiFetch(`/superadmin/users/${u.id}/`, { method: "DELETE" });
      setUsers((list) => list.filter((x) => x.id !== u.id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Users"
        description="Logins created for licensed clients."
        actions={
          <button
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-2 rounded-md bg-tide px-4 py-2.5 text-sm font-semibold text-white hover:bg-tide-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
          >
            <UserPlus size={16} /> Add user
          </button>
        }
      />

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-200">
            <tr>
              <th className="px-4 py-2.5 font-bold text-slate-900">Client ID</th>
              <th className="px-4 py-2.5 font-bold text-slate-900">Company</th>
              <th className="px-4 py-2.5 font-bold text-slate-900">Username</th>
              <th className="px-4 py-2.5 font-bold text-slate-900">Password</th>
              <th className="px-4 py-2.5 font-bold text-slate-900">Status</th>
              <th className="px-4 py-2.5 font-bold text-slate-900">Created</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                  No users yet. Click "Add user" to create one.
                </td>
              </tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-4 py-2.5">{u.clientId}</td>
                <td className="px-4 py-2.5">{u.company || "—"}</td>
                <td className="px-4 py-2.5 font-medium text-ink">{u.username}</td>
                <td className="px-4 py-2.5">
                    <PasswordCell userId={u.id} />
                </td>
                <td className="px-4 py-2.5">{u.isActive ? "Active" : "Disabled"}</td>
                <td className="px-4 py-2.5">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="whitespace-nowrap px-4 py-2.5 text-right">
                  <button onClick={() => toggleActive(u)} className="mr-3 text-tide-dark hover:underline">
                    {u.isActive ? "Disable" : "Enable"}
                  </button>
                  <button
                    onClick={() => remove(u)}
                    aria-label={`Delete ${u.username}`}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={16} className="inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {adding && (
        <AddUserModal
          onClose={() => setAdding(false)}
          onCreated={(row) => {
            setUsers((list) => [row, ...list]);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}