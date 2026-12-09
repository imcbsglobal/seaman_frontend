import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Port Name", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "USNYC" },
  { name: "name", label: "Port Name", required: true, type: "text", placeholder: "New York Port" },
];

const defaults = { code: "", name: "" };

export default function PortMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Port Master"
        description="Seaports used in sea freight operations."
        noun="port"
        endpoint="/masters/ports/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
