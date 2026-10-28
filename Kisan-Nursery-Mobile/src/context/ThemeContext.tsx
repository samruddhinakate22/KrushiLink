import React, { createContext, useContext, useState, ReactNode } from 'react';

export type AppTheme = 'light' | 'dark';

export interface ThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceHover: string;
  card: string;
  cardBorder: string;
  border: string;
  borderLight: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryText: string;
  accent: string;
  accentLight: string;
  success: string;
  warning: string;
  danger: string;
  inputBackground: string;
  inputBorder: string;
  navBackground: string;
  navBorder: string;
  badgeBg: string;
}

export const lightPalette: ThemeColors = {
  isDark: false,
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceSecondary: '#f1f5f9',
  surfaceHover: '#e2e8f0',
  card: '#ffffff',
  cardBorder: '#e2e8f0',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  text: '#0f172a',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  primary: '#15803d',
  primaryDark: '#166534',
  primaryLight: '#dcfce7',
  primaryText: '#15803d',
  accent: '#f59e0b',
  accentLight: '#fef3c7',
  success: '#16a34a',
  warning: '#d97706',
  danger: '#dc2626',
  inputBackground: '#f8fafc',
  inputBorder: '#cbd5e1',
  navBackground: '#ffffff',
  navBorder: '#e2e8f0',
  badgeBg: '#e2e8f0',
};

export const darkPalette: ThemeColors = {
  isDark: true,
  background: '#090d16',
  surface: '#111827',
  surfaceSecondary: '#1f2937',
  surfaceHover: '#374151',
  card: '#131d2e',
  cardBorder: '#1f2d44',
  border: '#1f2d44',
  borderLight: '#192336',
  text: '#f9fafb',
  textSecondary: '#9ca3af',
  textMuted: '#6b7280',
  primary: '#22c55e',
  primaryDark: '#16a34a',
  primaryLight: '#064e3b',
  primaryText: '#4ade80',
  accent: '#fbbf24',
  accentLight: '#78350f',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  inputBackground: '#0b1120',
  inputBorder: '#334155',
  navBackground: '#0b1120',
  navBorder: '#1e293b',
  badgeBg: '#1e293b',
};

export interface ThemeContextType {
  theme: AppTheme;
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>('light');

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);
  };

  const isDark = theme === 'dark';
  const colors = isDark ? darkPalette : lightPalette;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        colors,
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    // Provide a safe fallback if used outside provider
    return {
      theme: 'light',
      isDark: false,
      colors: lightPalette,
      toggleTheme: () => {},
      setTheme: () => {},
    };
  }
  return context;
}
