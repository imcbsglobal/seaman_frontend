import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Customer Name" },
  { key: "phone", label: "Phone" },
  { key: "country", label: "Country" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "CUST001" },
  { name: "name", label: "Customer Name", required: true, placeholder: "Company Name", wide: true },
  { name: "phone", label: "Phone", maxLength: 30, placeholder: "+1234567890", wide: true },
  { name: "address", label: "Address", placeholder: "Street Address", wide: true },
  { name: "country", label: "Country", placeholder: "Country Name", wide: true },
];

const defaults = { code: "", name: "", phone: "", address: "", country: "" };

export default function CustomerMaster() {
  return (
    <MasterPage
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
