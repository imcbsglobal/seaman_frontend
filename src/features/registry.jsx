import { lazy } from "react";
import { LayoutDashboard, Ship, Clipboard, FileText, Settings, Package, DollarSign, TrendingUp, MapPin, Anchor, Plane, Box, Users, BarChart3, Briefcase, Container, Tag, PieChart, Truck, Grid3x3, Database } from "lucide-react";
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
      
    ],
  },
  {
    key: "master",
    label: "Master",
    icon: Clipboard,
    items: [
      ["masters/billingitem", "Billing Item", Tag],
      ["masters/vessel", "Vessel", Container],
      ["masters/location", "Location", MapPin],
      ["masters/unit", "Unit", Grid3x3],
      ["masters/port", "Port", Anchor],
      ["masters/airport", "Airport", Plane],
      ["masters/flight", "Flight", Truck],
      ["masters/cargosize", "Cargo Size", Box],
      ["masters/cargotype", "Cargo Type", Package],
      ["masters/line", "Line", Ship],
      ["masters/customer", "Customer", Users],
      ["masters/user", "User", Database],
      ["masters/currency", "Currency", DollarSign],
      ["masters/tax", "Tax", TrendingUp],
    ],
  },
  { key: "report", label: "Report", icon: BarChart3, items: [] },
  { key: "utility", label: "Utility", icon: Settings, items: [] },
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
  children: g.items ? g.items.map(([slug, label, icon]) => ({ label, path: `/${g.key}/${slug}`, icon })) : [],
}));

// Router
export const routes = groups.flatMap((g) => {
  // Skip groups with no items
  if (!g.items || g.items.length === 0) {
    return [];
  }
  
  if (g.key === "master") {
    // Special handling for master pages
    return g.items.map(([slug, label, icon]) => {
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
  
  // Regular handling for other pages (including nested)
  return g.items.map(([slug, label, icon]) => {
    // Try nested pages first (e.g., sea-export/quotation)
    let load = nestedPages[`./${slug}/index.jsx`];
    
    // Fall back to regular pages (e.g., quotation)
    if (!load) {
      load = pages[`./${slug}/index.jsx`];
    }
    
    return { path: `${g.key}/${slug}`, Page: load ? lazy(load) : placeholder(label) };
  });
});