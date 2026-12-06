import { describe, expect, it } from 'vitest';
import {
  average,
  bestStreak,
  currentStreak,
  cycleDate,
  emptyStore,
  parseStore,
  score,
  shiftDate,
  withDay,
  type Day,
  type Store,
} from './days';

const yes: Day = { pillars: [], reset: true };
const no: Day = { pillars: [], reset: false };

function store(days: Store['days']): Store {
  return { ...emptyStore(), days };
}

describe('cycleDate', () => {
  it('3 AM on shift still belongs to yesterday', () => {
    expect(cycleDate(new Date(2026, 11, 6, 3, 0), 11)).toBe('2026-12-05');
  });
  it('after the day-start hour it is today', () => {
    expect(cycleDate(new Date(2026, 11, 6, 17, 0), 11)).toBe('2026-12-06');
  });
  it('day-start 0 means plain midnight', () => {
    expect(cycleDate(new Date(2026, 11, 6, 0, 5), 0)).toBe('2026-12-06');
  });
  it('shiftDate crosses month and year boundaries', () => {
    expect(shiftDate('2026-01-01', -1)).toBe('2025-12-31');
    expect(shiftDate('2026-02-28', 1)).toBe('2026-03-01');
  });
});

describe('score', () => {
  it('is the share of six pillars done', () => {
    expect(score(undefined)).toBe(0);
    expect(score({ pillars: ['sleep', 'gym', 'food'], reset: null })).toBe(50);
    expect(score({ pillars: ['sleep', 'movement', 'gym', 'food', 'recovery', 'techFree'], reset: null })).toBe(100);
  });
  it('average counts missing days as zero', () => {
    const s = store({ '2026-12-06': { pillars: ['sleep', 'gym', 'food', 'movement', 'recovery', 'techFree'], reset: true } });
    expect(average(s, '2026-12-06', 2)).toBe(50);
  });
});

describe('streaks', () => {
  it('counts consecutive yes days ending today', () => {
    expect(currentStreak(store({ '2026-12-04': yes, '2026-12-05': yes, '2026-12-06': yes }), '2026-12-06')).toBe(3);
  });
  it('unanswered today keeps yesterday’s streak alive', () => {
    expect(currentStreak(store({ '2026-12-04': yes, '2026-12-05': yes }), '2026-12-06')).toBe(2);
  });
  it('a "no" today resets to zero', () => {
    expect(currentStreak(store({ '2026-12-05': yes, '2026-12-06': no }), '2026-12-06')).toBe(0);
  });
  it('a gap breaks the streak', () => {
    expect(currentStreak(store({ '2026-12-03': yes, '2026-12-05': yes, '2026-12-06': yes }), '2026-12-06')).toBe(2);
  });
  it('best streak finds the longest run, across months', () => {
    const s = store({
      '2026-11-29': yes, '2026-11-30': yes, '2026-12-01': yes,
      '2026-12-02': no,
      '2026-12-05': yes,
    });
    expect(bestStreak(s)).toBe(3);
  });
});

describe('parseStore', () => {
  it('rejects things that are not a backup', () => {
    expect(() => parseStore(null)).toThrow();
    expect(() => parseStore([])).toThrow();
    expect(() => parseStore({ version: 2, days: {} })).toThrow();
    expect(() => parseStore({ version: 1, days: [] })).toThrow();
  });
  it('drops bad dates, unknown pillars, duplicates and empty days', () => {
    const s = parseStore({
      version: 1,
      dayStartHour: 99,
      days: {
        '': { pillars: ['sleep'], reset: true },
        '2026-02-30': { pillars: ['sleep'], reset: true },
        '2026-12-05': { pillars: ['sleep', 'sleep', 'hacking'], reset: 'yes' },
        '2026-12-06': { pillars: [], reset: null },
      },
    });
    expect(s.dayStartHour).toBe(11);
    expect(s.days).toEqual({ '2026-12-05': { pillars: ['sleep'], reset: null } });
  });
  it('withDay removes a day that becomes empty', () => {
    const s = withDay(store({ '2026-12-06': yes }), '2026-12-06', { pillars: [], reset: null });
    expect(s.days).toEqual({});
  });
});
