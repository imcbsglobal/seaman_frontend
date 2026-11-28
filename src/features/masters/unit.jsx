import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Unit Name" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "KG" },
  { name: "name", label: "Unit Name", required: true, placeholder: "Kilogram", wide: true },
];

const defaults = { code: "", name: "" };

export default function UnitMaster() {
  return (
    <MasterPage
      title="Unit Master"
      description="Units of measurement for cargo weight and dimensions."
      noun="unit"
      endpoint="/masters/units/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
