import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Customer Name", sortable: true },
  { key: "phone", label: "Phone" },
  { key: "country", label: "Country" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "CUST001" },
  { name: "name", label: "Customer Name", required: true, type: "text", placeholder: "Company Name", upper: true },
  { name: "phone", label: "Phone", type: "tel", maxLength: 30, placeholder: "+1234567890" },
  { name: "address", label: "Address", type: "text", placeholder: "Street Address", upper: true },
  { name: "country", label: "Country", type: "text", placeholder: "Country Name", upper: true },
];

const defaults = { code: "", name: "", phone: "", address: "", country: "" };

export default function CustomerMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Customer Master"
        description="Customers and parties involved in freight operations."
        noun="customer"
        endpoint="/masters/customers/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
