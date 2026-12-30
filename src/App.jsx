import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./features/auth/AuthContext";
import { ToastProvider } from "./context/ToastContext.jsx";
import DashboardLayout from "./features/dashboard/DashboardLayout";
import HomePage from "./features/dashboard/HomePage";
import { routes_extended } from "./features/registry";

const LoginPage = lazy(() => import("./features/auth/LoginPage"));
const SuperAdminLoginPage = lazy(() => import("./features/auth/SuperAdminLoginPage"));
const SuperAdminLayout = lazy(() => import("./features/superadmin/SuperAdminLayout"));
const UsersPage = lazy(() => import("./features/superadmin/UsersPage"));

function AppRoutes() {
  const { session, isInitialized } = useAuth();
  const isSuper = session?.user?.role === "superadmin";
  const home = isSuper ? "/suser" : "/";

  const startup = (
    <div className="startup-loader" role="status" aria-label="Loading Seaman Shipping">
      <span className="seaman-loader" />
    </div>
  );
  if (!isInitialized) return startup;

  return (
    <Suspense fallback={startup}>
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