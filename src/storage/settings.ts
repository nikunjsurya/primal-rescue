import type { ToneStyle, UserSettings, Weekday } from '../types';

const KEY = 'primal-rescue:settings:v1';

const WEEKDAYS: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

const TONES: ToneStyle[] = [
  'spiritual_calm',
  'motivational',
  'pushy_respectful',
  'cute_kind',
  'humorous',
];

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

function numberInRange(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function nullableTime(value: unknown, fallback: string | null): string | null {
  if (value === null) return null;
  return isTime(value) ? value : fallback;
}

export function sanitizeSettings(input: unknown): UserSettings {
  const source = isRecord(input) ? input : {};
  const defaults = DEFAULT_SETTINGS;

  const rawWorkDays = Array.isArray(source.workDays) ? source.workDays : defaults.workDays;
  const workDays = Array.from(
    new Set(rawWorkDays.filter((day): day is Weekday => WEEKDAYS.includes(day as Weekday))),
  );

  const reminders = isRecord(source.reminderPreferences) ? source.reminderPreferences : {};
  const tones = isRecord(source.tonePreferences) ? source.tonePreferences : {};
  const foodRules = isRecord(source.foodRules) ? source.foodRules : {};

  const movementPhase = numberInRange(
    source.movementPhase,
    defaults.movementPhase,
    1,
    5,
  ) as UserSettings['movementPhase'];

  const darkMode =
    source.darkMode === 'light' || source.darkMode === 'dark' || source.darkMode === 'system'
      ? source.darkMode
      : defaults.darkMode;

  return {
    workDays,
    shiftStart: isTime(source.shiftStart) ? source.shiftStart : defaults.shiftStart,
    shiftEnd: isTime(source.shiftEnd) ? source.shiftEnd : defaults.shiftEnd,
    commuteMinutes: Math.round(numberInRange(source.commuteMinutes, defaults.commuteMinutes, 0, 240)),
    targetSleepStart: isTime(source.targetSleepStart)
      ? source.targetSleepStart
      : defaults.targetSleepStart,
    targetWakeTime: isTime(source.targetWakeTime) ? source.targetWakeTime : defaults.targetWakeTime,
    gymTargetTime: isTime(source.gymTargetTime) ? source.gymTargetTime : defaults.gymTargetTime,
    techFreeGoalMinutes: Math.round(
      numberInRange(source.techFreeGoalMinutes, defaults.techFreeGoalMinutes, 1, 240),
    ),
    movementPhase,
    reminderPreferences: {
      afterWaking: nullableTime(
        reminders.afterWaking,
        defaults.reminderPreferences.afterWaking,
      ),
      midShift: nullableTime(reminders.midShift, defaults.reminderPreferences.midShift),
      beforeSleep: nullableTime(
        reminders.beforeSleep,
        defaults.reminderPreferences.beforeSleep,
      ),
    },
    tonePreferences: TONES.reduce<UserSettings['tonePreferences']>(
      (acc, tone) => {
        acc[tone] = numberInRange(tones[tone], defaults.tonePreferences[tone], 0, 3);
        return acc;
      },
      { ...defaults.tonePreferences },
    ),
    darkMode,
    foodRules: {
      avoidJunk:
        typeof foodRules.avoidJunk === 'boolean'
          ? foodRules.avoidJunk
          : defaults.foodRules.avoidJunk,
      waterTarget:
        typeof foodRules.waterTarget === 'boolean'
          ? foodRules.waterTarget
          : defaults.foodRules.waterTarget,
      proteinTarget:
        typeof foodRules.proteinTarget === 'boolean'
          ? foodRules.proteinTarget
          : defaults.foodRules.proteinTarget,
      fruitTarget:
        typeof foodRules.fruitTarget === 'boolean'
          ? foodRules.fruitTarget
          : defaults.foodRules.fruitTarget,
      vegetableTarget:
        typeof foodRules.vegetableTarget === 'boolean'
          ? foodRules.vegetableTarget
          : defaults.foodRules.vegetableTarget,
    },
  };
}

export function loadSettings(): UserSettings {
  if (typeof window === 'undefined') return sanitizeSettings(DEFAULT_SETTINGS);
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return sanitizeSettings(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw);
    return sanitizeSettings(parsed);
  } catch {
    return sanitizeSettings(DEFAULT_SETTINGS);
  }
}

export function saveSettings(settings: UserSettings): void {
  window.localStorage.setItem(KEY, JSON.stringify(sanitizeSettings(settings)));
}

export function resetSettings(): void {
  window.localStorage.removeItem(KEY);
}
