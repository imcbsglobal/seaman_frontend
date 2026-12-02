import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import PasswordInput from "../../shared/PasswordInput";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";

const fieldClass =
  "mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-tide focus:ring-2 focus:ring-tide/25";

export default function SuperAdminLoginPage() {
  const { superLogin } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await superLogin({ username: form.username.trim(), password: form.password });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between border-r border-slate-200 bg-white p-12 text-ink lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-md bg-red-50 text-tide">
            <ShieldCheck size={22} />
          </div>
          <span className="text-lg font-semibold">Seaman Shipping</span>
        </div>
        <div>
          <h1 className="max-w-md text-4xl font-semibold leading-tight">Super admin console.</h1>
          <p className="mt-4 max-w-md text-slate-600">Manage clients, licences and user access.</p>
        </div>
        <span />
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold text-ink">Super admin sign in</h2>
          <p className="mt-1 text-sm text-slate-600">Enter your super admin username and password.</p>

          <label className="mt-8 block text-sm font-medium text-slate-700">
            Username
            <input name="username" value={form.username} onChange={update} required autoFocus
              autoComplete="username" className={fieldClass} />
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
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}

          <button type="submit" disabled={loading}
            className="mt-6 w-full rounded-md bg-tide px-4 py-2.5 text-sm font-semibold text-white hover:bg-tide-dark disabled:opacity-60">
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="mt-6 text-center text-sm text-slate-600">
            <Link to="/login" className="text-tide-dark hover:underline">Back to user sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}