import type { AuthenticatedUser } from "../types/api";
import {
  normalizeAuthenticatedUser,
  type AuthenticatedUserWire,
} from "./normalize/auth";

/**
 * Phase 5.1 — Centralized authentication persistence.
 *
 * Canonical keys
 *   - `access_token`    → JWT access token (Bearer)
 *   - `auth_user`       → serialized `AuthenticatedUser` (the `/login` `user` object)
 *   - `auth_expires_at` → access-token expiry, epoch milliseconds
 *
 * Legacy keys (read-only, kept for migration compatibility)
 *   - `token` → duplicate of `access_token` written by older builds
 *   - `user`  → duplicate of `auth_user` written by the inactive `authService`
 *
 * Migration policy
 *   - Canonical values always win: a legacy value is never written over an
 *     existing canonical value.
 *   - A legacy value is promoted to its canonical key only when the canonical
 *     key is missing or unreadable.
 *   - Legacy keys are never deleted by the read/migrate helpers. Only
 *     `clearAuthData()` removes them, which mirrors the pre-5.1 logout and
 *     401 cleanup behavior.
 *
 * Refresh constraint (Phase 5.3)
 *   The backend mounts `POST /api/refresh` behind `auth:api`, so an expired
 *   access token is rejected by middleware before the controller runs. The
 *   frontend must therefore refresh *before* expiry; `auth_expires_at` exists
 *   solely to make that proactive window observable. An unknown expiry means
 *   "let the server decide" — it is never treated as expired.
 */

/** Canonical token key. */
export const AUTH_TOKEN_STORAGE_KEY = "access_token";

/** Canonical user key. */
export const AUTH_USER_STORAGE_KEY = "auth_user";

/** Canonical access-token expiry key (epoch milliseconds). */
export const AUTH_EXPIRES_AT_STORAGE_KEY = "auth_expires_at";

/** Legacy duplicate of the token key. */
const LEGACY_TOKEN_STORAGE_KEY = "token";

/** Legacy duplicate of the user key. */
const LEGACY_USER_STORAGE_KEY = "user";

/**
 * localStorage can throw (disabled storage, quota, privacy modes), so every
 * access is guarded. Failures degrade to "no stored auth data".
 */
function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable — the caller still receives the in-memory value.
  }
}

function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage unavailable — nothing to remove.
  }
}

/**
 * Safely parses a stored user object. Returns `null` for missing, malformed,
 * or non-object JSON. No field-level validation is performed so that the
 * existing backend contract (`user_id`, `full_name`, `email`, `role_id`) is
 * preserved exactly as stored.
 */
function parseStoredUser(raw: string | null): AuthenticatedUser | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    return normalizeAuthenticatedUser(parsed as AuthenticatedUserWire);
  } catch {
    return null;
  }
}

/**
 * Returns the JWT access token.
 *
 * Prefers the canonical `access_token` key. If it is missing, a legacy `token`
 * value is promoted to the canonical key and returned.
 */
export function getAccessToken(): string | null {
  const canonical = readItem(AUTH_TOKEN_STORAGE_KEY);
  if (canonical) return canonical;

  const legacy = readItem(LEGACY_TOKEN_STORAGE_KEY);
  if (legacy) {
    writeItem(AUTH_TOKEN_STORAGE_KEY, legacy);
    return legacy;
  }

  return null;
}

/**
 * Returns the stored authenticated user.
 *
 * Prefers the canonical `auth_user` key. If it is missing or malformed, a valid
 * legacy `user` value is promoted to the canonical key and returned.
 */
export function getUser(): AuthenticatedUser | null {
  const canonical = parseStoredUser(readItem(AUTH_USER_STORAGE_KEY));
  if (canonical) return canonical;

  const legacy = parseStoredUser(readItem(LEGACY_USER_STORAGE_KEY));
  if (legacy) {
    writeItem(AUTH_USER_STORAGE_KEY, JSON.stringify(legacy));
    return legacy;
  }

  return null;
}

/**
 * True when a user record exists under the canonical or legacy key, even if its
 * contents are malformed. This is a read-only existence check: it never parses,
 * migrates, or mutates stored data.
 *
 * Used to preserve the pre-Phase-5.1 boot behavior where a token plus any stored
 * user record enters the admin guard flow, which then redirects to the login
 * screen when the user data cannot be used.
 */
export function hasStoredUserRecord(): boolean {
  return Boolean(
    readItem(AUTH_USER_STORAGE_KEY) || readItem(LEGACY_USER_STORAGE_KEY),
  );
}

/** Parses a stored epoch-millisecond value; `null` when absent or unusable. */
function parseExpiryMs(raw: string | null): number | null {
  if (raw === null) return null;

  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return null;

  return value;
}

/** Stored expiry only — never migrates or decodes. */
export function getStoredExpiryMs(): number | null {
  return parseExpiryMs(readItem(AUTH_EXPIRES_AT_STORAGE_KEY));
}

/**
 * Reads the `exp` claim (seconds → ms) from a JWT payload without verifying
 * the signature. Timing only: authorization remains the server's decision.
 * Returns `null` for opaque, truncated, or malformed tokens.
 */
export function decodeJwtExpiryMs(token: string | null): number | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length < 2 || !parts[1]) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));

    if (typeof payload !== "object" || payload === null) return null;

    const exp = (payload as { exp?: unknown }).exp;
    if (typeof exp !== "number" || !Number.isFinite(exp) || exp <= 0) return null;

    return exp * 1000;
  } catch {
    return null;
  }
}

/**
 * Stored expiry when present, otherwise the decoded token `exp`.
 * (Legacy tokens have no stored expiry; the JWT claim is the fallback.)
 */
export function getAccessTokenExpiryMs(): number | null {
  const stored = getStoredExpiryMs();
  if (stored !== null) return stored;

  return decodeJwtExpiryMs(getAccessToken());
}

/**
 * True only when expiry is known and already past. Unknown expiry is reported
 * as "not expired" so opaque/legacy tokens keep server-authoritative behavior.
 * `clockSkewMs` tolerates a client clock that runs slightly fast.
 */
export function isAccessTokenExpired(clockSkewMs = 0): boolean {
  const expiry = getAccessTokenExpiryMs();
  if (expiry === null) return false;

  return Date.now() >= expiry + clockSkewMs;
}

/** Persists only the authenticated user under the canonical key. */
export function setUser(user: AuthenticatedUser): void {
  writeItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
}

/**
 * Persists a successful login.
 *
 * Writes the canonical token/user pair and keeps the legacy `token` key in sync
 * so the pre-5.1 storage contract (and the inactive `ProtectedRoute`) keeps
 * working unchanged. The legacy `user` key is intentionally not written.
 *
 * `expiresInSeconds` is the backend's relative `expires_in`; it is preferred
 * over the token's absolute `exp` claim so client clock skew cannot misdate the
 * session. When neither source is usable the expiry key is removed rather than
 * left holding a value from a previous session.
 */
export function setAuthData(
  token: string,
  user: AuthenticatedUser,
  expiresInSeconds?: number,
): void {
  writeItem(AUTH_TOKEN_STORAGE_KEY, token);
  writeItem(LEGACY_TOKEN_STORAGE_KEY, token);

  const expiryMs =
    typeof expiresInSeconds === "number" &&
    Number.isFinite(expiresInSeconds) &&
    expiresInSeconds > 0
      ? Date.now() + expiresInSeconds * 1000
      : decodeJwtExpiryMs(token);

  if (expiryMs !== null) {
    writeItem(AUTH_EXPIRES_AT_STORAGE_KEY, String(expiryMs));
  } else {
    removeItem(AUTH_EXPIRES_AT_STORAGE_KEY);
  }

  setUser(user);
}

/**
 * Removes every authentication key (canonical and legacy).
 *
 * Matches the previous logout (3 keys) and 401 (4 keys) cleanup; the union is
 * used so no stale credential survives either path. `auth_expires_at` is
 * included so an expired timestamp can never outlive its token.
 */
export function clearAuthData(): void {
  removeItem(AUTH_TOKEN_STORAGE_KEY);
  removeItem(LEGACY_TOKEN_STORAGE_KEY);
  removeItem(AUTH_USER_STORAGE_KEY);
  removeItem(LEGACY_USER_STORAGE_KEY);
  removeItem(AUTH_EXPIRES_AT_STORAGE_KEY);
}

/** True when both a token and a user object are stored. */
export function isAuthenticated(): boolean {
  return getAccessToken() !== null && getUser() !== null;
}
