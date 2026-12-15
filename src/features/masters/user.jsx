import MasterPageNew from "../../shared/MasterPageNew";
import MasterPageWithNav from "../../shared/MasterPageWithNav";

const columns = [
  { key: "code", label: "Code", sortable: true },
  { key: "name", label: "Full Name", sortable: true },
  { key: "username", label: "Username", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "phone", label: "Phone", sortable: true },
  { key: "role", label: "Role", sortable: true, render: (val) => val ? val.charAt(0).toUpperCase() + val.slice(1) : "-" },
  { key: "is_active", label: "Active", render: (val) => val ? "✓" : "✗" },
];

const fields = [
  { name: "code", label: "Code", required: true, maxLength: 20, type: "text", placeholder: "USR001", readOnly: true },
  { name: "name", label: "Full Name", required: true, maxLength: 150, type: "text", placeholder: "John Doe", upper: true },
  { name: "phone", label: "Phone Number", required: true, maxLength: 30, type: "text", placeholder: "9876543210" },
  { name: "email", label: "Email", required: true, type: "email", placeholder: "john@company.com" },
  { name: "address", label: "Address", maxLength: 255, type: "text", placeholder: "123 Main Street", wide: true },
  { name: "country", label: "Country", maxLength: 100, type: "text", placeholder: "India", upper: true },
  { name: "role", label: "Role", type: "dropdown", options: [
    { value: "user", label: "User" },
    { value: "admin", label: "Admin" },
  ], required: true },
  { name: "username", label: "Username", required: true, maxLength: 100, type: "text", placeholder: "john.doe" },
  { name: "password", label: "Password", maxLength: 100, type: "password", placeholder: "••••••••", showPasswordToggle: true },
  { name: "is_active", label: "Active", type: "checkbox" },
];

const defaults = {
  code: "",
  name: "",
  username: "",
  email: "",
  password: "",
  phone: "",
  address: "",
  country: "",
  role: "user",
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
