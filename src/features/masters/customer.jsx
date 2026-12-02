import MasterPageNew from "../../shared/MasterPageNew";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Customer Name", sortable: true },
  { key: "phone", label: "Phone" },
  { key: "country", label: "Country" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "CUST001" },
  { name: "name", label: "Customer Name", required: true, type: "text", placeholder: "Company Name" },
  { name: "phone", label: "Phone", type: "tel", maxLength: 30, placeholder: "+1234567890" },
  { name: "address", label: "Address", type: "text", placeholder: "Street Address" },
  { name: "country", label: "Country", type: "text", placeholder: "Country Name" },
];

const defaults = { code: "", name: "", phone: "", address: "", country: "" };

export default function CustomerMaster() {
  return (
    <MasterPageNew
      title="Customer Master"
      description="Customers and parties involved in freight operations."
      noun="customer"
      endpoint="/masters/customers/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
