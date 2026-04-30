import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, sanitizeSettings } from './settings';

describe('settings validation', () => {
  it('deep-merges defaults and rejects invalid imported values', () => {
    const settings = sanitizeSettings({
      workDays: ['monday', 'fake-day'],
      targetWakeTime: '99:99',
      movementPhase: 99,
      techFreeGoalMinutes: -10,
      darkMode: 'laser',
      reminderPreferences: {
        afterWaking: '17:30',
        midShift: '27:00',
        beforeSleep: null,
      },
      tonePreferences: {
        humorous: 99,
        motivational: -1,
      },
      foodRules: {
        avoidJunk: false,
      },
    });

    expect(settings.workDays).toEqual(['monday']);
    expect(settings.targetWakeTime).toBe(DEFAULT_SETTINGS.targetWakeTime);
    expect(settings.movementPhase).toBe(5);
    expect(settings.techFreeGoalMinutes).toBe(1);
    expect(settings.darkMode).toBe(DEFAULT_SETTINGS.darkMode);
    expect(settings.reminderPreferences.afterWaking).toBe('17:30');
    expect(settings.reminderPreferences.midShift).toBe(DEFAULT_SETTINGS.reminderPreferences.midShift);
    expect(settings.reminderPreferences.beforeSleep).toBeNull();
    expect(settings.tonePreferences.humorous).toBe(3);
    expect(settings.tonePreferences.motivational).toBe(0);
    expect(settings.foodRules.avoidJunk).toBe(false);
    expect(settings.foodRules.waterTarget).toBe(DEFAULT_SETTINGS.foodRules.waterTarget);
  });
});
