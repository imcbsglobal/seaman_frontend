import MasterPageNew from "../../shared/MasterPageNew";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Name", sortable: true },
  { key: "print_description", label: "Print Description" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "BILL001" },
  { name: "name", label: "Name", required: true, type: "text", placeholder: "Service Name" },
  { name: "print_description", label: "Print Description", type: "text", placeholder: "Description for print" },
];

const defaults = { code: "", name: "", print_description: "" };

export default function BillingItemMaster() {
  return (
    <MasterPageNew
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
