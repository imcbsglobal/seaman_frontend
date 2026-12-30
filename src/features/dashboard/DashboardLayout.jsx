import PageContent from "../../shared/PageContent";
import { company } from "../../shared/company";
import { useState } from "react";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import { preloadPage } from "../registry";

function preloadDestination(event) {
  const target = event.target.closest("a[href], [data-page]");
  if (target) preloadPage(target.dataset.page || target.pathname);
}

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="flex h-screen overflow-hidden"
      onPointerOver={preloadDestination}
      onFocus={preloadDestination}
    >
      <Sidebar open={open} onNavigate={() => setOpen(false)} />

      {open && (
        <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden />
      )}

      <div className="flex min-w-0 flex-1 flex-col bg-slate-50">
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-md p-2 hover:bg-slate-100">
            <Menu size={20} />
          </button>
          <span className="font-semibold text-ink">{company.name}</span>
        </header>

        <PageContent />
      </div>
    </div>
  );
}