import {
  Activity,
  ClipboardPlus,
  FileOutput,
  FileSearch,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  UserRoundPlus
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { ApplicationRole } from "../api/types";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles?: readonly ApplicationRole[];
}

const navItems: readonly NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    to: "/patients/new",
    label: "Create Patient",
    icon: UserRoundPlus,
    roles: ["ADMIN", "CLINIC_STAFF"]
  },
  {
    to: "/cases/new",
    label: "Create Case",
    icon: ClipboardPlus,
    roles: ["ADMIN", "CLINIC_STAFF"]
  }
];

const plannedPageTitles = [
  { prefix: "/cases/", suffix: "/images", label: "Upload Images", icon: ImagePlus },
  { prefix: "/cases/", suffix: "/review", label: "Review Case", icon: FileSearch },
  { prefix: "/cases/", suffix: "/report", label: "Report", icon: FileOutput },
  { prefix: "/audit-logs", suffix: "", label: "Audit Logs", icon: Activity }
] as const;

function getPageTitle(pathname: string) {
  const matched = navItems.find((item) => pathname.startsWith(item.to));
  if (matched) {
    return matched.label;
  }
  return plannedPageTitles.find(
    (item) => pathname.startsWith(item.prefix) && pathname.endsWith(item.suffix)
  )?.label ?? "OpticFlow";
}

function formatRole(role: ApplicationRole, medicalRank: string | null) {
  if (medicalRank) {
    return medicalRank.replaceAll("_", " ");
  }
  return role.replaceAll("_", " ");
}

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const visibleNavItems = navItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.applicationRole))
  );

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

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
          {visibleNavItems.map((item) => {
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

        <div className="sidebar-user">
          <div>
            <strong>{user?.displayName}</strong>
            <span>{user ? formatRole(user.applicationRole, user.medicalRank) : ""}</span>
          </div>
          <button className="nav-link nav-button" onClick={handleLogout} type="button">
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="page-header">
          <div>
            <p className="eyebrow">MVP Frontend</p>
            <h2>{getPageTitle(location.pathname)}</h2>
          </div>
          <div className="header-actions">
            <div className="connection-chip">Live API</div>
            <div className="header-chip">Educational use only</div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
