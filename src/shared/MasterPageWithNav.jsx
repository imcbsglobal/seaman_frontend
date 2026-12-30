import LoadingState from "./LoadingState";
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
  const isAdmin = !user?.clientId || user?.role === "admin";
  
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(!isAdmin);

  // Get current master name from URL
  const currentMasterName = location.pathname.split("/").pop();
  const permissionKey = MASTER_PERMISSION_KEYS[currentMasterName];

  // Load user permissions
  useEffect(() => {
    const loadPermissions = async () => {
      try {
        if (!isAdmin && user?.username) {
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
  }, [isAdmin, user?.username, user?.clientId]);

  // Check if user has permission to access this master page
  const hasPermission = isAdmin || permissions[permissionKey] === true;

  // If user doesn't have permission, redirect to dashboard
  useEffect(() => {
    if (!loading && !hasPermission) {
      navigate("/");
    }
  }, [loading, hasPermission, navigate]);

  // Show loading state while checking permissions
  if (loading) {
    return <LoadingState />;
  }

  // If no permission, don't render anything (will redirect)
  if (!hasPermission) {
    return null;
  }

  const handleMasterChange = (masterName) => {
    navigate(`/master/${masterName}`);
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Navbar with Master Dropdown (relative z-30 lets the flyout float above page content) */}
      <div className="relative z-30 mb-4 ui-panel">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-4">
            {/* Master Label */}
            <span className="text-sm font-semibold text-slate-700">Master</span>

            {/* Premium Master Dropdown */}
            <MasterDropdown
              permissions={permissions}
              value={currentMasterName}
              onChange={handleMasterChange}
            />
          </div>
        </div>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}