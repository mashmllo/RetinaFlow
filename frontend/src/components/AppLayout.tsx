import {
  Activity,
  ClipboardPlus,
  FileOutput,
  FileSearch,
  ImagePlus,
  LayoutDashboard,
  LogIn,
  UserRoundPlus
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/patients/new", label: "Create Patient", icon: UserRoundPlus },
  { to: "/cases/new", label: "Create Case", icon: ClipboardPlus },
  { to: "/cases/C-0001/images", label: "Upload Images", icon: ImagePlus },
  { to: "/cases/C-0001/review", label: "Review Case", icon: FileSearch },
  { to: "/cases/C-0001/report", label: "Report", icon: FileOutput },
  { to: "/audit-logs", label: "Audit Logs", icon: Activity },
  { to: "/login", label: "Login", icon: LogIn }
] as const;

function getPageTitle(pathname: string) {
  const matched = navItems.find((item) => pathname.startsWith(item.to.replace("C-0001", "")));
  return matched?.label ?? "OpticFlow";
}

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <div className="brand-block">
          <p className="brand-kicker">OpticFlow</p>
          <h1>Glaucoma workflow starter</h1>
          <p className="brand-copy">
            Clinical-style screening intake, review, referral, and audit-ready case tracking.
          </p>
        </div>

        <nav className="nav-list" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
                to={item.to}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      <main className="main-panel">
        <header className="page-header">
          <div>
            <p className="eyebrow">MVP Frontend</p>
            <h2>{getPageTitle(location.pathname)}</h2>
          </div>
          <div className="header-chip">Educational use only</div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
