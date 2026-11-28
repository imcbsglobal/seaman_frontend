import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "UN Code" },
  { key: "name", label: "Location Name" },
  { key: "location", label: "Location Details" },
];

const fields = [
  { name: "code", label: "UN Code", required: true, maxLength: 20, upper: true, placeholder: "USNYC" },
  { name: "name", label: "Location Name", required: true, placeholder: "New York", wide: true },
  { name: "location", label: "Location Details", placeholder: "Port/Location information", wide: true },
];

const defaults = { code: "", name: "", location: "" };

export default function LocationMaster() {
  return (
    <MasterPage
      title="Location Master"
      description="Ports, cities, and locations used in sea and air freight."
      noun="location"
      endpoint="/masters/locations/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
