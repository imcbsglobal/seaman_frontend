import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import PageHeader from "../../../shared/PageHeader";

const masterGroups = [
  {
    category: "Pricing & Taxes",
    icon: "💱",
    color: "bg-orange-50 border-orange-200",
    textColor: "text-orange-700",
    items: [
      { name: "Currency Master", slug: "currency", description: "Currencies and exchange rates" },
      { name: "Tax Master", slug: "tax", description: "Tax rates for calculations" },
      { name: "Billing Item Master", slug: "billingitem", description: "Service line items for invoices" },
    ],
  },
  {
    category: "Sea Freight",
    icon: "🌊",
    color: "bg-teal-50 border-teal-200",
    textColor: "text-teal-700",
    items: [
      { name: "Vessel Master", slug: "vessel", description: "Ship information and details" },
      { name: "Port Master", slug: "port", description: "Seaport information" },
      { name: "Location Master", slug: "location", description: "Locations with UN codes" },
      { name: "Line Master", slug: "line", description: "Shipping lines and operators" },
    ],
  },
  {
    category: "Air Freight",
    icon: "✈️",
    color: "bg-red-50 border-red-200",
    textColor: "text-red-700",
    items: [
      { name: "Airport Master", slug: "airport", description: "Airport information" },
      { name: "Flight Master", slug: "flight", description: "Flight information and routes" },
    ],
  },
  {
    category: "Cargo Specification",
    icon: "📦",
    color: "bg-slate-50 border-slate-200",
    textColor: "text-slate-700",
    items: [
      { name: "Unit Master", slug: "unit", description: "Units of measurement" },
      { name: "Cargo Size Master", slug: "cargosize", description: "Container and cargo sizes" },
      { name: "Cargo Type Master", slug: "cargotype", description: "Types of cargo" },
    ],
  },
  {
    category: "Parties",
    icon: "👥",
    color: "bg-amber-50 border-amber-200",
    textColor: "text-amber-700",
    items: [
      { name: "Customer Master", slug: "customer", description: "Customers and vendors" },
    ],
  },
];

export default function MastersOverview() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Master Data Management"
        description="Manage all master data for your freight operations including currencies, ports, vessels, and more."
      />

      <div className="grid gap-6">
        {masterGroups.map((group, idx) => (
          <div key={idx} className={`rounded-lg border-2 ${group.color} p-6`}>
            <div className={`mb-4 flex items-center gap-2 ${group.textColor}`}>
              <span className="text-2xl">{group.icon}</span>
              <h2 className="text-xl font-bold">{group.category}</h2>
              <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 text-sm font-medium">
                {group.items.length} items
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item, itemIdx) => (
                <Link
                  key={itemIdx}
                  to={`/master/${item.slug}`}
                  className="group rounded-lg border border-slate-200 bg-white p-4 transition-all hover:border-tide hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-800 group-hover:text-tide">{item.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                    </div>
                    <ChevronRight size={20} className="ml-2 flex-shrink-0 text-slate-300 group-hover:text-tide" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 p-4">
          <p className="text-2xl font-bold text-blue-700">13</p>
          <p className="text-sm text-blue-600">Master Pages</p>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-green-50 to-green-100 p-4">
          <p className="text-2xl font-bold text-green-700">5</p>
          <p className="text-sm text-green-600">Operations each</p>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 p-4">
          <p className="text-2xl font-bold text-purple-700">65+</p>
          <p className="text-sm text-purple-600">Total Operations</p>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 p-4">
          <p className="text-2xl font-bold text-orange-700">∞</p>
          <p className="text-sm text-orange-600">Search Results</p>
        </div>
        <div className="rounded-lg bg-gradient-to-br from-red-50 to-red-100 p-4">
          <p className="text-2xl font-bold text-red-700">100%</p>
          <p className="text-sm text-red-600">Multi-tenant</p>
        </div>
      </div>

      {/* Features Grid */}
      <div className="mt-8 rounded-lg bg-slate-50 p-6">
        <h3 className="mb-4 text-lg font-bold text-slate-800">Features in Every Master</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-700 font-bold">+</span>
            <span className="text-sm font-medium text-slate-700">Add Records</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold">✎</span>
            <span className="text-sm font-medium text-slate-700">Edit Records</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-red-700 font-bold">🗑</span>
            <span className="text-sm font-medium text-slate-700">Delete Records</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-orange-700 font-bold">🔍</span>
            <span className="text-sm font-medium text-slate-700">Search Data</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700 font-bold">⚡</span>
            <span className="text-sm font-medium text-slate-700">Toggle Status</span>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-8 rounded-lg border border-slate-200 bg-blue-50 p-6">
        <h3 className="mb-2 text-lg font-bold text-slate-800">💡 Getting Started</h3>
        <ul className="space-y-2 text-sm text-slate-700">
          <li>✓ Click any master above to manage its data</li>
          <li>✓ Use the search bar to find specific records</li>
          <li>✓ Click the edit button (pencil) to modify records</li>
          <li>✓ Click the delete button (trash) to remove records</li>
          <li>✓ Click "Add [name]" button to create new records</li>
        </ul>
      </div>
    </div>
  );
}
