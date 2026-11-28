import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Cargo Type" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "GEN" },
  { name: "name", label: "Cargo Type", required: true, placeholder: "General Cargo", wide: true },
];

const defaults = { code: "", name: "" };

export default function CargoTypeMaster() {
  return (
    <MasterPage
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
