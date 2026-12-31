import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { company } from "../../shared/company";
import { menu } from "../registry";
import { useAuth } from "../auth/AuthContext";
import { apiFetch } from "../../shared/api";
import { Building2, ChevronDown, LogOut, Wrench, Users, Settings } from "lucide-react";
import { fmtDate } from "../../shared/format";

export default function Sidebar({ open, onNavigate }) {
  const { pathname } = useLocation();
  const { user, company: profile, logout } = useAuth();
  
  // Check if user is admin (role === 'admin' or no clientId means superadmin/company admin)
  const isAdmin = !user?.clientId || user?.role === 'admin';
  
  // Get permissions from session
  const [userPermissions, setUserPermissions] = useState({});
  
  // Load user permissions when component mounts
  useEffect(() => {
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
            Object.keys(result.permissions).forEach(key => {
              perms[key] = result.permissions[key];
            });
          }
          setUserPermissions(perms);
        }
      } catch (err) {
        console.warn('Failed to load user permissions:', err);
      }
    };
    
    loadPermissions();
  }, [isAdmin, user?.username, user?.clientId]);

  // Open the group that matches the current route, default to null (collapsed)
  const [expanded, setExpanded] = useState(() => {
    const active = menu.find((g) => g.children && g.children.some((c) => pathname.startsWith(c.path)));
    return active?.key ?? null;
  });

  // Account menu under the company name
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    if (!accountOpen) return;
    const onClickOutside = (e) => {
      if (!accountRef.current?.contains(e.target)) setAccountOpen(false);
    };
    const onEscape = (e) => e.key === "Escape" && setAccountOpen(false);
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [accountOpen]);

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white text-slate-700 transition-transform lg:static lg:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div ref={accountRef} className="relative border-b border-slate-200">
        <button
          onClick={() => setAccountOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          className="flex w-full items-center gap-3 px-5 py-5 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-tide transition-colors"
        >
          <div className="flex-shrink-0 rounded-lg bg-white p-1 shadow-sm">
            <img src="/seaman.jpeg" alt="SEAMAN Logo" className="h-8 w-8 object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold leading-tight text-ink">{profile?.company || company.name}</p>
            <p className="truncate text-xs text-slate-500">
              {profile?.financialYear?.from
                ? `Fin. year ${fmtDate(profile.financialYear.from)} – ${fmtDate(profile.financialYear.to)}`
                : `Fin. year ${company.finYear}`}
            </p>
          </div>
          <ChevronDown
            size={16}
            className={`shrink-0 text-slate-500 transition-transform ${accountOpen ? "rotate-180" : ""}`}
          />
        </button>

                {accountOpen && (
          <div
            role="menu"
            className="absolute inset-x-3 top-full z-10 mt-1 rounded-md border border-slate-200 bg-white p-1 shadow-lg"
          >
            <div className="px-3 py-2">
              <p className="truncate text-sm font-medium text-ink">{user?.username}</p>
              <p className="truncate text-xs text-slate-500">Client ID {user?.clientId}</p>
            </div>

            {isAdmin && (
              <NavLink
                to="/settings"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false);
                  onNavigate?.();
                }}
                className="flex w-full items-center gap-2 rounded border-t border-slate-100 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-tide"
              >
                <Settings size={16} />
                Settings
              </NavLink>
            )}
            
            {/* Company profile - show for admins only */}
            {isAdmin && (
              <NavLink
                to="/profile"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false);
                  onNavigate?.();
                }}
                className="flex w-full items-center gap-2 rounded border-t border-slate-100 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-tide"
              >
                <Building2 size={16} />
                Company profile
              </NavLink>
            )}
            
            {/* User Control - show for admins or if user has permission */}
            {(isAdmin || userPermissions.usercontrol) && (
              <NavLink
                to="/user-control/assignment"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false);
                  onNavigate?.();
                }}
                className="flex w-full items-center gap-2 rounded border-t border-slate-100 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-tide"
              >
                <Users size={16} />
                User Control
              </NavLink>
            )}
            
            {/* Developer Option - show for admins or if user has permission */}
            {(isAdmin || userPermissions.developer) && (
              <NavLink
                to="/developer/clear-data"
                role="menuitem"
                onClick={() => {
                  setAccountOpen(false);
                  onNavigate?.();
                }}
                className="flex w-full items-center gap-2 rounded border-t border-slate-100 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-tide"
              >
                <Wrench size={16} />
                Developer Option
              </NavLink>
            )}
            
            {/* Sign out - show for all users */}
            <button
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded border-t border-slate-100 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-tide"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {menu.map((group) => {
          // Single link, e.g. Dashboard
          if (group.path) {
            // Check if user has permission for this menu
            const hasPermission = isAdmin || userPermissions[group.key] === true;
            if (!hasPermission) return null;
            
            const Icon = group.icon;
            return (
              <NavLink
                key={group.key}
                to={group.path}
                end={group.key !== "master"}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `mb-1 flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-tide ${
                    isActive ? "bg-red-50 text-tide-dark" : "text-slate-700 hover:bg-slate-50 hover:text-ink"
                  }`
                }
              >
                {Icon && <Icon size={16} />}
                {group.label}
              </NavLink>
            );
          }

          const isOpen = expanded === group.key;
          
          // Filter children to only show those with permission
          const allowedChildren = group.children.filter((item) => {
            const hasPermission = isAdmin || userPermissions[item.key] === true;
            return hasPermission;
          });
          
          // Hide group if no children have permission
          if (allowedChildren.length === 0) return null;
          
          return (
            <div key={group.key} className="mb-1">
              <button
                onClick={() => setExpanded(isOpen ? null : group.key)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-ink focus-visible:outline-2 focus-visible:outline-tide"
              >
                <div className="flex items-center gap-2.5">
                  {group.icon && <group.icon size={16} />}
                  <span className="font-semibold">{group.label}</span>
                </div>
                <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>

              {isOpen && (
                <ul className="mt-1 ml-4 space-y-0.5 border-l border-slate-200 pl-3">
                  {allowedChildren.length === 0 && (
                    <li className="px-3 py-2 text-sm text-slate-500">No items added yet</li>
                  )}
                  {allowedChildren.map((item) => (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-tide ${
                            isActive ? "bg-red-50 text-tide-dark" : "text-slate-600 hover:bg-slate-50 hover:text-ink"
                          }`
                        }
                      >
                        {item.icon && <item.icon size={14} className="flex-shrink-0" />}
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
