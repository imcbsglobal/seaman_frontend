import MasterPageNew from "../../shared/MasterPageNew";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Cargo Type", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "GEN" },
  { name: "name", label: "Cargo Type", required: true, type: "text", placeholder: "General Cargo" },
];

const defaults = { code: "", name: "" };

export default function CargoTypeMaster() {
  return (
    <MasterPageNew
      title="Cargo Type Master"
      description="Types of cargo handled in freight operations."
      noun="cargo type"
      endpoint="/masters/cargo-types/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
