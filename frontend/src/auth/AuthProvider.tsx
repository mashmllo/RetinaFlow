import { useCallback, useEffect, useMemo, useState } from "react";
import { AUTH_TOKEN_KEY, authApi } from "../api/client";
import type { User } from "../api/types";
import { AuthContext } from "./AuthContext";
import type { AuthContextValue } from "./AuthContext";

const AUTH_USER_KEY = "opticflow.user";
const AUTH_EXPIRY_KEY = "opticflow.expiresAt";

interface StoredSession {
  user: User | null;
  hasUsableToken: boolean;
}

function readStoredSession(): StoredSession {
  const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
  const expiresAt = window.localStorage.getItem(AUTH_EXPIRY_KEY);
  const rawUser = window.localStorage.getItem(AUTH_USER_KEY);

  if (!token || !expiresAt || !rawUser || Date.parse(expiresAt) <= Date.now()) {
    return { user: null, hasUsableToken: false };
  }

  try {
    return { user: JSON.parse(rawUser) as User, hasUsableToken: true };
  } catch {
    return { user: null, hasUsableToken: false };
  }
}

function clearStoredSession() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  window.localStorage.removeItem(AUTH_USER_KEY);
  window.localStorage.removeItem(AUTH_EXPIRY_KEY);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [storedSession] = useState(readStoredSession);
  const [user, setUser] = useState<User | null>(storedSession.user);
  const [isInitialising, setIsInitialising] = useState(storedSession.hasUsableToken);

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
    setIsInitialising(false);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener("opticflow:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("opticflow:unauthorized", handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    if (!storedSession.hasUsableToken) {
      clearStoredSession();
      return;
    }

    let active = true;
    authApi
      .me()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
          window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
        }
      })
      .catch(() => {
        if (active) {
          logout();
        }
      })
      .finally(() => {
        if (active) {
          setIsInitialising(false);
        }
      });

    return () => {
      active = false;
    };
  }, [logout, storedSession.hasUsableToken]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    window.localStorage.setItem(AUTH_TOKEN_KEY, result.accessToken);
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(result.user));
    window.localStorage.setItem(AUTH_EXPIRY_KEY, result.expiresAt);
    setUser(result.user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitialising,
      login,
      logout
    }),
    [isInitialising, login, logout, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
