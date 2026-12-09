import { Link } from "react-router-dom";
import {
  TrendingUp,
  Users,
  Package,
  Zap,
} from "lucide-react";
import { Card, PageLayout } from "../../components";
import PageHeader from "../../shared/PageHeader";
import { PAGE_WIDTH_CLASS } from "../../utils/uiStyles";
import { company } from "../../shared/company";
import { menu } from "../registry";
import { useAuth } from "../auth/AuthContext";

export default function HomePage() {
  const { user } = useAuth();
  const transactions = menu.find((g) => g.key === "seaexport")?.children?.slice(0, 6) || [];

  // Statistics cards data
  const stats = [
    { label: "Active Transactions", value: "24", icon: TrendingUp },
    { label: "Total Users", value: "142", icon: Users },
    { label: "Pending Jobs", value: "8", icon: Package },
    { label: "System Status", value: "Online", icon: Zap },
  ];

  const quickActions = [
    { label: "Sea Import", path: "/seaexport/sea-export" },
    { label: "Sea Export", path: "/seaexport/quotation" },
    { label: "Reports", path: "/report" },
    { label: "Masters", path: "/master" },
  ];

  const recentActivity = [
    { activity: "New Sea Import Job created", time: "2h ago", status: "success" },
    { activity: "Currency Master updated", time: "5h ago", status: "info" },
    { activity: "Job Review completed", time: "1d ago", status: "success" },
  ];

  return (
    <PageLayout
      className={PAGE_WIDTH_CLASS}
      header={
        <PageHeader
          title={`Welcome back, ${user?.username}!`}
          description={company.name}
          spacing="none"
        />
      }
    >
      {/* Statistics Grid */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, idx) => {
          const StatIcon = stat.icon;
          return (
            <Card key={idx} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-600">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-ink">{stat.value}</p>
                </div>
                <div className="rounded-md bg-red-50 p-2">
                  <StatIcon size={18} className="text-tide" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickActions.map((action, idx) => (
          <Link
            key={idx}
            to={action.path}
            className="rounded-md border border-slate-200 bg-white p-3 text-center text-sm font-semibold text-ink shadow-sm transition-all hover:border-tide hover:text-tide-dark hover:shadow-md"
          >
            {action.label}
          </Link>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid h-full grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Left: Transactions */}
        <Card title="Quick Access Transactions" className="xl:col-span-2">
          <div className="grid grid-cols-3 gap-2">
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
        </Card>

        {/* Right: Recent Activity */}
        <Card title="Recent Activity">
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div key={idx} className="text-xs py-2 px-2 border-b border-slate-100 last:border-0">
                <p className="font-medium text-ink">{activity.activity}</p>
                <p className="text-slate-500 text-xs mt-0.5">{activity.time}</p>
                <span
                  className={`text-xs font-semibold mt-1 inline-block ${
                    activity.status === "success"
                      ? "text-green-600"
                      : activity.status === "warning"
                      ? "text-orange-600"
                      : "text-blue-600"
                  }`}
                >
                  {activity.status === "success"
                    ? "✓ Success"
                    : activity.status === "warning"
                    ? "⚠ Warning"
                    : "ℹ Info"}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageLayout>
  );
}