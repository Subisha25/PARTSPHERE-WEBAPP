import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { ApiResponse } from '../types';
import {
  buildThemeCssVariables,
  DEFAULT_THEME,
  LEGACY_THEME_STORAGE_KEY,
  sanitizeTheme,
  THEME_PRESETS,
  THEME_STORAGE_KEY,
  type AppTheme,
  type ThemePreset,
} from './tokens';

export type { AppTheme, ThemePreset };
export { DEFAULT_THEME, THEME_PRESETS };

function readCachedTheme(): AppTheme {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      return sanitizeTheme(JSON.parse(raw) as Partial<AppTheme>);
    }
    const legacy = localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as { primary_color?: string; accent_color?: string };
      return sanitizeTheme({
        ...DEFAULT_THEME,
        primary_color: parsed.primary_color,
        secondary_color: parsed.accent_color,
        heading_color: parsed.primary_color,
        text_primary: parsed.primary_color,
        sidebar_bg: parsed.primary_color,
        header_bg: parsed.primary_color,
        link_color: parsed.accent_color,
      });
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_THEME;
}

export function applyThemeTokensToDocument(theme: AppTheme, persist = true): void {
  const clean = sanitizeTheme(theme);
  const vars = buildThemeCssVariables(clean);
  const root = document.documentElement;
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }
}

interface ThemeContextValue {
  theme: AppTheme;
  presets: ThemePreset[];
  applyTheme: (next: Partial<AppTheme>) => void;
  previewTheme: (next: Partial<AppTheme>) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  presets: THEME_PRESETS,
  applyTheme: () => undefined,
  previewTheme: () => undefined,
  resetTheme: () => undefined,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(() => {
    const initial = readCachedTheme();
    applyThemeTokensToDocument(initial, false);
    return initial;
  });

  const applyTheme = useCallback((next: Partial<AppTheme>) => {
    setTheme((prev) => {
      const merged = sanitizeTheme({ ...prev, ...next });
      applyThemeTokensToDocument(merged, true);
      return merged;
    });
  }, []);

  const previewTheme = useCallback((next: Partial<AppTheme>) => {
    const merged = sanitizeTheme({ ...readCachedTheme(), ...next });
    applyThemeTokensToDocument(merged, false);
  }, []);

  const resetTheme = useCallback(() => {
    setTheme(DEFAULT_THEME);
    applyThemeTokensToDocument(DEFAULT_THEME, true);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<{ primary_color?: string; accent_color?: string }>>('/theme')
      .then((res) => {
        if (!active) return;
        const t = res.data.data;
        if (!t?.primary_color && !t?.accent_color) return;
        const hasFullLocal = Boolean(localStorage.getItem(THEME_STORAGE_KEY));
        if (hasFullLocal) {
          // Keep full custom palette cached locally; ensure tokens stay applied
          const local = readCachedTheme();
          setTheme(local);
          applyThemeTokensToDocument(local, false);
        } else {
          const merged = sanitizeTheme({
            ...DEFAULT_THEME,
            primary_color: t.primary_color,
            secondary_color: t.accent_color,
            heading_color: t.primary_color,
            text_primary: t.primary_color,
            header_bg: t.primary_color,
            sidebar_bg: t.primary_color,
            link_color: t.accent_color,
          });
          setTheme(merged);
          applyThemeTokensToDocument(merged, true);
        }
      })
      .catch(() => {
        // Keep cached or default theme
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, presets: THEME_PRESETS, applyTheme, previewTheme, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
