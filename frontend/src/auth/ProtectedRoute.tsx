import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function ProtectedRoute() {
  const { isAuthenticated, isInitialising } = useAuth();
  const location = useLocation();

  if (isInitialising) {
    return (
      <div className="standalone-page">
        <section className="auth-card status-card" aria-live="polite">
          <div className="loading-spinner" />
          <h1>Restoring your session</h1>
          <p className="section-copy">Checking your OpticFlow credentials…</p>
        </section>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
