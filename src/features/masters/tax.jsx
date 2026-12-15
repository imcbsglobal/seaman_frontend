import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";
import { useAuth } from "../auth/AuthContext";

const indiaColumns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Tax Name", sortable: true },
  { key: "tax_type", label: "Type" },
  { key: "gst", label: "GST (%)" },
  { key: "status", label: "Status" },
];

const otherColumns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Tax Name", sortable: true },
  { key: "gst", label: "Tax (%)" },
  { key: "status", label: "Status" },
];

const commonFields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "GST18" },
  { name: "name", label: "Tax Name", required: true, maxLength: 100, type: "text", placeholder: "GST 18%" },
];

const indiaFields = [
  ...commonFields,
  { name: "tax_type", label: "Tax Type", maxLength: 50, type: "text", placeholder: "GST" },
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
  { name: "cal_method", label: "Calculation Method", required: true, type: "text", placeholder: "PERCENTAGE" },
  { name: "description", label: "Description", type: "text", placeholder: "Tax details" },
  { name: "status", label: "Status", type: "text", placeholder: "ACTIVE" },
];

const otherFields = [
  { ...commonFields[0], placeholder: "VAT" },
  { ...commonFields[1], placeholder: "VAT 5%" },
  {
    name: "gst",
    label: "Tax (%)",
    type: "number",
    step: "0.01",
    min: "0",
    max: "100",
    required: true,
    hint: "Single tax rate",
  },
  { name: "cal_method", label: "Calculation Method", required: true, type: "text", placeholder: "PERCENTAGE" },
  { name: "status", label: "Status", type: "text", placeholder: "ACTIVE" },
];

const indiaDefaults = {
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

const otherDefaults = {
  code: "",
  name: "",
  gst: "5",
  cal_method: "PERCENTAGE",
  status: "ACTIVE",
};

export default function TaxMaster() {
  const { company } = useAuth();
  const isIndia = String(company?.country || "").trim().toLowerCase() === "india";

  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Tax Master"
        description={isIndia
          ? "GST rates and components applied to items and invoices."
          : "Tax rates applied to items and invoices."}
        noun="tax"
        endpoint="/masters/taxes/"
        columns={isIndia ? indiaColumns : otherColumns}
        fields={isIndia ? indiaFields : otherFields}
        defaults={isIndia ? indiaDefaults : otherDefaults}
      />
    </MasterPageWithNav>
  );
}
