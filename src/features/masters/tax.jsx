import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Tax Name" },
  { key: "tax_type", label: "Type" },
  { key: "gst", label: "GST (%)" },
  { key: "status", label: "Status" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "GST18" },
  { name: "name", label: "Tax Name", required: true, maxLength: 100, placeholder: "GST 18%", wide: true },
  { name: "tax_type", label: "Tax Type", maxLength: 50, placeholder: "GST" },
  
  // Tax components for India
  {
    name: "cgst",
    label: "CGST (%)",
    type: "number",
    step: "0.01",
    min: "0",
    max: "100",
    hint: "Central GST component",
  },
  {
    name: "sgst",
    label: "SGST (%)",
    type: "number",
    step: "0.01",
    min: "0",
    max: "100",
    hint: "State GST component",
  },
  {
    name: "igst",
    label: "IGST (%)",
    type: "number",
    step: "0.01",
    min: "0",
    max: "100",
    hint: "Integrated GST component",
  },
  {
    name: "gst",
    label: "Total GST (%)",
    type: "number",
    step: "0.01",
    min: "0",
    max: "100",
    required: true,
    hint: "Total GST rate",
  },
  
  { name: "cal_method", label: "Calculation Method", required: true, placeholder: "PERCENTAGE" },
  { name: "description", label: "Description", placeholder: "Tax details", wide: true },
  { name: "status", label: "Status", placeholder: "ACTIVE", wide: true },
];

const defaults = {
  code: "",
  name: "",
  tax_type: "GST",
  cgst: "0",
  sgst: "0",
  igst: "0",
  gst: "0",
  cal_method: "PERCENTAGE",
  description: "",
  status: "ACTIVE",
};

export default function TaxMaster() {
  return (
    <MasterPage
      title="Tax Master"
      description="Tax rates and components (GST, VAT, etc.) applied to items and invoices."
      noun="tax"
      endpoint="/masters/taxes/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
