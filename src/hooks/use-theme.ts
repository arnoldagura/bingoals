"use client";

import { useState, useEffect, useCallback } from "react";
import { Theme, THEMES, DEFAULT_THEME_ID, getThemeById } from "@/lib/constants";

const STORAGE_KEY = "bingoals-theme";

export function useTheme() {
  const [themeId, setThemeId] = useState<string>(DEFAULT_THEME_ID);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load theme from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && THEMES.some((t) => t.id === stored)) {
      setThemeId(stored);
    }
    setIsLoaded(true);
  }, []);

  // Apply theme CSS variables when theme changes
  useEffect(() => {
    if (!isLoaded) return;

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

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, themeId);
  }, [themeId, isLoaded]);

  const setTheme = useCallback((id: string) => {
    if (THEMES.some((t) => t.id === id)) {
      setThemeId(id);
    }
  }, []);

  const currentTheme = getThemeById(themeId);

  return {
    themeId,
    theme: currentTheme,
    themes: THEMES,
    setTheme,
    isLoaded,
  };
}
