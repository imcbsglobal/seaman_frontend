import { Link } from "react-router-dom";
import {
  TrendingUp,
  Users,
  Package,
  Zap,
  BarChart3,
  Clock,
} from "lucide-react";
import { company } from "../../shared/company";
import { menu } from "../registry";
import { useAuth } from "../auth/AuthContext";

export default function HomePage() {
  const { user } = useAuth();
  const transactions = menu.find((g) => g.key === "transaction").children.slice(0, 6);

  // Statistics cards data
  const stats = [
    { label: "Active Transactions", value: "24", icon: TrendingUp },
    { label: "Total Users", value: "142", icon: Users },
    { label: "Pending Jobs", value: "8", icon: Package },
    { label: "System Status", value: "Online", icon: Zap },
  ];

  const quickActions = [
    { label: "Sea Import", path: "/transaction/sea-import" },
    { label: "Sea Export", path: "/transaction/sea-export" },
    { label: "Reports", path: "/report" },
    { label: "Masters", path: "/master" },
  ];

  const recentActivity = [
    { activity: "New Sea Import Job created", time: "2h ago", status: "success" },
    { activity: "Currency Master updated", time: "5h ago", status: "info" },
    { activity: "Job Review completed", time: "1d ago", status: "success" },
  ];

  return (
    <div className="h-full w-full bg-foam overflow-hidden flex flex-col">
      {/* Header Section */}
      <div className="px-6 pt-5 pb-4 border-b border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">Welcome back, {user?.username}!</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {company.name} • Financial Year {company.finYear}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
            <Calendar size={14} className="text-tide" />
            <span>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden px-6 py-4">
        <div className="h-full flex flex-col gap-4">
          
          {/* Statistics Grid */}
          <div className="grid grid-cols-4 gap-3 flex-shrink-0">
            {stats.map((stat, idx) => {
              const StatIcon = stat.icon;
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition-all hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-600">{stat.label}</p>
                      <p className="mt-2 text-2xl font-bold text-ink">{stat.value}</p>
                    </div>
                    <div className="rounded-md bg-foam p-2">
                      <StatIcon size={18} className="text-tide" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-4 gap-3 flex-shrink-0">
            {quickActions.map((action, idx) => (
              <Link
                key={idx}
                to={action.path}
                className="bg-tide text-white rounded-lg p-3 text-sm font-semibold text-center shadow-sm transition-all hover:shadow-md hover:opacity-90"
              >
                {action.label}
              </Link>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="flex-1 grid grid-cols-3 gap-4 min-h-0">
            
            {/* Left: Transactions */}
            <div className="col-span-2 rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
              <div className="border-b border-slate-100 px-4 py-3 bg-white flex items-center justify-between flex-shrink-0">
                <h2 className="text-sm font-semibold text-ink">Quick Access Transactions</h2>
                <BarChart3 size={16} className="text-tide" />
              </div>
              <div className="p-4 flex-1 overflow-hidden">
                <div className="grid grid-cols-3 gap-2 h-full auto-rows-min">
                  {transactions.map((t) => (
                    <Link
                      key={t.path}
                      to={t.path}
                      className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-ink transition-all hover:border-tide hover:shadow-sm hover:bg-slate-50"
                    >
                      {t.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Recent Activity */}
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col">
              <div className="border-b border-slate-100 px-4 py-3 bg-white flex items-center gap-2 flex-shrink-0">
                <Clock size={16} className="text-tide" />
                <h2 className="text-sm font-semibold text-ink">Recent Activity</h2>
              </div>
              <div className="flex-1 overflow-y-auto">
                <div className="divide-y divide-slate-100 p-3">
                  {recentActivity.map((activity, idx) => (
                    <div key={idx} className="text-xs py-2.5 px-2">
                      <p className="font-medium text-ink">{activity.activity}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{activity.time}</p>
                      <span className={`text-xs font-semibold mt-1 inline-block ${
                        activity.status === "success" ? "text-green-600" :
                        activity.status === "warning" ? "text-orange-600" :
                        "text-blue-600"
                      }`}>
                        {activity.status === "success" ? "✓ Success" :
                         activity.status === "warning" ? "⚠ Warning" :
                         "ℹ Info"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Calendar({ size, className }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}