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
  root.style.setProperty('--ps-accent', t.accent_color);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<AppTheme>(DEFAULT_THEME);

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
        setTheme(t);
        setCssVariables(t);
      })
      .catch(() => {
        setCssVariables(DEFAULT_THEME);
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
