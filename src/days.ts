import { format } from 'date-fns';

export const PILLARS = [
  { key: 'sleep', emoji: '🌙', label: 'Sleep', sub: 'slept on time, enough hours' },
  { key: 'movement', emoji: '🚶', label: 'Movement', sub: 'hit my steps or walked' },
  { key: 'gym', emoji: '🏋️', label: 'Gym', sub: 'session or a light alternative' },
  { key: 'food', emoji: '🥗', label: 'Real Food', sub: 'no junk, water, protein' },
  { key: 'recovery', emoji: '🌿', label: 'Recovery', sub: 'silence, breath, calm reset' },
  { key: 'techFree', emoji: '📵', label: 'Tech-Free', sub: 'screens off for a while' },
] as const;

export type PillarKey = (typeof PILLARS)[number]['key'];
const PILLAR_KEYS: readonly string[] = PILLARS.map(p => p.key);

export interface Day {
  pillars: PillarKey[];
  reset: boolean | null; // null = not answered yet
}

export interface Store {
  version: 1;
  dayStartHour: number; // before this hour, "today" is still yesterday (night shift)
  days: Record<string, Day>;
}

export const STORAGE_KEY = 'primal-reset:v1';
export const EMPTY_DAY: Day = { pillars: [], reset: null };

export function emptyStore(): Store {
  return { version: 1, dayStartHour: 11, days: {} };
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

// The day you are living, not the calendar day: at 3 AM on shift it is still "yesterday".
export function cycleDate(now: Date, dayStartHour: number): string {
  const d = new Date(now);
  if (d.getHours() < dayStartHour) d.setDate(d.getDate() - 1);
  return format(d, 'yyyy-MM-dd');
}

export function shiftDate(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() + days);
  return format(d, 'yyyy-MM-dd');
}

export function score(day: Day | undefined): number {
  return day ? Math.round((day.pillars.length / PILLARS.length) * 100) : 0;
}

// Missing days count as 0: this is a consistency tracker.
export function average(store: Store, today: string, n: number): number {
  let total = 0;
  for (let i = 0; i < n; i++) total += score(store.days[shiftDate(today, -i)]);
  return Math.round(total / n);
}

// Streak = consecutive "yes, I did my reset" days. An unanswered today doesn't break it yet.
export function currentStreak(store: Store, today: string): number {
  const todayReset = store.days[today]?.reset;
  if (todayReset === false) return 0;
  let d = todayReset === true ? today : shiftDate(today, -1);
  let n = 0;
  while (store.days[d]?.reset === true) {
    n++;
    d = shiftDate(d, -1);
  }
  return n;
}

export function bestStreak(store: Store): number {
  const yes = Object.keys(store.days).filter(k => store.days[k].reset === true).sort();
  let best = 0;
  let run = 0;
  let prev = '';
  for (const k of yes) {
    run = prev && shiftDate(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

// Validates untrusted input (localStorage or an imported backup). Throws if it isn't a backup at all;
// drops individual bad entries.
export function parseStore(raw: unknown): Store {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Not a backup file');
  const r = raw as Record<string, unknown>;
  if (r.version !== 1 || !r.days || typeof r.days !== 'object' || Array.isArray(r.days)) {
    throw new Error('Not a backup file');
  }
  const hour = Number(r.dayStartHour);
  const store: Store = {
    version: 1,
    dayStartHour: Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 11,
    days: {},
  };
  for (const [key, value] of Object.entries(r.days as Record<string, unknown>)) {
    if (!isDateKey(key) || !value || typeof value !== 'object') continue;
    const v = value as Record<string, unknown>;
    const pillars = Array.isArray(v.pillars)
      ? [...new Set(v.pillars.filter((p): p is PillarKey => PILLAR_KEYS.includes(p as string)))]
      : [];
    const reset = typeof v.reset === 'boolean' ? v.reset : null;
    if (pillars.length || reset !== null) store.days[key] = { pillars, reset };
  }
  return store;
}

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? parseStore(JSON.parse(raw)) : emptyStore();
  } catch {
    return emptyStore();
  }
}

// Throws on quota errors so the UI can tell the user the save failed.
export function saveStore(store: Store): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function withDay(store: Store, key: string, day: Day): Store {
  const days = { ...store.days };
  if (day.pillars.length || day.reset !== null) days[key] = day;
  else delete days[key];
  return { ...store, days };
}
