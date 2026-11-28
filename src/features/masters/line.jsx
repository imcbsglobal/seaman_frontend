import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Line Name" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "MAERSK" },
  { name: "name", label: "Line Name", required: true, placeholder: "Maersk Line", wide: true },
];

const defaults = { code: "", name: "" };

export default function LineMaster() {
  return (
    <MasterPage
      title="Line Master"
      description="Shipping lines used in sea freight operations."
      noun="line"
      endpoint="/masters/lines/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
