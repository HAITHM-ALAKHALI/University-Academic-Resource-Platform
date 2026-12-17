import { createContext } from "react";
import type { ResolvedTheme, ThemePreference } from "../services/theme";

/**
 * Shared theme contract.
 *
 * `theme` is the resolved value currently applied to the document;
 * `preference` is the explicit user choice (or `null` when following the OS).
 */
export interface ThemeContextValue {
  theme: ResolvedTheme;
  preference: ThemePreference | null;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
}

/**
 * `null` means "no provider above this component"; `useTheme` fails fast
 * instead of silently returning a guessed theme.
 */
export const ThemeContext = createContext<ThemeContextValue | null>(null);
