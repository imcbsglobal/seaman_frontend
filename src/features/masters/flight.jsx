import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Flight Name", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "AA100" },
  { name: "name", label: "Flight Name", required: true, type: "text", placeholder: "American Airlines Flight 100" },
];

const defaults = { code: "", name: "" };

export default function FlightMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Flight Master"
        description="Flights used in air freight operations."
        noun="flight"
        endpoint="/masters/flights/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
