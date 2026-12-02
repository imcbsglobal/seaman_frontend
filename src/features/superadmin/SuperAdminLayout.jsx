import { Outlet } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { company } from "../../shared/company";

export default function SuperAdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-3 text-slate-800">
        <div className="grid size-9 place-items-center rounded-md bg-red-50 text-tide">
          <ShieldCheck size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold leading-tight">{company.name}</p>
          <p className="truncate text-xs text-slate-500">Super admin · {user?.username}</p>
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-tide"
        >
          <LogOut size={16} /> Sign out
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-4 lg:p-6">
        <Outlet />
      </main>
    </div>
  );
}