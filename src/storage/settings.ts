import type { UserSettings } from '../types';

const KEY = 'primal-rescue:settings:v1';

export const DEFAULT_SETTINGS: UserSettings = {
  workDays: ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
  shiftStart: '22:00',
  shiftEnd: '06:30',
  commuteMinutes: 20,
  targetSleepStart: '07:00',
  targetWakeTime: '17:00',
  gymTargetTime: '19:00',
  techFreeGoalMinutes: 15,
  movementPhase: 1,
  reminderPreferences: {
    afterWaking: '17:30',
    midShift: '02:00',
    beforeSleep: '07:00',
  },
  tonePreferences: {
    spiritual_calm: 1,
    motivational: 1,
    pushy_respectful: 1,
    cute_kind: 1,
    humorous: 1,
  },
  darkMode: 'system',
  foodRules: {
    avoidJunk: true,
    waterTarget: true,
    proteinTarget: true,
    fruitTarget: true,
    vegetableTarget: true,
  },
};

export function loadSettings(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    // Merge to avoid breaking when new fields are added.
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  window.localStorage.setItem(KEY, JSON.stringify(settings));
}

export function resetSettings(): void {
  window.localStorage.removeItem(KEY);
}
