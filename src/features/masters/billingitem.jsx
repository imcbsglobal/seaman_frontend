import { Receipt } from "lucide-react";
import { useEffect, useState } from "react";
import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";
import LoadingState from "../../shared/LoadingState";
import PageHeader from "../../shared/PageHeader";
import { apiFetch } from "../../shared/api";
import { useToast } from "../../context/useToast.js";
import { extractErrorMessage } from "../../utils/errorFormatter";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Name", sortable: true },
  { key: "print_description", label: "Print Description" },
  { key: "tac", label: "TAC" },
  { key: "tax_name", label: "Tax" },
];

const baseFields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "BILL001" },
  { name: "name", label: "Name", required: true, type: "text", placeholder: "Service Name", upper: true },
  { name: "print_description", label: "Print Description", type: "text", placeholder: "Description for print", wide: true },
  { name: "tac", label: "TAC", type: "text", maxLength: 100, placeholder: "TAC" },
  { name: "tax_id", label: "Tax", type: "dropdown", placeholder: "Select Tax", required: false, options: [] },
];

const defaults = { code: "", name: "", print_description: "", tac: "", tax_id: null };

export default function BillingItemMaster() {
  const [fields, setFields] = useState(baseFields);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  // Fetch taxes when component mounts
  useEffect(() => {
    const fetchTaxes = async () => {
      try {
        const response = await apiFetch("/masters/taxes/?page_size=100");
        const taxes = response.results || response;
        const taxOptions = [
          { value: null, label: "-- No Tax --" },
          ...taxes.map(tax => ({ value: tax.id, label: `${tax.name} (${tax.code})` }))
        ];
        
        // Update fields with tax options
        setFields(baseFields.map(field =>
          field.name === "tax_id" ? { ...field, options: taxOptions } : field
        ));
      } catch (error) {
        console.error("Failed to fetch taxes:", error);
        showToast(`Failed to load tax options: ${extractErrorMessage(error)}`, "error");
        setFields(baseFields.map(field =>
          field.name === "tax_id" ? { ...field, options: [{ value: null, label: "-- No Tax --" }] } : field
        ));
      } finally {
        setLoading(false);
      }
    };
    fetchTaxes();
  }, []);

  if (loading) {
    return (
      <MasterPageWithNav>
        <div className="mx-auto w-full max-w-7xl">
          <PageHeader icon={Receipt}
            title="Billing Item Master"
            description="Billing items used for creating invoices and quotations."
          />
          <LoadingState>Loading tax options…</LoadingState>
        </div>
      </MasterPageWithNav>
    );
  }

  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Billing Item Master"
        description="Billing items used for creating invoices and quotations."
        noun="billing item"
        endpoint="/masters/billing-items/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}


