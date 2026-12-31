import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowRight, Building2, Settings, Users, Save } from "lucide-react";
import PageHeader from "../../shared/PageHeader";
import { Button, Card, Input, PageLayout } from "../../components";
import { useToast } from "../../context/useToast";
import { apiFetch } from "../../shared/api";
import { extractErrorMessage } from "../../utils/errorFormatter";
import { PAGE_WIDTH_CLASS } from "../../utils/uiStyles";

const settingLinks = [
  {
    to: "/profile",
    title: "Company profile",
    description: "Update company information, financial year, and bank details.",
    icon: Building2,
  },
  {
    to: "/user-control/assignment",
    title: "User access",
    description: "Choose which menus each user can access.",
    icon: Users,
  },
];

export default function SettingsPage() {
  const { showToast } = useToast();
  const [prefixes, setPrefixes] = useState({ quotation: "SMQ-YYMM", booking: "SMB-YYMM", invoice: "SMI-YYMM" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/company/")
      .then((company) => {
        if (!active) return;
        const savedPrefix = (value, legacy, fallback) => !value || value === legacy ? fallback : value;
        setPrefixes({
          quotation: savedPrefix(company.quotationNumberPrefix, "SMQ", "SMQ-YYMM"),
          booking: savedPrefix(company.bookingNumberPrefix, "SMB", "SMB-YYMM"),
          invoice: savedPrefix(company.invoiceNumberPrefix, "SMI", "SMI-YYMM"),
        });
      })
      .catch((error) => {
        if (!active) return;
        setLoadError(extractErrorMessage(error));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const updatePrefix = (key) => (event) => {
    setPrefixes((current) => ({ ...current, [key]: event.target.value }));
  };
  const prefixExample = (value, fallback) => {
    const prefix = value.trim() || fallback;
    if (/YYMM/i.test(prefix)) return `${prefix.replace(/YYMM/gi, "YYMM").replace(/-+$/, "")}-0001`;
    return `${prefix}${prefix.endsWith("-") ? "" : "-"}YYMM-0001`;
  };

  const savePrefixes = async (event) => {
    event.preventDefault();
    const normalized = Object.fromEntries(Object.entries(prefixes).map(([key, value]) => [key, value.trim()]));
    if (Object.values(normalized).some((value) => !value)) {
      showToast("Enter a prefix for each document type.", "error");
      return;
    }
    setSaving(true);
    try {
      const company = await apiFetch("/company/", {
        method: "PATCH",
        body: JSON.stringify({
          quotation_number_prefix: normalized.quotation,
          booking_number_prefix: normalized.booking,
          invoice_number_prefix: normalized.invoice,
        }),
      });
      setPrefixes({
        quotation: company.quotationNumberPrefix || normalized.quotation,
        booking: company.bookingNumberPrefix || normalized.booking,
        invoice: company.invoiceNumberPrefix || normalized.invoice,
      });
      showToast("Number prefixes saved.", "success");
    } catch (error) {
      showToast(`Failed to save number prefixes: ${extractErrorMessage(error)}`, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout
      className={`${PAGE_WIDTH_CLASS} space-y-4`}
      header={(
        <PageHeader
          icon={Settings}
          title="Settings"
          description="Manage company information and user access."
          spacing="none"
        />
      )}
    >
      <form onSubmit={savePrefixes}>
        <Card
          title="Document number prefixes"
          icon={Settings}
          headerAction={(
            <Button type="submit" size="sm" icon={Save} loading={saving} disabled={loading || Boolean(loadError)}>
              Save prefixes
            </Button>
          )}
          bodyClassName="grid gap-4 sm:grid-cols-3"
        >
          {[
            ["quotation", "Quotation prefix", "SMQ-YYMM"],
            ["booking", "Booking prefix", "SMB-YYMM"],
            ["invoice", "Invoice prefix", "SMI-YYMM"],
          ].map(([key, label, fallback]) => (
            <Input
              key={key}
              label={label}
              value={prefixes[key]}
              onChange={updatePrefix(key)}
              maxLength={20}
              disabled={loading || saving}
              placeholder={fallback}
              hint={`Example: ${prefixExample(prefixes[key], fallback)}`}
            />
          ))}
          {loadError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:col-span-3">Failed to load prefixes: {loadError}</p>}
        </Card>
      </form>

      <section className="grid gap-3 sm:grid-cols-2" aria-label="Other settings">
        {settingLinks.map(({ to, title, description, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
          >
            <Card title={title} icon={Icon} description={description} className="h-full transition hover:border-red-200 hover:shadow-md" headerAction={<ArrowRight size={16} className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-tide" aria-hidden="true" />} />
          </Link>
        ))}
      </section>
    </PageLayout>
  );
}
