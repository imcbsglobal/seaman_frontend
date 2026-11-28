import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Airport Name" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "JFK" },
  { name: "name", label: "Airport Name", required: true, placeholder: "John F Kennedy International", wide: true },
];

const defaults = { code: "", name: "" };

export default function AirportMaster() {
  return (
    <MasterPage
      title="Airport Master"
      description="Airports used in air freight operations."
      noun="airport"
      endpoint="/masters/airports/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
