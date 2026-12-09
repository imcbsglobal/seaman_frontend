import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "UN Code", sortable: true },
  { key: "name", label: "Location Name", sortable: true },
  { key: "location", label: "Location Details" },
];

const fields = [
  { name: "code", label: "UN Code", required: true, maxLength: 20, type: "text", placeholder: "USNYC" },
  { name: "name", label: "Location Name", required: true, type: "text", placeholder: "New York" },
  { name: "location", label: "Location Details", type: "text", placeholder: "Port/Location information" },
];

const defaults = { code: "", name: "", location: "" };

export default function LocationMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Location Master"
        description="Ports, cities, and locations used in sea and air freight."
        noun="location"
        endpoint="/masters/locations/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
