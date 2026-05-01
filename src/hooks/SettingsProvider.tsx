import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { UserSettings } from '../types';
import { DEFAULT_SETTINGS, loadSettings, sanitizeSettings, saveSettings } from '../storage/settings';
import { SettingsContext, type SettingsContextValue } from './settingsContext';

interface ProviderProps {
  children: ReactNode;
}

export function SettingsProvider({ children }: ProviderProps) {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());

  const update = useCallback((next: UserSettings | ((s: UserSettings) => UserSettings)) => {
    setSettings(prev => {
      const value = sanitizeSettings(
        typeof next === 'function' ? (next as (s: UserSettings) => UserSettings)(prev) : next,
      );
      saveSettings(value);
      return value;
    });
  }, []);

  const reset = useCallback(() => {
    saveSettings(DEFAULT_SETTINGS);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  // Apply dark-mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark =
        settings.darkMode === 'dark' ||
        (settings.darkMode === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
    };
    apply();
    if (settings.darkMode === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [settings.darkMode]);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, update, reset }),
    [settings, update, reset],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
