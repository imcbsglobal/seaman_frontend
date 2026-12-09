import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Cargo Size", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "20FT" },
  { name: "name", label: "Cargo Size", required: true, type: "text", placeholder: "20 Feet Container" },
];

const defaults = { code: "", name: "" };

export default function CargoSizeMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Cargo Size Master"
        description="Container and cargo sizes used in freight operations."
        noun="cargo size"
        endpoint="/masters/cargo-sizes/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
