import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("staff@opticflow.local");
  const [password, setPassword] = useState("demo-password");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      const destination = (location.state as { from?: string } | null)?.from ?? "/dashboard";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to sign in with those credentials."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="standalone-page">
      <section className="auth-card">
        <p className="eyebrow">Role login</p>
        <h1>Sign in to OpticFlow</h1>
        <p className="section-copy">
          Use one of the seeded local accounts to enter the role-aware workflow.
        </p>

        {error && <div className="alert alert-error" role="alert">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <input
              autoComplete="username"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label>
            <span>Password</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button className="primary-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="demo-account-list">
          <span>Demo account shortcuts</span>
          <div>
            <button type="button" onClick={() => setEmail("staff@opticflow.local")}>Clinic Staff</button>
            <button type="button" onClick={() => setEmail("mo@opticflow.local")}>Medical Officer</button>
            <button type="button" onClick={() => setEmail("consultant@opticflow.local")}>Consultant</button>
          </div>
          <small>All local demo accounts use <code>demo-password</code>.</small>
        </div>
      </section>
    </div>
  );
}
