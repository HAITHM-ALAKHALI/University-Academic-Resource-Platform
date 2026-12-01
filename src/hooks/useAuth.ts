import { useContext } from "react";
import { AuthContext } from "../contexts/authContext";
import type { AuthContextValue } from "../contexts/authContext";

/**
 * Phase 5.2 — Thin consumer for the shared authentication state.
 *
 * Keeps the original import path and return shape. All state lives in
 * `AuthProvider`; this hook performs no storage access of its own.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
