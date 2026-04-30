import type { SleepLog, Score } from '../types';

// Returns minutes between sleepStart and wakeTime, handling cross-midnight wrap.
// Times are "HH:mm" strings. If either is missing, returns null.
export function computeSleepDuration(
  sleepStart: string | null,
  wakeTime: string | null
): number | null {
  if (!sleepStart || !wakeTime) return null;
  const [sh, sm] = sleepStart.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([sh, sm, wh, wm].some(n => Number.isNaN(n))) return null;
  if (sh < 0 || sh > 23 || wh < 0 || wh > 23 || sm < 0 || sm > 59 || wm < 0 || wm > 59) {
    return null;
  }
  const start = sh * 60 + sm;
  let end = wh * 60 + wm;
  if (end === start) return null;
  if (end <= start) end += 24 * 60; // wake is "next day"
  return end - start;
}

export function formatDuration(minutes: number | null): string {
  if (minutes == null) return '--';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// Sleep score per spec:
//   100: 7+ hrs, not broken, quality 4-5
//    75: 6-7 hrs, decent quality (q >= 3)
//    50: 5-6 hrs OR broken sleep
//    25: 3-5 hrs
//     0: < 3 hrs OR not logged
export function scoreSleep(sleep: SleepLog): Score {
  const mins = sleep.totalSleepMinutes ?? computeSleepDuration(sleep.sleepStart, sleep.wakeTime);
  if (mins == null) return 0;
  const hours = mins / 60;
  const q = sleep.sleepQuality ?? 0;
  const broken = sleep.brokenSleep === true;

  if (hours >= 7 && !broken && q >= 4) return 100;
  if (hours >= 6 && q >= 3 && !broken) return 75;
  if ((hours >= 5 && hours < 6) || broken) return 50;
  if (hours >= 3) return 25;
  return 0;
}
