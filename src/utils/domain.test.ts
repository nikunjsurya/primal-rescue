import { describe, expect, it } from 'vitest';
import { computeMode } from './mode';
import { computeSleepDuration, scoreSleep } from './sleepMath';
import { scoreTechFree } from './scoring';
import {
  formatCycleDate,
  isCycleDate,
  isWorkday,
  shiftCycleDate,
} from './cycleDate';
import { DEFAULT_SETTINGS } from '../storage/settings';

describe('sleep math', () => {
  it('computes same-day and cross-midnight sleep durations', () => {
    expect(computeSleepDuration('07:00', '15:30')).toBe(510);
    expect(computeSleepDuration('23:30', '07:00')).toBe(450);
  });

  it('rejects impossible or malformed times', () => {
    expect(computeSleepDuration('07:00', '07:00')).toBeNull();
    expect(computeSleepDuration('25:00', '07:00')).toBeNull();
    expect(computeSleepDuration('nope', '07:00')).toBeNull();
  });
});

describe('adaptive mode', () => {
  it('uses crash mode for very short or poor-quality sleep', () => {
    expect(
      computeMode({
        sleepStart: '06:00',
        wakeTime: '09:00',
        totalSleepMinutes: null,
        isApproximate: true,
        brokenSleep: false,
        sleepQuality: 4,
        brainActiveBeforeSleep: null,
        notes: '',
      }),
    ).toBe('crash');
    expect(
      computeMode({
        sleepStart: '23:00',
        wakeTime: '07:00',
        totalSleepMinutes: null,
        isApproximate: true,
        brokenSleep: false,
        sleepQuality: 2,
        brainActiveBeforeSleep: null,
        notes: '',
      }),
    ).toBe('crash');
  });

  it('uses build mode for long, high-quality, unbroken sleep', () => {
    expect(
      computeMode({
        sleepStart: '23:00',
        wakeTime: '07:00',
        totalSleepMinutes: null,
        isApproximate: true,
        brokenSleep: false,
        sleepQuality: 5,
        brainActiveBeforeSleep: null,
        notes: '',
      }),
    ).toBe('build');
  });
});

describe('scoring', () => {
  it('scores complete tech-free time against the configured goal', () => {
    expect(scoreTechFree({ completed: true, minutes: 15, activityType: null, noHeadphones: null, noMusic: null, noScreen: null }, 15)).toBe(100);
    expect(scoreTechFree({ completed: false, minutes: 8, activityType: null, noHeadphones: null, noMusic: null, noScreen: null }, 15)).toBe(50);
  });

  it('keeps sleep scoring on the documented 25-point bands', () => {
    expect(
      scoreSleep({
        sleepStart: '23:00',
        wakeTime: '07:00',
        totalSleepMinutes: null,
        isApproximate: true,
        brokenSleep: false,
        sleepQuality: 5,
        brainActiveBeforeSleep: null,
        notes: '',
      }),
    ).toBe(100);
  });
});

describe('cycleDate validation', () => {
  it('accepts only real-calendar YYYY-MM-DD strings', () => {
    expect(isCycleDate('2026-05-18')).toBe(true);
    expect(isCycleDate('')).toBe(false);
    expect(isCycleDate('2026-13-01')).toBe(false);
    expect(isCycleDate('2026-02-30')).toBe(false);
    expect(isCycleDate(null)).toBe(false);
    expect(isCycleDate(undefined)).toBe(false);
    expect(isCycleDate(20260518)).toBe(false);
  });

  it('shiftCycleDate refuses invalid input instead of producing Invalid Date', () => {
    expect(() => shiftCycleDate('', 1)).toThrow(/invalid cycleDate/);
    expect(() => shiftCycleDate('2026-13-01', 1)).toThrow(/invalid cycleDate/);
    expect(shiftCycleDate('2026-05-18', 1)).toBe('2026-05-19');
    expect(shiftCycleDate('2026-05-31', 1)).toBe('2026-06-01');
  });

  it('formatCycleDate and isWorkday refuse invalid input', () => {
    expect(() => formatCycleDate('')).toThrow(/invalid cycleDate/);
    expect(() => isWorkday('', DEFAULT_SETTINGS)).toThrow(/invalid cycleDate/);
    expect(formatCycleDate('2026-05-18')).toMatch(/Mon, May 18/);
  });
});
