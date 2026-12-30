import { useToast } from "../../context/useToast";
import { useState } from "react";
import { Input, Button } from "../../components";
import { Link } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function SuperAdminLoginPage() {
  const { showToast } = useToast();
  const { superLogin } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await superLogin({ username: form.username.trim(), password: form.password });
      showToast("Signed in successfully", "success");
    } catch (err) {
      const message = err.message || "Sign in failed. Check your details and try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-tide via-tide-dark to-slate-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-white p-1.5">
            <img src="/seaman.jpeg" alt="SEAMAN Logo" className="h-9 w-auto" />
          </div>
          <span className="text-lg font-semibold tracking-tight">Seaman Shipping LLC</span>
        </div>
        <div>
          <h1 className="max-w-md text-5xl font-bold leading-tight tracking-tight">Super admin console.</h1>
          <p className="mt-4 max-w-md text-slate-100">Manage clients, licences and user access.</p>
        </div>
        <span className="text-xs text-slate-200">© {new Date().getFullYear()} Seaman Shipping LLC</span>
      </div>

      <div className="bg-gradient-to-br from-tide via-tide-dark to-slate-900 px-6 py-6 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-white p-1.5">
            <img src="/seaman.jpeg" alt="SEAMAN Logo" className="h-8 w-auto" />
          </span>
          <span className="text-base font-semibold">Seaman Shipping LLC</span>
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="relative w-full max-w-md ui-panel p-8">
          <div className="absolute inset-x-0 top-0 h-1 rounded-t-md bg-gradient-to-r from-ink-soft via-tide-dark to-tide" />
          <h2 className="text-2xl font-semibold text-ink">Super admin sign in</h2>
          <p className="mt-1 text-sm text-slate-600">Enter your super admin username and password.</p>

          <div className="mt-6 space-y-5">
            <Input
              label="Username"
              name="username"
              value={form.username}
              onChange={update}
              required
              autoFocus
              autoComplete="username"
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={update}
              required
              autoComplete="current-password"
              showPasswordToggle
            />
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}

          <Button type="submit" loading={loading} fullWidth className="mt-6">
            {loading ? "Signing in…" : "Sign in"}
          </Button>

          <p className="mt-6 text-center text-sm text-slate-600">
            <Link to="/login" className="text-tide-dark hover:underline">Back to user sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}