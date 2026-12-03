import { useCallback, useState } from "react";
import type { ReactNode } from "react";
import type { AuthenticatedUser } from "../types/api";
import type { AppMode } from "../types/app";
import {
  clearAuthData,
  getAccessToken,
  getUser,
  hasStoredUserRecord,
  setUser,
} from "../services/authStorage";
import { AuthContext } from "./authContext";
import type { AuthContextValue } from "./authContext";

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Phase 5.2.1 — Single owner of in-memory authentication state.
 *
 * The state, initialization order, and callbacks are moved verbatim from the
 * previous `useAuth` hook. Persistence stays in `authStorage`.
 *
 * `setMode` must never be called during a component's render: `App` derives the
 * admin login guard from `mode`/`isAuthenticated` instead of writing state
 * mid-render, so plain React state is safe here.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(
    () => getUser(),
  );

  const [mode, setMode] = useState<AppMode>(() =>
    getAccessToken() && hasStoredUserRecord() ? "admin" : "student",
  );

  const handleLoginSuccess = useCallback((user: AuthenticatedUser) => {
    // التوكن تم تخزينه مسبقاً في AdminLogin.tsx، هنا نحدّث بيانات المستخدم والواجهة
    setUser(user);
    setCurrentUser(user);
    setMode("admin");
  }, []);

  const handleLogout = useCallback(() => {
    // مسح التوكن وبيانات المستخدم بالكامل لمنع أي طلبات غير مصرحة
    clearAuthData();
    setCurrentUser(null);
    setMode("student");
  }, []);

  const value: AuthContextValue = {
    currentUser,
    mode,
    setMode,
    handleLoginSuccess,
    handleLogout,
    isAuthenticated: !!currentUser && !!getAccessToken(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
