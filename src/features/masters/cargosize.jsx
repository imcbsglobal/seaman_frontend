import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Cargo Size" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "20FT" },
  { name: "name", label: "Cargo Size", required: true, placeholder: "20 Feet Container", wide: true },
];

const defaults = { code: "", name: "" };

export default function CargoSizeMaster() {
  return (
    <MasterPage
      title="Cargo Size Master"
      description="Container and cargo sizes used in freight operations."
      noun="cargo size"
      endpoint="/masters/cargo-sizes/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
