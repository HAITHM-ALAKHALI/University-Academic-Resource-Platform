import { useContext } from "react";
import { ThemeContext } from "../contexts/themeContext";
import type { ThemeContextValue } from "../contexts/themeContext";

/**
 * Reads the shared theme state. Must be used below `ThemeProvider`.
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
}
