import type { Mode, SleepLog } from '../types';
import { computeSleepDuration } from './sleepMath';

// Compute today's adaptive mode from the morning sleep log.
//   crash:     <4h OR quality 1-2
//   low_sleep: 4-5.5h OR broken sleep
//   normal:    5.5-7h AND quality >= 3
//   build:     7+h AND quality >= 4
// If sleep is unlogged, default to 'low_sleep' (a forgiving baseline; spec is recovery-first).
export function computeMode(sleep: SleepLog): Mode {
  const mins = sleep.totalSleepMinutes ?? computeSleepDuration(sleep.sleepStart, sleep.wakeTime);
  if (mins == null && sleep.sleepQuality == null) return 'low_sleep';
  const hours = (mins ?? 0) / 60;
  const q = sleep.sleepQuality ?? 3;
  const broken = sleep.brokenSleep === true;

  if (hours < 4 || q <= 2) return 'crash';
  if (hours < 5.5 || broken) return 'low_sleep';
  if (hours < 7 && q >= 3) return 'normal';
  if (hours >= 7 && q >= 4) return 'build';
  return 'normal';
}

export const MODE_LABEL: Record<Mode, string> = {
  crash: 'Crash Mode',
  low_sleep: 'Low Sleep Mode',
  normal: 'Normal Mode',
  build: 'Build Mode',
};

export const MODE_BLURB: Record<Mode, string> = {
  crash: 'Survival, not discipline. Recovery is the only goal today.',
  low_sleep: 'Light day. Stay hydrated, eat clean, move a little.',
  normal: 'Steady day. Hit the basics, no heroics needed.',
  build: 'Strong day. Push a little. Stack a small win.',
};

export const MODE_TONE: Record<Mode, string> = {
  crash: 'bg-rose-100 text-rose-700 dark:bg-rose-700/20 dark:text-rose-300',
  low_sleep: 'bg-amber-100 text-amber-700 dark:bg-amber-700/20 dark:text-amber-300',
  normal: 'bg-sky-100 text-sky-700 dark:bg-sky-700/20 dark:text-sky-300',
  build: 'bg-sage-100 text-sage-700 dark:bg-sage-700/20 dark:text-sage-300',
};
