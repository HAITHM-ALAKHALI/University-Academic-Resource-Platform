import { useCallback, useRef, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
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
 * Phase 5.2 — Single owner of in-memory authentication state.
 *
 * The state, initialization order, and callbacks are moved verbatim from the
 * previous `useAuth` hook. Persistence stays in `authStorage`.
 *
 * `mode` is mirrored into a ref because `App` calls `setMode` during its own
 * render (the admin auth guard). While that state lived in `App` it was a
 * render-phase update to the same component; now that it lives in the provider
 * it must still be observable by the guard's immediate re-render. The ref makes
 * the read synchronous without changing any state transition.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [currentUser, setCurrentUser] = useState<AuthenticatedUser | null>(
    () => getUser(),
  );

  const [modeState, setModeState] = useState<AppMode>(() =>
    getAccessToken() && hasStoredUserRecord() ? "admin" : "student",
  );

  const modeRef = useRef<AppMode>(modeState);

  const setMode = useCallback<Dispatch<SetStateAction<AppMode>>>((value) => {
    const next =
      typeof value === "function"
        ? (value as (previous: AppMode) => AppMode)(modeRef.current)
        : value;

    modeRef.current = next;
    setModeState(next);
  }, []);

  const handleLoginSuccess = useCallback((user: AuthenticatedUser) => {
    // التوكن تم تخزينه مسبقاً في AdminLogin.tsx، هنا نحدّث بيانات المستخدم والواجهة
    setUser(user);
    setCurrentUser(user);
    setMode("admin");
  }, [setMode]);

  const handleLogout = useCallback(() => {
    // مسح التوكن وبيانات المستخدم بالكامل لمنع أي طلبات غير مصرحة
    clearAuthData();
    setCurrentUser(null);
    setMode("student");
  }, [setMode]);

  const value: AuthContextValue = {
    currentUser,
    get mode() {
      return modeRef.current;
    },
    setMode,
    handleLoginSuccess,
    handleLogout,
    isAuthenticated: !!currentUser && !!getAccessToken(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
