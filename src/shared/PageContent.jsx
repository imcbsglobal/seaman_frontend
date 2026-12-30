import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import LoadingState from "./LoadingState";

export default function PageContent() {
  const { pathname } = useLocation();
  const isDashboard = pathname === "/";
  return (
    <div className="relative min-h-0 flex-1">
      <main className={`h-full overflow-y-auto p-4 ${isDashboard ? "lg:p-3" : "lg:p-5"}`}>
        <Suspense key={pathname} fallback={<LoadingState />}>
          <Outlet />
        </Suspense>
      </main>
      <div className="page-loader" aria-hidden="true">
        <span className="seaman-loader" />
      </div>
    </div>
  );
}
