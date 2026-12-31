import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Customer Name", sortable: true },
  { key: "phone", label: "Phone" },
  { key: "email", label: "Email" },
  { key: "country", label: "Country" },
  { key: "vat_no", label: "VAT No" },
  { key: "tac", label: "TAC" },
  { key: "contact_person_name", label: "Contact Person" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "CUST001", readOnly: true },
  { name: "name", label: "Company Name", required: true, type: "text", placeholder: "Company Name", upper: true },
  { name: "address", label: "Address 1", type: "text", maxLength: 255, placeholder: "Address 1", upper: true },
  { name: "address_2", label: "Address 2", type: "text", maxLength: 255, placeholder: "Address 2", upper: true },
  { name: "address_3", label: "Address 3", type: "text", maxLength: 255, placeholder: "Address 3", upper: true },
  { name: "country", label: "Country", type: "text", maxLength: 100, placeholder: "Country Name", upper: true },
  { name: "phone", label: "Phone 1", type: "tel", maxLength: 30, placeholder: "+971501234567" },
  { name: "phone_2", label: "Phone 2", type: "tel", maxLength: 30, placeholder: "+971551234567" },
  { name: "email", label: "Email ID", type: "email", maxLength: 255, placeholder: "email@company.com", wide: true },
  { name: "vat_no", label: "VAT No", type: "text", maxLength: 50, placeholder: "VAT Number" },
  { name: "tac", label: "TAC", type: "text", maxLength: 100, placeholder: "TAC" },
  { name: "contact_person_name", label: "Contact Persons Name", type: "text", maxLength: 150, placeholder: "Contact Person Name", upper: true, wide: true },
];

const defaults = { 
  code: "", 
  name: "", 
  phone: "", 
  phone_2: "",
  email: "", 
  address: "", 
  address_2: "",
  address_3: "",
  country: "",
  vat_no: "",
  tac: "",
  contact_person_name: "",
};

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
