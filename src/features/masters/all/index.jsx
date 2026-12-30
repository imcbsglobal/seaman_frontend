import LoadingState from "../../../shared/LoadingState";
import { Clipboard } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import PageHeader from "../../../shared/PageHeader";
import { Card, MasterDropdown } from "../../../components";
import { masterPages_list } from "../../registry";
import { PAGE_WIDTH_CLASS } from "../../../utils/uiStyles";
import { useAuth } from "../../auth/AuthContext";
import { apiFetch } from "../../../shared/api";

export default function MasterLanding() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = !user?.clientId || user?.role === "admin";
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(!isAdmin);

  useEffect(() => {
    let cancelled = false;

    const loadPermissions = async () => {
      try {
        if (!isAdmin && user?.username) {
          const result = await apiFetch(`/user-control/permissions/${user.username}/`);
          const perms = {};
          if (Array.isArray(result)) {
            result.forEach(({ menu, allowed }) => {
              perms[menu] = allowed;
            });
          } else if (result?.permissions) {
            Object.assign(perms, result.permissions);
          }
          if (!cancelled) setPermissions(perms);
        }
      } catch (error) {
        console.warn("Failed to load user permissions:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPermissions();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, user?.username, user?.clientId]);

  const availableMasters = isAdmin
    ? masterPages_list
    : masterPages_list.filter((page) => permissions[`master.${page.name}`] === true);
  if (loading) {
    return <LoadingState />;
  }

  if (availableMasters.length > 0) {
    return <Navigate to={`/master/${availableMasters[0].name}`} replace />;
  }

  return (
    <div>
      {/* Master selector bar */}
      <div className="mb-4 ui-panel px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-slate-700">Master</span>
          <MasterDropdown
            permissions={permissions}
            value={null}
            onChange={(name) => navigate(`/master/${name}`)}
          />
        </div>
      </div>

      {/* Page content */}
      <div className={`${PAGE_WIDTH_CLASS} px-4`}>
        <PageHeader icon={Clipboard}
          title="Master Data"
          description={
            availableMasters.length
              ? "Select an available master from the dropdown above or choose from the list below"
              : "No master menus have been assigned to your account."
          }
        />

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {availableMasters.map((page) => (
            <Link
              key={page.name}
              to={`/master/${page.name}`}
              className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
            >
              <Card className="h-full transition-colors hover:border-tide hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-ink">{page.label}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Manage {page.label.toLowerCase()}
                    </p>
                  </div>
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-tide" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}