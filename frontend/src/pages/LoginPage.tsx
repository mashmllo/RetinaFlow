export function LoginPage() {
  return (
    <div className="standalone-page">
      <section className="auth-card">
        <p className="eyebrow">Role login</p>
        <h1>Sign in to OpticFlow</h1>
        <p className="section-copy">
          Start with a simple form first. Wire this into Spring Security and JWT once backend auth is ready.
        </p>

        <form className="form-grid">
          <label>
            <span>Email</span>
            <input defaultValue="clinic@example.com" type="email" />
          </label>
          <label>
            <span>Password</span>
            <input defaultValue="password" type="password" />
          </label>
          <label>
            <span>Role</span>
            <select defaultValue="CLINIC_STAFF">
              <option value="CLINIC_STAFF">Clinic Staff</option>
              <option value="REVIEWER">Reviewer</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <button className="primary-button" type="button">
            Sign in
          </button>
        </form>
      </section>
    </div>
  );
}
