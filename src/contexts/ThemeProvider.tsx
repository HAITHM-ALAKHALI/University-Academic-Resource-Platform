import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  SYSTEM_DARK_QUERY,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  applyTheme,
  getSystemPrefersDark,
  isThemePreference,
  readStoredTheme,
  resolveTheme,
  storeTheme,
  type ThemePreference,
} from "../services/theme";
import { ThemeContext } from "./themeContext";
import type { ThemeContextValue } from "./themeContext";

interface ThemeProviderProps {
  children: ReactNode;
}

/**
 * Single runtime source of truth for the theme.
 *
 * - Initial preference comes from guarded storage; the OS flag is the
 *   fallback, and light is the final fallback inside `resolveTheme`.
 * - The provider is the only runtime writer of `data-theme` / `color-scheme`
 *   (via `applyTheme`) and of the `theme-color` meta tag.
 * - An explicit choice is persisted; OS changes are ignored while an explicit
 *   preference exists.
 * - `storage` events keep other tabs in sync, without writing back.
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreference] = useState<ThemePreference | null>(() =>
    readStoredTheme(),
  );
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean | null>(
    () => getSystemPrefersDark(),
  );

  const theme = resolveTheme(preference, systemPrefersDark);

  // Derived DOM output: attribute, colour scheme and browser chrome.
  useEffect(() => {
    applyTheme(theme);

    try {
      const meta = document.querySelector('meta[name="theme-color"]');
      meta?.setAttribute("content", THEME_COLORS[theme]);
    } catch {
      // Metadata is cosmetic; never let it break rendering.
    }
  }, [theme]);

  // Follow OS changes while no explicit preference is stored.
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    let query: MediaQueryList;
    try {
      query = window.matchMedia(SYSTEM_DARK_QUERY);
    } catch {
      return;
    }

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", handleChange);
      return () => query.removeEventListener("change", handleChange);
    }

    // Safari < 14 fallback.
    query.addListener(handleChange);
    return () => query.removeListener(handleChange);
  }, []);

  // Cross-tab synchronisation. Never echoes a write back to storage.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;

      setPreference(
        isThemePreference(event.newValue) ? event.newValue : null,
      );
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setTheme = useCallback((next: ThemePreference) => {
    storeTheme(next);
    setPreference(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, preference, setTheme, toggleTheme }),
    [theme, preference, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export default ThemeProvider;
