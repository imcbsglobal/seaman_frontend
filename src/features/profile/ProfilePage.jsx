import { useEffect, useState } from "react";
import { Building2, KeyRound, Pencil } from "lucide-react";
import PageHeader from "../../shared/PageHeader";
import Modal from "../../shared/Modal";
import PasswordInput from "../../shared/PasswordInput";
import { apiFetch } from "../../shared/api";
import { fmtDate } from "../../shared/format";
import { useAuth } from "../auth/AuthContext";

const inputClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25";

// key = field name in our API response, api = field name sent to the central Company Master
const editFields = [
  { key: "company", api: "company_name", label: "Company name", wide: true, maxLength: 255 },
  { key: "email", api: "email", label: "Email", type: "email" },
  { key: "phoneNumber", api: "phone_number", label: "Phone number", maxLength: 20 },
  { key: "gstNumber", api: "gst_number", label: "GST number", maxLength: 20, upper: true },
  { key: "panNumber", api: "pan_number", label: "PAN number", maxLength: 10, upper: true },
  { key: "addressLine1", api: "address_line_1", label: "Address line 1", wide: true, maxLength: 255 },
  { key: "addressLine2", api: "address_line_2", label: "Address line 2", wide: true, maxLength: 255, optional: true },
  { key: "city", api: "city", label: "City", maxLength: 100 },
  { key: "district", api: "district", label: "District", maxLength: 100 },
  { key: "state", api: "state", label: "State", maxLength: 100 },
];

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-ink">{value || "—"}</dd>
    </div>
  );
}

function Card({ title, action, children }) {
  return (
    <section className="rounded-md border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const outlineBtn =
  "inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-tide";

function EditCompanyModal({ company, onClose, onSaved }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(editFields.map((f) => [f.key, company[f.key] ?? ""]))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function change(f, e) {
    const v = f.upper ? e.target.value.toUpperCase() : e.target.value;
    setValues((s) => ({ ...s, [f.key]: v }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const body = Object.fromEntries(editFields.map((f) => [f.api, String(values[f.key]).trim()]));
      const updated = await apiFetch("/company/", { method: "PATCH", body: JSON.stringify(body) });
      onSaved(updated);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit company details" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          {editFields.map((f) => (
            <label key={f.key} className={`block text-sm font-medium text-slate-700 ${f.wide ? "sm:col-span-2" : ""}`}>
              {f.label}
              <input
                type={f.type ?? "text"}
                value={values[f.key]}
                onChange={(e) => change(f, e)}
                required={!f.optional}
                maxLength={f.maxLength}
                autoComplete="off"
                className={inputClass}
              />
            </label>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={outlineBtn}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-tide px-4 py-2 text-sm font-semibold text-white hover:bg-tide-dark disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPasswordModal({ onClose }) {
  const [form, setForm] = useState({ next: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (form.next !== form.confirm) {
      setError("New passwords don't match.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/change-password/", {
        method: "POST",
        body: JSON.stringify({ new_password: form.next }),
      });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Reset password" onClose={onClose}>
      {done ? (
        <div>
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
            Your password has been updated. Use the new password the next time you sign in.
          </p>
          <div className="mt-6 flex justify-end">
            <button
              onClick={onClose}
              className="rounded-md bg-tide px-4 py-2 text-sm font-semibold text-white hover:bg-tide-dark"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label className="mt-4 block text-sm font-medium text-slate-700">
            New password
            <PasswordInput
              name="next"
              value={form.next}
              onChange={update}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <label className="mt-4 block text-sm font-medium text-slate-700">
            Confirm new password
            <PasswordInput name="confirm" value={form.confirm} onChange={update} required autoComplete="new-password" />
          </label>

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onClose} className={outlineBtn}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-tide px-4 py-2 text-sm font-semibold text-white hover:bg-tide-dark disabled:opacity-60"
            >
              {saving ? "Updating…" : "Update password"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default function ProfilePage() {
  const { user, updateCompany } = useAuth();
  const isAdmin = user?.role === "admin";
  const [company, setCompany] = useState(null);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // "edit" | "password"
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch("/company/")
      .then(setCompany)
      .catch((e) => setError(e.message));
  }, []);

  function handleSaved(updated) {
    setCompany(updated);
    updateCompany(updated);
    setModal(null);
    setSaved(true);
  }

  const fy = company?.financialYear;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Company profile" description="Your company details and account." />

      {error && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          Company details updated.
        </p>
      )}

      {company && (
        <div className="space-y-5">
          <Card
            title="Company details"
            action={
              isAdmin && (
                <button onClick={() => setModal("edit")} className={outlineBtn}>
                  <Pencil size={15} /> Edit
                </button>
              )
            }
          >
            <div className="mb-5 flex items-center gap-4">
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={`${company.company} logo`}
                  className="size-16 rounded-md border border-slate-200 bg-white object-contain"
                />
              ) : (
                <div className="grid size-16 place-items-center rounded-md bg-slate-100 text-slate-400">
                  <Building2 size={26} />
                </div>
              )}
              <p className="text-lg font-semibold text-ink">{company.company}</p>
            </div>

            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row label="Email" value={company.email} />
              <Row label="Phone number" value={company.phoneNumber} />
              <Row label="GST number" value={company.gstNumber} />
              <Row label="PAN number" value={company.panNumber} />
              <div className="sm:col-span-2">
                <Row label="Address" value={[company.addressLine1, company.addressLine2].filter(Boolean).join(", ")} />
              </div>
              <Row label="City" value={company.city} />
              <Row label="District" value={company.district} />
              <Row label="State" value={company.state} />
              <Row label="Country" value={company.country} />
            </dl>
          </Card>

          <Card title="Licence and financial year">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row label="Client ID" value={company.clientId} />
              <Row label="Currency" value={company.currencyCode} />
              <Row label="Financial year" value={fy?.code} />
              <Row label="Status" value={fy?.status} />
              <Row label="From" value={fmtDate(fy?.from)} />
              <Row label="To" value={fmtDate(fy?.to)} />
            </dl>
            <p className="mt-4 text-xs text-slate-500">
              Country, currency and financial year are set when the company is created and can't be changed here.
            </p>
          </Card>
        </div>
      )}

      <div className="mt-5">
        <Card
          title="Account"
          action={
            <button onClick={() => setModal("password")} className={outlineBtn}>
              <KeyRound size={15} /> Reset password
            </button>
          }
        >
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <Row label="Name" value={user?.name} />
            <Row label="Username" value={user?.username} />
            <Row label="Role" value={isAdmin ? "Admin" : "User"} />
          </dl>
        </Card>
      </div>

      {modal === "edit" && company && (
        <EditCompanyModal company={company} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
      {modal === "password" && <ResetPasswordModal onClose={() => setModal(null)} />}
    </div>
  );
}