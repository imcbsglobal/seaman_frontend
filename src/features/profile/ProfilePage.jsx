import { useEffect, useState } from "react";
import { User, Building2, KeyRound, Pencil } from "lucide-react";
import {
  Button,
  Card,
  Input,
  Modal,
  PageLayout,
} from "../../components";
import { useToast } from "../../context/useToast.js";
import { BUTTON_VARIANTS, BUTTON_SIZES } from "../../utils/constants";
import { formatDate } from "../../utils";
import PasswordInput from "../../shared/PasswordInput";
import PageHeader from "../../shared/PageHeader";
import { apiFetch } from "../../shared/api";
import { fetchWithNetworkStatus } from "../../shared/networkStatus";
import { useAuth } from "../auth/AuthContext";
import { PAGE_WIDTH_CLASS } from "../../utils/uiStyles";
import { extractErrorMessage } from "../../utils/errorFormatter";

// key = field name in our API response, api = field name sent to the central Company Master
const editFields = [
  { key: "company", api: "company_name", label: "Company name", wide: true, maxLength: 255, required: true, upper: true },
  { key: "email", api: "email", label: "Email", type: "email", required: true },
  { key: "phoneNumber", api: "phone_number", label: "Phone number", maxLength: 20 },
  { key: "gstNumber", api: "gst_number", label: "GST number", maxLength: 20 },
  { key: "panNumber", api: "pan_number", label: "PAN number", maxLength: 10 },
  { key: "addressLine1", api: "address_line_1", label: "Address line 1", wide: true, maxLength: 255, upper: true },
  { key: "addressLine2", api: "address_line_2", label: "Address line 2", wide: true, maxLength: 255, required: false, upper: true },
  { key: "city", api: "city", label: "City", maxLength: 100, upper: true },
  { key: "district", api: "district", label: "District", maxLength: 100, upper: true },
  { key: "state", api: "state", label: "State", maxLength: 100, upper: true },
  { key: "bankAccountName", api: "bank_account_name", label: "Bank account name", maxLength: 150, localOnly: true },
  { key: "bankName", api: "bank_name", label: "Bank name", maxLength: 150, localOnly: true },
  { key: "bankAccountNumber", api: "bank_account_number", label: "Account number", maxLength: 50, localOnly: true },
  { key: "bankIban", api: "bank_iban", label: "IBAN", maxLength: 50, localOnly: true },
];

function getFullLogoUrl(logoUrl, version = 0) {
  if (!logoUrl) return null;
  if (/^(data:|blob:)/.test(logoUrl)) return logoUrl;

  let fullUrl = logoUrl;
  if (!/^https?:/.test(logoUrl)) {
    const apiUrl = import.meta.env.VITE_API_URL || `${window.location.origin}/api/auth`;
    const apiRoot = apiUrl.replace(/\/auth\/?$/, "");
    fullUrl = `${apiRoot}${logoUrl}`;
  }
  return version ? `${fullUrl}${fullUrl.includes("?") ? "&" : "?"}v=${version}` : fullUrl;
}

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm font-medium text-ink">{value || "—"}</dd>
    </div>
  );
}

function EditCompanyModal({ company, onClose, onSaved, showToast }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(editFields.map((f) => [f.key, company[f.key] ?? ""]))
  );
  const [logoFile, setLogoFile] = useState(null);
  
  const [logoPreview, setLogoPreview] = useState(() => getFullLogoUrl(company.logoUrl));
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState("");
  const [logoError, setLogoError] = useState("");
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

  function handleLogoChange(e) {
    const file = e.target.files?.[0];
    setLogoError("");
    
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
      if (!allowedTypes.includes(file.type)) {
        setLogoError('Only image files (JPEG, PNG, GIF, WebP, SVG) are allowed.');
        return;
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setLogoError('Logo file size must not exceed 5MB.');
        return;
      }
      
      setLogoFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setLocalError("");
    setErrors({});
    setSaving(true);
    try {
      const formData = new FormData();
      
      // Add text fields - only include non-empty values
      editFields.forEach((f) => {
        const value = String(values[f.key] || "").trim();
        if (value || f.localOnly) {
          formData.append(f.api, value);
        }
      });
      
      // Add logo if selected
      if (logoFile) {
        formData.append('logo', logoFile);
      }
      
      // Get the token
      const auth = JSON.parse(localStorage.getItem("seaman_auth"));
      const token = auth?.access_token;
      
      // Get API URL from environment or construct from current location
      const apiUrl = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:8000/api/auth`;
      
      const response = await fetchWithNetworkStatus(`${apiUrl}/company/`, {
        method: 'PATCH',
        headers: {
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: formData,
      });
      
      if (!response.ok) {
        let errorMsg = 'Failed to save company details';
        try {
          const errorData = await response.json();
          const responseMessage = extractErrorMessage(errorData);
          if (responseMessage !== 'An error occurred') errorMsg = responseMessage;
        } catch {
          // Couldn't parse error response
        }
        throw new Error(errorMsg);
      }
      
      const updated = await response.json();
      showToast('Company details updated successfully', 'success');
      onSaved(updated);
    } catch (err) {
      const message = extractErrorMessage(err);
      showToast(`Failed to save company details: ${message}`, 'error');
      setLocalError(message);
      setSaving(false);
    }
  }

  return (
    <Modal title="Edit company details" onClose={onClose} wide>
      <form onSubmit={submit}>
        {/* Logo Upload Section */}
        <div className="mb-4 border-b border-slate-200 pb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">Company Logo</label>
          <div className="flex items-center gap-4">
            {logoPreview && (
              <img
                src={logoPreview}
                alt="Logo preview"
                className="size-16 rounded-md border border-slate-200 bg-white object-contain shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml"
                onChange={handleLogoChange}
                disabled={saving}
                className="block w-full text-sm text-slate-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-medium
                  file:bg-red-50 file:text-tide-dark
                  hover:file:bg-red-100 file:cursor-pointer"
              />
              <p className="mt-1 text-xs text-slate-500">
                JPEG, PNG, GIF, WebP or SVG (max 5MB)
              </p>
              {logoError && (
                <p className="mt-2 text-sm text-red-600">{logoError}</p>
              )}
            </div>
          </div>
        </div>

        {/* Company Details Fields */}
        <div className="grid gap-3 sm:grid-cols-2">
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
              upper={f.upper}
              containerClassName={f.wide ? 'sm:col-span-2' : ''}
            />
          ))}
        </div>

        {localError && (
          <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {localError}
          </p>
        )}

        <div className="mt-4 flex justify-end gap-2">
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

function ResetPasswordModal({ onClose, showToast }) {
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
      showToast("New passwords don't match.", "error");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/change-password/", {
        method: "POST",
        body: JSON.stringify({ new_password: form.next }),
      });
      setDone(true);
      showToast('Password updated successfully', 'success');
    } catch (err) {
      const message = extractErrorMessage(err);
      showToast(`Failed to update password: ${message}`, 'error');
      setLocalError(message);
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
  const [logoVersion, setLogoVersion] = useState(0);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // "edit" | "password"

  const { showToast } = useToast();

  useEffect(() => {
    apiFetch("/company/")
      .then(setCompany)
      .catch((e) => {
        setError(e.message);
        showToast(`Failed to load company details: ${extractErrorMessage(e)}`, 'error');
      });
  }, [showToast]);

  function handleSaved(updated) {
    setCompany(updated);
    setLogoVersion(Date.now());
    updateCompany(updated);
    setModal(null);
  }

  const fy = company?.financialYear;

  return (
    <PageLayout
      className={PAGE_WIDTH_CLASS}
      header={
        <PageHeader icon={Building2} loading={!company && !error}
          title="Company Profile"
          description="Your company details and account"
          spacing="none"
        />
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {company && (
          <>
            <Card
              icon={Building2} title="Company Details"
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
                    src={getFullLogoUrl(company.logoUrl, logoVersion)}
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
                <Row label="Bank account name" value={company.bankAccountName} />
                <Row label="Bank name" value={company.bankName} />
                <Row label="Account number" value={company.bankAccountNumber} />
                <Row label="IBAN" value={company.bankIban} />
              </dl>
            </Card>

            {/* <Card title="License and Financial Year">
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
            </Card> */}
          </>
        )}

        <Card
          icon={User} title="Account"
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
          showToast={showToast}
        />
      )}
      {modal === "password" && (
        <ResetPasswordModal
          onClose={() => setModal(null)}
          showToast={showToast}
        />
      )}
    </PageLayout>
  );
}
