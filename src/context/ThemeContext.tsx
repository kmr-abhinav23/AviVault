import React, { createContext, useContext, useState, useEffect } from 'react';
import type { AppSettings } from '../services/types';
import { api } from '../services/api';

interface ThemeContextType {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  layoutMode: 'grid' | 'list' | 'compact';
  setLayoutMode: (mode: 'grid' | 'list' | 'compact') => void;
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => Promise<void>;
}

const defaultSettings: AppSettings = {
  theme: 'system',
  layout_mode: 'grid',
  default_tab: 'dashboard',
  confirm_destructive: true,
  widgets: {
    favorites: true,
    pinned: true,
    recent: true,
    quick_actions: true,
    stats: true,
    activity: true,
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);

  useEffect(() => {
    api.getSettings().then(s => setSettings(s)).catch(() => {});
  }, []);

  const theme = settings.theme;
  const layoutMode = settings.layout_mode;

  useEffect(() => {
    const root = document.documentElement;
    const applyDark = (isDark: boolean) => {
      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (theme === 'dark') {
      applyDark(true);
    } else if (theme === 'light') {
      applyDark(false);
    } else {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyDark(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => applyDark(e.matches);
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [theme]);

  const updateSettings = async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    try {
      await api.updateSettings(newSettings);
    } catch (err) {
      console.error('Failed to persist settings:', err);
    }
  };

  const setTheme = (t: 'light' | 'dark' | 'system') => updateSettings({ theme: t });
  const setLayoutMode = (m: 'grid' | 'list' | 'compact') => updateSettings({ layout_mode: m });

  return (
    <ThemeContext.Provider value={{ theme, setTheme, layoutMode, setLayoutMode, settings, updateSettings }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};
