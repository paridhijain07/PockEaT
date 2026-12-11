import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '../types';

interface SettingsState {
  theme: ThemeMode;
  hasExplicitTheme: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

function getSystemTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: getSystemTheme(),
      hasExplicitTheme: false,
      setTheme: (theme) => set({ theme, hasExplicitTheme: true }),
      toggleTheme: () =>
        set({
          theme: get().theme === 'light' ? 'dark' : 'light',
          hasExplicitTheme: true,
        }),
    }),
    {
      name: 'pockeat-settings-v1',
      partialize: (state) => ({
        theme: state.theme,
        hasExplicitTheme: state.hasExplicitTheme,
      }),
    }
  )
);
