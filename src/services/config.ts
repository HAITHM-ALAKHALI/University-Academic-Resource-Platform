/**
 * Centralized runtime configuration for the API layer.
 *
 * `VITE_API_BASE_URL` is the single source of truth for the API location and
 * must include the `/api` prefix (e.g. `https://api.example.edu/api`).
 *
 * `VITE_API_ORIGIN` is optional. It only needs to be set when Laravel's public
 * file storage is served from a different origin than the API (CDN, separate
 * file host). When it is absent, the origin is derived from the API base URL
 * by removing the trailing `/api` segment.
 *
 * A relative base URL (e.g. `/api` behind a dev proxy) cannot be resolved to an
 * absolute origin, so `API_ORIGIN` is `undefined` in that case and callers must
 * skip public file URLs rather than emit one that points at the frontend.
 *
 * Only `VITE_*` variables are exposed to the browser bundle. Never place
 * secrets in these variables.
 */

import { resolveApiConfig } from "./apiConfig";

const { apiBaseUrl, apiOrigin, warnings } = resolveApiConfig(
  import.meta.env.VITE_API_BASE_URL,
  import.meta.env.VITE_API_ORIGIN,
);

/** Canonical API base URL (always without a trailing slash). */
export const API_BASE_URL = apiBaseUrl;

/**
 * Absolute origin used to build public file URLs (`/storage/...`).
 *
 * `undefined` when the API base URL is relative and no absolute
 * `VITE_API_ORIGIN` was provided.
 */
export const API_ORIGIN = apiOrigin;

if (import.meta.env.DEV) {
  for (const warning of warnings) {
    console.warn(warning);
  }
}
