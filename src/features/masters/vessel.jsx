import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Vessel Name", sortable: true },
  { key: "owner", label: "Owner" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "VSSL001" },
  { name: "name", label: "Vessel Name", required: true, type: "text", placeholder: "MS Ship Name", upper: true },
  { name: "owner", label: "Owner", type: "text", placeholder: "Vessel Owner Name" },
];

const defaults = { code: "", name: "", owner: "" };

export default function VesselMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Vessel Master"
        description="Vessels used in sea freight operations."
        noun="vessel"
        endpoint="/masters/vessels/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
