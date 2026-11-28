import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Name" },
  { key: "print_description", label: "Print Description" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "BILL001" },
  { name: "name", label: "Name", required: true, placeholder: "Service Name", wide: true },
  { name: "print_description", label: "Print Description", placeholder: "Description for print", wide: true },
];

const defaults = { code: "", name: "", print_description: "" };

export default function BillingItemMaster() {
  return (
    <MasterPage
      title="Billing Item Master"
      description="Billing items used for creating invoices and quotations."
      noun="billing item"
      endpoint="/masters/billing-items/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
