import { createContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { AuthenticatedUser } from "../types/api";
import type { AppMode } from "../types/app";

/**
 * Phase 5.2 — Shared authentication contract.
 *
 * Mirrors the exact return shape of the previous `useAuth` hook so existing
 * consumers need no changes.
 */
export interface AuthContextValue {
  currentUser: AuthenticatedUser | null;
  mode: AppMode;
  setMode: Dispatch<SetStateAction<AppMode>>;
  handleLoginSuccess: (user: AuthenticatedUser) => void;
  handleLogout: () => void;
  isAuthenticated: boolean;
}

/**
 * `null` means "no provider above this component"; `useAuth` fails fast in
 * that case instead of silently returning an unauthenticated stub.
 */
export const AuthContext = createContext<AuthContextValue | null>(null);
