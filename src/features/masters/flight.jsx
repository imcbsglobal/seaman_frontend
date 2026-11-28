import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Flight Name" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "AA100" },
  { name: "name", label: "Flight Name", required: true, placeholder: "American Airlines Flight 100", wide: true },
];

const defaults = { code: "", name: "" };

export default function FlightMaster() {
  return (
    <MasterPage
      title="Flight Master"
      description="Flights used in air freight operations."
      noun="flight"
      endpoint="/masters/flights/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
