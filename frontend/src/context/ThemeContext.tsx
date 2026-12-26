import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { ApiResponse } from '../types';

export interface AppTheme {
  primary_color: string;
  accent_color: string;
}

const DEFAULT_THEME: AppTheme = {
  primary_color: '#102A35',
  accent_color: '#147D72',
};

const STORAGE_KEY = 'partsphere_theme_cache';

function readCachedTheme(): AppTheme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<AppTheme>;
    if (typeof parsed.primary_color === 'string' && typeof parsed.accent_color === 'string') {
      return { primary_color: parsed.primary_color, accent_color: parsed.accent_color };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_THEME;
}

function darkenHex(hex: string, factor = 0.14): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - factor)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - factor)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(20, 125, 114, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface ThemeContextValue {
  theme: AppTheme;
  applyTheme: (next: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  applyTheme: () => undefined,
});

function setCssVariables(t: AppTheme) {
  const root = document.documentElement;
  root.style.setProperty('--color-petrol', t.primary_color);
  root.style.setProperty('--color-emerald', t.accent_color);
  root.style.setProperty('--ps-primary', t.primary_color);
  root.style.setProperty('--ps-primary-hover', darkenHex(t.primary_color, 0.15));
  root.style.setProperty('--ps-accent', t.accent_color);
  root.style.setProperty('--ps-accent-hover', darkenHex(t.accent_color, 0.15));
  root.style.setProperty('--ps-accent-soft', hexToRgba(t.accent_color, 0.12));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(t));
  } catch {
    // ignore storage errors
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(() => {
    const initial = readCachedTheme();
    setCssVariables(initial);
    return initial;
  });

  const applyTheme = useCallback((next: AppTheme) => {
    setTheme(next);
    setCssVariables(next);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<ApiResponse<AppTheme>>('/theme')
      .then((res) => {
        if (!active) return;
        const t = res.data.data;
        if (t?.primary_color && t?.accent_color) {
          setTheme(t);
          setCssVariables(t);
        }
      })
      .catch(() => {
        // Keep cached or default theme
      });
    return () => {
      active = false;
    };
  }, []);

  return <ThemeContext.Provider value={{ theme, applyTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
