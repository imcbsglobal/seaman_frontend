import { useState } from "react";
import { Ship } from "lucide-react";
import PasswordInput from "../../shared/PasswordInput";
import { useAuth } from "./AuthContext";

const fieldClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25";

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ clientId: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ ...form, clientId: form.clientId.trim(), username: form.username.trim() });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-200 bg-white p-12 text-ink lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-md bg-red-50 text-tide">
            <Ship size={22} />
          </div>
          <span className="text-lg font-semibold">Seaman Shipping</span>
        </div>

        <div className="relative z-10">
          <h1 className="max-w-md text-4xl font-semibold leading-tight">
            Every job, from booking to bill of lading.
          </h1>
          <p className="mt-4 max-w-md text-slate-600">
            Sea, air and road freight, quotations and customs deposits in one place.
          </p>
        </div>

        <div aria-hidden className="pointer-events-none absolute -right-10 bottom-0 grid grid-cols-4 gap-2 opacity-30">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className={`h-14 w-28 rounded-sm ${["bg-red-50", "bg-orange-100", "bg-slate-100"][i % 3]}`} />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-slate-600">Enter your Email ID and account details.</p>

          <label className="mt-8 block text-sm font-medium text-slate-700">
            Email ID
            <input name="clientId" value={form.clientId} onChange={update} required autoFocus className={fieldClass} />
          </label>

          <label className="mt-5 block text-sm font-medium text-slate-700">
            Username
            <input
              name="username"
              value={form.username}
              onChange={update}
              required
              autoComplete="username"
              className={fieldClass}
            />
          </label>

          <label className="mt-5 block text-sm font-medium text-slate-700">
            Password
            <PasswordInput
              name="password"
              value={form.password}
              onChange={update}
              required
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-md bg-tide px-4 py-2.5 text-sm font-semibold text-white hover:bg-tide-dark disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tide"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}