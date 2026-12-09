import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Currency Name", sortable: true },
  { key: "status", label: "Status" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "USD" },
  { name: "name", label: "Currency Name", required: true, maxLength: 100, type: "text", placeholder: "US Dollar", upper: true },
  { name: "status", label: "Status", type: "text", placeholder: "ACTIVE" },
];

const defaults = { 
  code: "", 
  name: "", 
  status: "ACTIVE",
};

export default function CurrencyMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Currency Master"
        description="Currencies configured in your system. Code and name are unique within your company."
        noun="currency"
        endpoint="/masters/currencies/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
