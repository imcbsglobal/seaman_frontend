import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Line Name", sortable: true },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "MAERSK" },
  { name: "name", label: "Line Name", required: true, type: "text", placeholder: "Maersk Line" },
];

const defaults = { code: "", name: "" };

export default function LineMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="Line Master"
        description="Shipping lines used in sea freight operations."
        noun="line"
        endpoint="/masters/lines/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
