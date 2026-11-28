import { Link } from "react-router-dom";
import { company } from "../../shared/company";
import { menu } from "../registry";
import { useAuth } from "../auth/AuthContext";

export default function HomePage() {
  const { user } = useAuth();
  const transactions = menu.find((g) => g.key === "transaction").children;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold text-ink">Welcome, {user?.username}</h1>
      <p className="mt-1 text-slate-600">
        {company.name} · Financial year {company.finYear}
      </p>

      <h2 className="mt-10 mb-3 text-sm font-medium text-slate-500">Jump to a transaction</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {transactions.map((t) => (
          <Link
            key={t.path}
            to={t.path}
            className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-ink hover:border-tide hover:text-tide-dark focus-visible:outline-2 focus-visible:outline-tide"
          >
            {t.label}
          </Link>
        ))}
      </div>
    </div>
  );
}