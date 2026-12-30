import { useEffect, useState } from "react";
import { ShieldCheck, Eye, EyeOff, Loader2, Trash2, UserPlus } from "lucide-react";
import PageHeader from "../../shared/PageHeader";
import Modal from "../../shared/Modal";
import PasswordInput from "../../shared/PasswordInput";
import { apiFetch } from "../../shared/api";
import { Button, Table } from "../../components";
import { useToast } from "../../context/useToast.js";
import { FIELD_CONTROL_CLASS, PAGE_WIDTH_CLASS } from "../../utils/uiStyles";

const fieldClass = `${FIELD_CONTROL_CLASS} mt-1.5`;

const detailRows = [
  ["Customer", "company"],
  ["Client ID", "clientId"],
  ["Package", "package"],
  ["Status", "status"],
  ["Expiry date", "expiryDate"],
  ["Days left", "remainingDays"],
];

function AddUserModal({ onClose, onCreated, showToast }) {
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
      showToast(err.message || "Failed to create user", "error");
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
          <Button
            type="button"
            onClick={onClose}
            variant="secondary"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canCreate || saving}
            loading={saving}
            icon={UserPlus}
          >
            {saving ? "Creating…" : "Create user"}
          </Button>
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
  const [initializing, setInitializing] = useState(true);
  const [users, setUsers] = useState([]);
  const [adding, setAdding] = useState(false);
  const { showToast, confirmToast } = useToast();

  useEffect(() => {
    apiFetch("/superadmin/users/")
      .then(setUsers)
      .catch((e) => showToast(e.message, 'error'))
      .finally(() => setInitializing(false));
  }, [showToast]);

  async function toggleActive(u) {
    try {
      const row = await apiFetch(`/superadmin/users/${u.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !u.isActive }),
      });
      setUsers((list) => list.map((x) => (x.id === u.id ? row : x)));
      showToast(`User ${row.isActive ? "enabled" : "disabled"}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function remove(u) {
    if (!(await confirmToast(`Delete user "${u.username}"?`, "Delete"))) return;
    try {
      await apiFetch(`/superadmin/users/${u.id}/`, { method: "DELETE" });
      setUsers((list) => list.filter((x) => x.id !== u.id));
      showToast("User deleted", 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className={PAGE_WIDTH_CLASS}>
      <PageHeader icon={ShieldCheck} loading={initializing}
        title="Users"
        description="Logins created for licensed clients."
        actions={
          <Button icon={UserPlus} onClick={() => setAdding(true)}>
            Add user
          </Button>
        }
      />

      <Table
        columns={[
          { key: "clientId", label: "Client ID", sortable: true },
          { key: "company", label: "Company", sortable: true },
          { key: "username", label: "Username", sortable: true },
          { key: "password", label: "Password", sortable: false },
          { key: "status", label: "Status", sortable: true },
          { key: "createdAtDisplay", label: "Created", sortable: true },
          { key: "actions", label: "Actions", sortable: false, width: "w-40" },
        ]}
        data={users.map((u) => ({
          ...u,
          password: u.id,
          status: u.isActive ? "Active" : "Disabled",
          createdAtDisplay: new Date(u.createdAt).toLocaleDateString(),
          actions: u,
        }))}
        searchable
        sortable
        paginated
        emptyState={{
          title: "No users yet",
          description: 'Click "Add user" to create one.',
        }}
        renderCell={(value, key) => {
          if (key === "password") return <PasswordCell userId={value} />;
          if (key === "actions") {
            return (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <Button
                  type="button"
                  onClick={() => toggleActive(value)}
                  variant="secondary"
                  size="sm"
                >
                  {value.isActive ? "Disable" : "Enable"}
                </Button>
                <Button
                  type="button"
                  onClick={() => remove(value)}
                  aria-label={`Delete ${value.username}`}
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                >
                </Button>
              </div>
            );
          }
          return value || "—";
        }}
      />

      {adding && (
        <AddUserModal
          onClose={() => setAdding(false)}
          onCreated={(row) => {
            setUsers((list) => [row, ...list]);
            setAdding(false);
            showToast("User created", 'success');
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}
