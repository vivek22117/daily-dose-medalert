import { createContext, useContext } from "react";

export type Theme = "dark" | "light" | "system";

// Shared with the pre-paint script in index.html; keep both in sync.
export const THEME_STORAGE_KEY = "medalert-theme";

export type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export const ThemeProviderContext = createContext<
  ThemeProviderState | undefined
>(undefined);

export function useTheme() {
  const context = useContext(ThemeProviderContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
