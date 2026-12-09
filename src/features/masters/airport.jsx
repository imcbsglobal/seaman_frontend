import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Airport Name", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "JFK" },
  { name: "name", label: "Airport Name", required: true, type: "text", placeholder: "John F Kennedy International" },
];

const defaults = { code: "", name: "" };

export default function AirportMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Airport Master"
        description="Airports used in air freight operations."
        noun="airport"
        endpoint="/masters/airports/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
