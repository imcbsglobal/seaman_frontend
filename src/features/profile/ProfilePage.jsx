import { useEffect, useState } from "react";
import { Building2, KeyRound, Pencil } from "lucide-react";
import {
  Button,
  Card,
  Input,
  Modal,
  NotificationContainer,
  PageLayout,
} from "../../components";
import { useNotification } from "../../hooks/useNotification";
import { BUTTON_VARIANTS, BUTTON_SIZES } from "../../utils/constants";
import { formatDate } from "../../utils";
import PasswordInput from "../../shared/PasswordInput";
import { apiFetch } from "../../shared/api";
import { useAuth } from "../auth/AuthContext";

const inputClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25";

// key = field name in our API response, api = field name sent to the central Company Master
const editFields = [
  { key: "company", api: "company_name", label: "Company name", wide: true, maxLength: 255, required: true },
  { key: "email", api: "email", label: "Email", type: "email", required: true },
  { key: "phoneNumber", api: "phone_number", label: "Phone number", maxLength: 20 },
  { key: "gstNumber", api: "gst_number", label: "GST number", maxLength: 20 },
  { key: "panNumber", api: "pan_number", label: "PAN number", maxLength: 10 },
  { key: "addressLine1", api: "address_line_1", label: "Address line 1", wide: true, maxLength: 255 },
  { key: "addressLine2", api: "address_line_2", label: "Address line 2", wide: true, maxLength: 255, required: false },
  { key: "city", api: "city", label: "City", maxLength: 100 },
  { key: "district", api: "district", label: "District", maxLength: 100 },
  { key: "state", api: "state", label: "State", maxLength: 100 },
];

function PageHeader({ title, description }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold text-ink">{title}</h1>
      {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-ink">{value || "—"}</dd>
    </div>
  );
}

function EditCompanyModal({ company, onClose, onSaved, error: formError, success, error: showError }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(editFields.map((f) => [f.key, company[f.key] ?? ""]))
  );
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState("");
  const [errors, setErrors] = useState({});

  function change(f, e) {
    let v = e.target.value;
    if (f.upper) v = v.toUpperCase();
    setValues((s) => ({ ...s, [f.key]: v }));
    // Clear error
    if (errors[f.key]) {
      setErrors(prev => ({ ...prev, [f.key]: '' }));
    }
  }

  async function submit(e) {
    e.preventDefault();
    setLocalError("");
    setErrors({});
    setSaving(true);
    try {
      const body = Object.fromEntries(editFields.map((f) => [f.api, String(values[f.key]).trim()]));
      const updated = await apiFetch("/company/", { method: "PATCH", body: JSON.stringify(body) });
      success('Company details updated successfully');
      onSaved(updated);
    } catch (err) {
      showError('Failed to save company details');
      setLocalError(err.message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit company details" onClose={onClose} wide>
      <form onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          {editFields.map((f) => (
            <Input
              key={f.key}
              label={f.label}
              type={f.type || 'text'}
              value={values[f.key]}
              onChange={(e) => change(f, e)}
              required={f.required}
              maxLength={f.maxLength}
              error={errors[f.key]}
              containerClassName={f.wide ? 'sm:col-span-2' : ''}
            />
          ))}
        </div>

        {localError && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {localError}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant={BUTTON_VARIANTS.SECONDARY}
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={saving}
          >
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPasswordModal({ onClose, success, error: showError }) {
  const [form, setForm] = useState({ next: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState("");
  const [done, setDone] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setLocalError("");
    if (form.next !== form.confirm) {
      setLocalError("New passwords don't match.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/change-password/", {
        method: "POST",
        body: JSON.stringify({ new_password: form.next }),
      });
      setDone(true);
      success('Password updated successfully');
    } catch (err) {
      showError('Failed to update password');
      setLocalError(err.message);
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
            <Button onClick={onClose}>Close</Button>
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

          {localError && (
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {localError}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <Button
              variant={BUTTON_VARIANTS.SECONDARY}
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={saving}
            >
              Update password
            </Button>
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

  const { notifications, removeNotification, success, error: showError } = useNotification();

  useEffect(() => {
    apiFetch("/company/")
      .then(setCompany)
      .catch((e) => {
        setError(e.message);
        showError('Failed to load company details');
      });
  }, [showError]);

  function handleSaved(updated) {
    setCompany(updated);
    updateCompany(updated);
    setModal(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const fy = company?.financialYear;

  return (
    <PageLayout
      header={
        <div>
          <h1 className="text-2xl font-bold text-ink">Company Profile</h1>
          <p className="text-sm text-slate-600 mt-1">Your company details and account</p>
        </div>
      }
    >
      <div className="mx-auto max-w-4xl space-y-5">
        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {saved && (
          <div className="rounded-md bg-green-50 border border-green-200 p-4 text-sm text-green-800">
            Company details updated successfully.
          </div>
        )}

        {company && (
          <>
            <Card
              title="Company Details"
              headerAction={
                isAdmin && (
                  <Button
                    size={BUTTON_SIZES.SM}
                    variant={BUTTON_VARIANTS.SECONDARY}
                    icon={Pencil}
                    onClick={() => setModal("edit")}
                  >
                    Edit
                  </Button>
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

            <Card title="License and Financial Year">
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <Row label="Client ID" value={company.clientId} />
                <Row label="Currency" value={company.currencyCode} />
                <Row label="Financial Year" value={fy?.code} />
                <Row label="Status" value={fy?.status} />
                <Row label="From" value={formatDate(fy?.from)} />
                <Row label="To" value={formatDate(fy?.to)} />
              </dl>
              <p className="mt-4 text-xs text-slate-500">
                Country, currency and financial year are set when the company is created and can't be changed here.
              </p>
            </Card>
          </>
        )}

        <Card
          title="Account"
          headerAction={
            <Button
              size={BUTTON_SIZES.SM}
              variant={BUTTON_VARIANTS.SECONDARY}
              icon={KeyRound}
              onClick={() => setModal("password")}
            >
              Reset Password
            </Button>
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
        <EditCompanyModal
          company={company}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
          success={success}
          error={showError}
        />
      )}
      {modal === "password" && (
        <ResetPasswordModal
          onClose={() => setModal(null)}
          success={success}
          error={showError}
        />
      )}

      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
        position="top-right"
      />
    </PageLayout>
  );
}