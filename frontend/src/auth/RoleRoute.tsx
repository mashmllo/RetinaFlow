import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { ApplicationRole } from "../api/types";
import { useAuth } from "./AuthContext";

export function RoleRoute({
  allowedRoles,
  children
}: {
  allowedRoles: ApplicationRole[];
  children: ReactNode;
}) {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.applicationRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
