import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Full Name", sortable: true },
  { key: "username", label: "Username", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "phone", label: "Phone", sortable: true },
  { key: "is_active", label: "Active" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "USR001" },
  { name: "name", label: "Full Name", required: true, maxLength: 150, type: "text", placeholder: "John Doe", upper: true },
  { name: "phone", label: "Phone Number", required: true, maxLength: 30, type: "text", placeholder: "9876543210" },
  { name: "email", label: "Email", required: true, type: "email", placeholder: "john@company.com", wide: true },
  { name: "username", label: "Username", required: true, maxLength: 100, type: "text", placeholder: "john.doe" },
  { name: "password", label: "Password", maxLength: 100, type: "password", placeholder: "••••••••", wide: true, showPasswordToggle: true },
  { name: "is_active", label: "Active", type: "checkbox" },
];

const defaults = {
  code: "",
  name: "",
  username: "",
  email: "",
  password: "",
  phone: "",
  is_active: true,
};

export default function UserMaster() {
  return (
    <MasterPageWithNav>
      <MasterPageNew
        title="User Master"
        description="Manage company users and team members."
        noun="user"
        endpoint="/masters/users/"
        columns={columns}
        fields={fields}
        defaults={defaults}
      />
    </MasterPageWithNav>
  );
}
