/**
 * Pure theme resolution.
 *
 * No DOM access in the resolver itself, so it can be unit-tested in Node.
 * Browser storage and `matchMedia` access is isolated in guarded helpers at
 * the bottom of this module; the application wiring (provider + pre-paint
 * script) is intentionally not part of R1.
 */

export const THEME_STORAGE_KEY = "theme";
export const SYSTEM_DARK_QUERY = "(prefers-color-scheme: dark)";

/** Browser chrome colours, mirroring `--canvas` in `src/index.css`. */
export const THEME_COLORS: Record<"light" | "dark", string> = {
  light: "#f4f0e6",
  dark: "#14140f",
};

export type ThemePreference = "light" | "dark";
export type ResolvedTheme = ThemePreference;

/** Narrowing guard for values coming from storage or callers. */
export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark";
}

/**
 * Resolves the effective theme.
 *
 * - An explicit `light`/`dark` preference always wins.
 * - Missing or malformed preference falls back to the system flag.
 * - Unknown system preference (`null`/`undefined`) defaults to light.
 */
export function resolveTheme(
  stored: unknown,
  systemPrefersDark: boolean | null | undefined,
): ResolvedTheme {
  if (isThemePreference(stored)) return stored;
  return systemPrefersDark === true ? "dark" : "light";
}

/** Minimal storage surface, so tests can pass an in-memory fake. */
export type ThemeStorage = Pick<Storage, "getItem" | "setItem">;

function getDefaultStorage(): ThemeStorage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Reads the stored preference. Returns `null` for a missing, malformed, or
 * unreadable value (private mode, disabled storage, quota errors).
 */
export function readStoredTheme(
  storage: ThemeStorage | null = getDefaultStorage(),
): ThemePreference | null {
  if (!storage) return null;

  try {
    const value = storage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Persists an explicit preference. Returns `false` when storage is unavailable
 * or rejects the write; the caller still keeps the in-memory value.
 */
export function storeTheme(
  theme: ThemePreference,
  storage: ThemeStorage | null = getDefaultStorage(),
): boolean {
  if (!storage) return false;

  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

/**
 * Minimal document-root surface. `document.documentElement` satisfies it, and
 * tests can pass a plain object.
 */
export interface ThemeDocumentRoot {
  dataset: { theme?: string };
  style: { colorScheme: string };
}

function getDocumentRoot(): ThemeDocumentRoot | null {
  try {
    if (typeof document === "undefined") return null;
    return document.documentElement;
  } catch {
    return null;
  }
}

/**
 * The single runtime writer for the theme on the DOM. The React provider is
 * its only caller, so `data-theme` and `color-scheme` stay derived outputs of
 * the in-memory preference.
 */
export function applyTheme(
  theme: ResolvedTheme,
  root: ThemeDocumentRoot | null = getDocumentRoot(),
): void {
  if (!root) return;

  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

/** Minimal media-query surface, so tests can pass a fake. */
export interface MediaQueryLike {
  matches: boolean;
}

/**
 * Reads the OS colour-scheme preference.
 *
 * Returns `null` when the API is unavailable, so the resolver can default to
 * light instead of guessing. A caller may pass an existing `MediaQueryList`.
 */
export function getSystemPrefersDark(
  media?: MediaQueryLike | null,
): boolean | null {
  if (media) return media.matches;

  try {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return null;
    }
    return window.matchMedia(SYSTEM_DARK_QUERY).matches;
  } catch {
    return null;
  }
}
