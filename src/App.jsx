import { Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./features/auth/AuthContext";
import { ToastProvider } from "./context/ToastContext.jsx";
import LoginPage from "./features/auth/LoginPage";
import SuperAdminLoginPage from "./features/auth/SuperAdminLoginPage";
import DashboardLayout from "./features/dashboard/DashboardLayout";
import HomePage from "./features/dashboard/HomePage";
import SuperAdminLayout from "./features/superadmin/SuperAdminLayout";
import UsersPage from "./features/superadmin/UsersPage";
import { routes_extended } from "./features/registry";
import ProfilePage from "./features/profile/ProfilePage";

function AppRoutes() {
  const { session, isInitialized } = useAuth();
  const isSuper = session?.user?.role === "superadmin";
  const home = isSuper ? "/suser" : "/";

  // Show loading state while initializing session
  if (!isInitialized) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading…</div>;
  }

  return (
    <Suspense fallback={<p className="p-10 text-sm text-slate-500">Loading…</p>}>
      <Routes>
        <Route path="/login" element={session ? <Navigate to={home} replace /> : <LoginPage />} />
        <Route path="/login/suser" element={session ? <Navigate to={home} replace /> : <SuperAdminLoginPage />} />

        <Route
          path="/suser"
          element={isSuper ? <SuperAdminLayout /> : <Navigate to={session ? "/" : "/login/suser"} replace />}
        >
          <Route index element={<UsersPage />} />
        </Route>

        <Route
          path="/"
          element={
            !session ? (
              <Navigate to="/login" replace />
            ) : isSuper ? (
              <Navigate to="/suser" replace />
            ) : (
              <DashboardLayout />
            )
          }
        >
          <Route index element={<HomePage />} />
          <Route path="profile" element={<ProfilePage />} />
          {routes_extended.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
        </Route>
        <Route path="*" element={<Navigate to={session ? "/" : "/login"} replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}