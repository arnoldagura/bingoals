"use client";

import { ReactNode, useEffect, useState } from "react";
import { THEMES, DEFAULT_THEME_ID, getThemeById } from "@/lib/constants";

const STORAGE_KEY = "bingoals-theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load and apply theme on mount
    const stored = localStorage.getItem(STORAGE_KEY);
    const themeId = stored && THEMES.some((t) => t.id === stored) ? stored : DEFAULT_THEME_ID;
    const theme = getThemeById(themeId);
    const root = document.documentElement;

    // Apply CSS variables
    root.style.setProperty("--theme-primary", theme.primary);
    root.style.setProperty("--theme-accent", theme.accent);
    root.style.setProperty("--theme-background", theme.background);
    root.style.setProperty("--theme-foreground", theme.foreground);
    root.style.setProperty("--theme-card", theme.card);
    root.style.setProperty("--theme-border", theme.border);
    root.style.setProperty("--theme-muted", theme.muted);

    // Set dark mode class
    if (theme.isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    setIsLoaded(true);
  }, []);

  // Prevent flash of unstyled content
  if (!isLoaded) {
    return null;
  }

  return <>{children}</>;
}
