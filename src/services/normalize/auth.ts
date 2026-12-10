import type { AuthenticatedUser } from "../../types/api";

/**
 * Authentication wire types and normalization.
 *
 * The backend returns the authenticated user as
 * `{ user_id, full_name, email, role_id }`. Older frontend builds stored the
 * same object under `localStorage.auth_user`, while a previous `id`/`status`
 * shape was never actually produced by the API. Both `user_id` and the legacy
 * `id` alias are accepted so existing sessions keep working.
 *
 * The canonical `AuthenticatedUser` lives in `types/api.ts`; this module only
 * describes the wire payload and maps it to that canonical model.
 */

export interface AuthenticatedUserWire {
  user_id?: number;
  /** Legacy alias; never sent by the current backend. */
  id?: number;
  full_name?: string;
  /** Legacy alias; never sent by the current backend. */
  name?: string;
  email?: string;
  role_id?: number;
  status?: string;
  token?: string;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Maps a login/stored user payload to the canonical model.
 *
 * Returns `null` when the record cannot be trusted. `role_id` is required on
 * purpose: defaulting it would silently grant an unknown role (role `0` is the
 * backend's super-admin role).
 */
export function normalizeAuthenticatedUser(
  wire: AuthenticatedUserWire | null | undefined,
): AuthenticatedUser | null {
  if (!wire || typeof wire !== "object") return null;

  const userId = wire.user_id ?? wire.id;
  if (!isFiniteNumber(userId) || userId <= 0) return null;
  if (!isFiniteNumber(wire.role_id)) return null;
  if (typeof wire.email !== "string" || wire.email.trim() === "") return null;

  return {
    user_id: userId,
    full_name: (wire.full_name ?? wire.name ?? "").trim(),
    email: wire.email,
    role_id: wire.role_id,
  };
}

/**
 * Payload returned by `POST /api/login`, covering both the success and failure
 * shapes so the caller can classify the response.
 */
export interface LoginResponseWire {
  status?: boolean;
  message?: string;
  access_token?: string | null;
  token_type?: string;
  expires_in?: number;
  user?: AuthenticatedUserWire | null;
}

/**
 * Classification of a login response:
 * - `success`: a usable token **and** a normalized user.
 * - `invalid`: a success-like response that cannot produce an authenticated
 *   user (missing token or malformed user). The backend success message must
 *   not be shown as an error in this case.
 * - `rejected`: a genuine backend authentication failure.
 */
export type LoginOutcome =
  | {
      kind: "success";
      user: AuthenticatedUser;
      accessToken: string;
      expiresIn?: number;
    }
  | { kind: "invalid"; backendMessage?: string }
  | { kind: "rejected"; backendMessage?: string };

/** Classifies a login response without producing UI strings. */
export function interpretLoginResponse(
  response: LoginResponseWire | null | undefined,
): LoginOutcome {
  const backendMessage =
    typeof response?.message === "string" ? response.message : undefined;

  if (!response || response.status !== true) {
    return { kind: "rejected", backendMessage };
  }

  const accessToken =
    typeof response.access_token === "string"
      ? response.access_token.trim()
      : "";

  if (!accessToken) {
    return { kind: "invalid", backendMessage };
  }

  const user = normalizeAuthenticatedUser(response.user);
  if (!user) {
    return { kind: "invalid", backendMessage };
  }

  const expiresIn =
    typeof response.expires_in === "number" &&
    Number.isFinite(response.expires_in)
      ? response.expires_in
      : undefined;

  return { kind: "success", user, accessToken, expiresIn };
}
