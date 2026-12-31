import { lazy } from "react";
import { LayoutDashboard, Ship, Clipboard, FileText, DollarSign, BarChart3, Briefcase } from "lucide-react";
import PageHeader from "../shared/PageHeader";

// A real page lives in src/features/<slug>/index.jsx (default export).
// Also supports master pages at src/features/masters/<name>.jsx
// Also supports nested pages at src/features/group/subpage/index.jsx
const pages = import.meta.glob("./*/index.jsx");
const nestedPages = import.meta.glob("./*/*/index.jsx");
const masterPages = import.meta.glob("./masters/*.jsx");

const groups = [
  // A group with `path` is a single sidebar link (no sub-items, no route here)
  { key: "dashboard", label: "Dashboard", path: "/", icon: LayoutDashboard, items: [] },
  {
    key: "seaexport",
    label: "Sea Export",
    icon: Ship,
    items: [
      ["sea-export/quotation", "Quotation", FileText],
      ["sea-export/booking", "Booking", Briefcase],
      ["sea-export/invoice", "Invoicing", DollarSign],
    ],
  },
  {
    key: "master",
    label: "Master",
    path: "/master",
    icon: Clipboard,
    items: [],
  },
  {
    key: "report",
    label: "Report",
    icon: BarChart3,
    items: [
      ["reports/quotation", "Quotation", FileText],
      ["reports/booking", "Booking", Briefcase],
      ["reports/invoice", "Invoice", DollarSign],
    ],
  },
];

function placeholder(label) {
  return function ComingSoon() {
    return (
      <div className="mx-auto max-w-5xl">
        <PageHeader title={label} description="This screen hasn't been built yet." />
      </div>
    );
  };
}

// Sidebar and home page
export const menu = groups.map((g) => ({
  key: g.key,
  label: g.label,
  path: g.path,
  icon: g.icon,
  children: g.items ? g.items.map(([slug, label, icon]) => ({
    key: `${g.key}.${slug.split("/").pop()}`,
    label,
    path: `/${g.key}/${slug}`,
    icon,
  })) : [],
}));

// All master pages for the dropdown
const masterPages_list = [
  { name: "customer", label: "Customer" },
  { name: "user", label: "User" },
  { name: "currency", label: "Currency" },
  { name: "tax", label: "Tax" },
  { name: "billingitem", label: "Billing Item" },
  { name: "vessel", label: "Vessel" },
  { name: "port", label: "Port" },
  { name: "line", label: "Line" },
  { name: "cargosize", label: "Cargo Size" },
  { name: "cargotype", label: "Cargo Type" },
  { name: "location", label: "Location" },
  { name: "unit", label: "Unit" },
  { name: "airport", label: "Airport" },
  { name: "flight", label: "Flight" },
];

function pageRoute(path, load, label) {
  return { path, load, Page: load ? lazy(load) : placeholder(label) };
}

export const routes = groups.flatMap((g) => {
  if (g.key === "master") {
    return [
      pageRoute("master", nestedPages["./masters/all/index.jsx"], "Master Data"),
      ...masterPages_list.map(({ name, label }) =>
        pageRoute(`master/${name}`, masterPages[`./masters/${name}.jsx`], label)
      ),
    ];
  }

  // Skip groups with no items
  if (!g.items || g.items.length === 0) {
    return [];
  }
  
  // Regular handling for other pages (including nested)
  return g.items.map(([slug, label]) => {
    // Try nested pages first (e.g., sea-export/quotation)
    let load = nestedPages[`./${slug}/index.jsx`];
    
    // Fall back to regular pages (e.g., quotation)
    if (!load) {
      load = pages[`./${slug}/index.jsx`];
    }
    
    return pageRoute(`${g.key}/${slug}`, load, label);
  });
});

export const routes_extended = [
  ...routes,
  pageRoute("settings", () => import("./settings/index")),
  pageRoute("profile", () => import("./profile/ProfilePage")),
  pageRoute("developer/clear-data", () => import("./developer/clear-data")),
  pageRoute("user-control/assignment", () => import("./user-control/assignment")),
];

// Warm only the requested code chunk. Data still loads behind the route's access checks.
const loaders = new Map(routes_extended.map(({ path, load }) => [`/${path}`, load]));
export function preloadPage(path) {
  const load = loaders.get(path);
  if (!load || navigator.connection?.saveData) return;
  loaders.delete(path);
  load().catch(() => loaders.set(path, load));
}

// Export master pages list for use in components
export { masterPages_list };
