import { createContext } from 'react';
import type { UserSettings } from '../types';

export interface SettingsContextValue {
  settings: UserSettings;
  update: (next: UserSettings | ((s: UserSettings) => UserSettings)) => void;
  reset: () => void;
}

export const SettingsContext = createContext<SettingsContextValue | null>(null);
