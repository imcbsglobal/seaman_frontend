import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Unit Name", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "KG" },
  { name: "name", label: "Unit Name", required: true, type: "text", placeholder: "Kilogram", upper: true },
];

const defaults = { code: "", name: "" };

export default function UnitMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Unit Master"
        description="Units of measurement for cargo weight and dimensions."
        noun="unit"
        endpoint="/masters/units/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
