import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../features/auth/AuthContext";
import { apiFetch } from "./api";
import { MasterDropdown } from "../components";

// Map master page names to permission keys
const MASTER_PERMISSION_KEYS = {
  customer: "master.customer",
  user: "master.user",
  currency: "master.currency",
  tax: "master.tax",
  billingitem: "master.billingitem",
  vessel: "master.vessel",
  port: "master.port",
  line: "master.line",
  cargosize: "master.cargosize",
  cargotype: "master.cargotype",
  location: "master.location",
  unit: "master.unit",
  airport: "master.airport",
  flight: "master.flight",
};

export default function MasterPageWithNav({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);

  // Get current master name from URL
  const currentMasterName = location.pathname.split("/").pop();
  const permissionKey = MASTER_PERMISSION_KEYS[currentMasterName];

  // Load user permissions
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        if (user?.username && user?.clientId) {
          const result = await apiFetch(`/user-control/permissions/${user.username}/`);
          const perms = {};
          if (Array.isArray(result)) {
            result.forEach(p => {
              perms[p.menu] = p.allowed;
            });
          } else if (result?.permissions) {
            Object.keys(result.permissions).forEach(key => {
              perms[key] = result.permissions[key];
            });
          }
          setPermissions(perms);
        }
      } catch (err) {
        console.warn('Failed to load permissions:', err);
      } finally {
        setLoading(false);
      }
    };
    
    loadPermissions();
  }, [user?.username, user?.clientId]);

  // Check if user has permission to access this master page
  const isAdmin = !user?.clientId || user?.role === "admin";
  const hasPermission = isAdmin || permissions[permissionKey] === true;

  // If user doesn't have permission, redirect to dashboard
  useEffect(() => {
    if (!loading && !hasPermission) {
      navigate("/");
    }
  }, [loading, hasPermission, navigate]);

  // Show loading state while checking permissions
  if (loading) {
    return <div className="p-4 text-center">Loading...</div>;
  }

  // If no permission, don't render anything (will redirect)
  if (!hasPermission) {
    return null;
  }

  const handleMasterChange = (masterName) => {
    navigate(`/master/${masterName}`);
  };

  return (
    <div>
      {/* Navbar with Master Dropdown (relative z-30 lets the flyout float above page content) */}
      <div className="relative z-30 mb-6 border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-4">
            {/* Master Label */}
            <span className="text-sm font-semibold text-slate-700">Master :</span>

            {/* Premium Master Dropdown */}
            <MasterDropdown
              value={currentMasterName}
              onChange={handleMasterChange}
            />
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="mx-auto max-w-7xl px-4">
        {children}
      </div>
    </div>
  );
}