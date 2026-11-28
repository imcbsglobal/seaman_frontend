import { lazy } from "react";
import { LayoutDashboard } from "lucide-react";
import PageHeader from "../shared/PageHeader";

// A real page lives in src/features/<slug>/index.jsx (default export).
// Also supports master pages at src/features/masters/<name>.jsx
const pages = import.meta.glob("./*/index.jsx");
const masterPages = import.meta.glob("./masters/*.jsx");

const groups = [
  // A group with `path` is a single sidebar link (no sub-items, no route here)
  { key: "dashboard", label: "Dashboard", path: "/", icon: LayoutDashboard, items: [] },
  {
      key: "master",
      label: "Master",
      icon: "📋",
      items: [
        ["masters/currency", "Currency Master"],
        ["masters/tax", "Tax Master"],
        ["masters/billingitem", "Billing Item Master"],
        ["masters/vessel", "Vessel Master"],
        ["masters/location", "Location Master"],
        ["masters/unit", "Unit Master"],
        ["masters/port", "Port Master"],
        ["masters/airport", "Airport Master"],
        ["masters/flight", "Flight Master"],
        ["masters/cargosize", "Cargo Size Master"],
        ["masters/cargotype", "Cargo Type Master"],
        ["masters/line", "Line Master"],
        ["masters/customer", "Customer Master"],
      ],
    },
  {
    key: "transaction",
    label: "Transaction",
    items: [
      ["sea-import", "Sea Import Jobs"],
      ["sea-export", "Sea Export Jobs"],
      ["air-import", "Air Import Jobs"],
      ["air-export", "Air Export Jobs"],
      ["road-jobs", "Road Jobs"],
      ["bl-instruction", "B/L Instruction"],
      ["transhipment", "Transhipment"],
      ["quotation", "Quotation"],
      ["job-review", "Job Review"],
      ["customs-deposit", "Customs Deposit"],
      ["warehouse", "Warehouse"],
      ["tourism", "Tourism"],
    ],
  },
  { key: "report", label: "Report", items: [] },
  { key: "utility", label: "Utility", items: [] },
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
  children: g.items.map(([slug, label]) => ({ label, path: `/${g.key}/${slug}` })),
}));

// Router
export const routes = groups.flatMap((g) => {
  if (g.key === "master") {
    // Special handling for master pages
    return g.items.map(([slug, label]) => {
      const masterName = slug.split("/")[1]; // Extract filename from "masters/currency"
      
      // Try to load from masters folder
      let load;
      if (masterName === "all") {
        load = masterPages["./masters/all/index.jsx"];
      } else {
        load = masterPages[`./masters/${masterName}.jsx`];
      }
      
      return { 
        path: `${g.key}/${slug}`, 
        Page: load ? lazy(load) : placeholder(label) 
      };
    });
  }
  
  // Regular handling for other pages
  return g.items.map(([slug, label]) => {
    const load = pages[`./${slug}/index.jsx`];
    return { path: `${g.key}/${slug}`, Page: load ? lazy(load) : placeholder(label) };
  });
});