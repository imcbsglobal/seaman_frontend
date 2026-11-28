import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Currency Name" },
  { key: "symbol", label: "Symbol" },
  { key: "status", label: "Status" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "USD" },
  { name: "name", label: "Currency Name", required: true, maxLength: 100, placeholder: "US Dollar", wide: true },
  { name: "symbol", label: "Symbol", maxLength: 10, placeholder: "$" },
  { name: "status", label: "Status", placeholder: "ACTIVE", wide: true },
];

const defaults = { 
  code: "", 
  name: "", 
  symbol: "", 
  status: "ACTIVE",
};

export default function CurrencyMaster() {
  return (
    <MasterPage
      title="Currency Master"
      description="Currencies configured in your system. Code and name are unique within your company."
      noun="currency"
      endpoint="/masters/currencies/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
