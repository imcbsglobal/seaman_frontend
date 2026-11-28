import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Port Name" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "USNYC" },
  { name: "name", label: "Port Name", required: true, placeholder: "New York Port", wide: true },
];

const defaults = { code: "", name: "" };

export default function PortMaster() {
  return (
    <MasterPage
      title="Port Master"
      description="Seaports used in sea freight operations."
      noun="port"
      endpoint="/masters/ports/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
