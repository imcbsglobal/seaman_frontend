import MasterPage from "../../shared/MasterPage";

const columns = [
  { key: "code", label: "Code" },
  { key: "name", label: "Vessel Name" },
  { key: "owner", label: "Owner" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, upper: true, placeholder: "VSSL001" },
  { name: "name", label: "Vessel Name", required: true, placeholder: "MS Ship Name", wide: true },
  { name: "owner", label: "Owner", placeholder: "Vessel Owner Name", wide: true },
];

const defaults = { code: "", name: "", owner: "" };

export default function VesselMaster() {
  return (
    <MasterPage
      title="Vessel Master"
      description="Vessels used in sea freight operations."
      noun="vessel"
      endpoint="/masters/vessels/"
      columns={columns}
      fields={fields}
      defaults={defaults}
    />
  );
}
