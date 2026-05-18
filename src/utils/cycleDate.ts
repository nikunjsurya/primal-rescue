import { format } from 'date-fns';
import type { UserSettings, Weekday } from '../types';

const WEEKDAYS: Weekday[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

// A valid cycle date is a real-calendar YYYY-MM-DD. The roundtrip through
// toISOString rejects strings like "2026-02-30" that pass the regex but parse
// to a different date. Centralized so storage, helpers, and forms agree on
// what is allowed.
export function isCycleDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  return !Number.isNaN(d.getTime()) && value === d.toISOString().slice(0, 10);
}

function assertCycleDate(cycleDate: string, fn: string): void {
  if (!isCycleDate(cycleDate)) {
    throw new Error(`${fn}: invalid cycleDate ${JSON.stringify(cycleDate)}`);
  }
}

// A "cycle date" is the date the user **woke up on**. For a night-shift worker
// the wake-up may occur late afternoon, then the shift runs through midnight
// into the next morning - all of that should be the same cycle. The cycle
// flips when the user submits the Before-Sleep check-in (handled in the logs
// store) or, as a fallback, after a long gap since last activity.
//
// This pure helper just maps "now" to a YYYY-MM-DD that approximates the wake
// date when no log exists yet. It assumes the user wakes within +/- 6h of
// targetWakeTime. If the current clock is before today's expected wake hour,
// we treat "now" as still belonging to yesterday's cycle.
export function getCycleDate(now: Date, settings: UserSettings): string {
  const wakeHour = parseInt(settings.targetWakeTime.split(':')[0] ?? '17', 10);
  const cutoffHour = ((wakeHour - 6) + 24) % 24; // 6 hours before expected wake
  const hour = now.getHours();
  const adjusted = new Date(now);
  if (hour < cutoffHour) {
    adjusted.setDate(adjusted.getDate() - 1);
  }
  return format(adjusted, 'yyyy-MM-dd');
}

export function isWorkday(cycleDate: string, settings: UserSettings): boolean {
  assertCycleDate(cycleDate, 'isWorkday');
  const d = new Date(cycleDate + 'T12:00:00');
  const wd = WEEKDAYS[d.getDay()];
  return settings.workDays.includes(wd);
}

export function formatCycleDate(cycleDate: string): string {
  assertCycleDate(cycleDate, 'formatCycleDate');
  const d = new Date(cycleDate + 'T12:00:00');
  return format(d, 'EEE, MMM d');
}

export function shiftCycleDate(cycleDate: string, days: number): string {
  assertCycleDate(cycleDate, 'shiftCycleDate');
  const d = new Date(cycleDate + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return format(d, 'yyyy-MM-dd');
}
