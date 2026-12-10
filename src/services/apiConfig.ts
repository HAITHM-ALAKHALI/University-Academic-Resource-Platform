/**
 * Pure API configuration resolution.
 *
 * Deliberately free of `import.meta.env` so the rules can be exercised by the
 * Node test runner; `services/config.ts` binds the resolved values to Vite.
 */

/** Local development default, used when `VITE_API_BASE_URL` is not provided. */
export const DEFAULT_DEV_API_BASE_URL = "http://127.0.0.1:8000/api";

const ABSOLUTE_HTTP_URL = /^https?:\/\//i;
const API_SUFFIX = /\/api$/i;

export function trimTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, "");
}

/**
 * True when `value` is an absolute, parseable http(s) URL.
 *
 * Used to decide whether an origin can safely be prefixed to a storage path.
 * A relative value (e.g. `/api`) is never treated as an origin.
 */
export function isAbsoluteHttpUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;

  const trimmed = value.trim();
  if (!ABSOLUTE_HTTP_URL.test(trimmed)) return false;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export interface ResolvedApiConfig {
  /** Canonical API base URL, always without a trailing slash. */
  apiBaseUrl: string;
  /**
   * Absolute origin used to build public file URLs.
   * `undefined` when it cannot be resolved safely, so callers must skip file
   * URLs instead of emitting one that points at the frontend origin.
   */
  apiOrigin: string | undefined;
  /** Non-fatal configuration problems, reported in development only. */
  warnings: string[];
}

/**
 * Resolves the API base URL and public file origin.
 *
 * Rules:
 * - The base URL is returned unchanged (minus trailing slashes); request
 *   behaviour is not altered by this function.
 * - `apiOrigin` is derived from the base URL only when it is absolute http(s).
 * - An explicit `VITE_API_ORIGIN` wins when it is absolute; otherwise it is
 *   ignored with a warning.
 * - A relative base URL yields `apiOrigin: undefined` unless an absolute
 *   origin was supplied explicitly.
 */
export function resolveApiConfig(
  rawBaseUrl?: string | null,
  rawOrigin?: string | null,
): ResolvedApiConfig {
  const warnings: string[] = [];

  const configuredBaseUrl = (rawBaseUrl ?? "").trim();
  const apiBaseUrl = trimTrailingSlashes(
    configuredBaseUrl || DEFAULT_DEV_API_BASE_URL,
  );
  const baseIsAbsolute = isAbsoluteHttpUrl(apiBaseUrl);

  if (configuredBaseUrl && !baseIsAbsolute) {
    warnings.push(
      "[config] VITE_API_BASE_URL is not an absolute http(s) URL; public file URLs are disabled because they cannot be resolved against the API origin. Set VITE_API_ORIGIN to an absolute origin to enable downloads.",
    );
  } else if (baseIsAbsolute && !API_SUFFIX.test(apiBaseUrl)) {
    warnings.push(
      '[config] VITE_API_BASE_URL does not end with "/api"; make sure it includes the API prefix.',
    );
  }

  const configuredOrigin = (rawOrigin ?? "").trim();
  let apiOrigin: string | undefined;

  if (configuredOrigin) {
    if (isAbsoluteHttpUrl(configuredOrigin)) {
      apiOrigin = trimTrailingSlashes(configuredOrigin);
    } else {
      warnings.push(
        "[config] VITE_API_ORIGIN is not an absolute http(s) URL; ignoring it.",
      );
    }
  }

  if (!apiOrigin && baseIsAbsolute) {
    const derived = trimTrailingSlashes(apiBaseUrl.replace(API_SUFFIX, ""));
    if (derived) {
      apiOrigin = derived;
    }
  }

  return { apiBaseUrl, apiOrigin, warnings };
}
