import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './settings';
import { normalizeLog, upsertLog } from './logs';

describe('log validation', () => {
  it('rejects records without a valid cycle date', () => {
    expect(normalizeLog({ cycleDate: 'not-a-date' })).toBeNull();
  });

  it('upsertLog throws on empty or malformed cycleDate (no ghost record written)', async () => {
    const identity = <T,>(x: T) => x;
    await expect(upsertLog('', DEFAULT_SETTINGS, identity)).rejects.toThrow(
      /invalid cycleDate/,
    );
    await expect(upsertLog('2026-13-01', DEFAULT_SETTINGS, identity)).rejects.toThrow(
      /invalid cycleDate/,
    );
  });

  it('sanitizes imported logs and recomputes derived fields', () => {
    const log = normalizeLog(
      {
        id: 'custom',
        cycleDate: '2026-04-30',
        mode: 'crash',
        sleep: {
          sleepStart: '23:00',
          wakeTime: '07:00',
          totalSleepMinutes: 10,
          brokenSleep: false,
          sleepQuality: 5,
          notes: 'Imported note',
        },
        movement: {
          stepEstimate: -100,
          targetSteps: 999999,
        },
        checkIns: [
          { type: 'mid_shift', completedAt: '2026-04-30T10:00:00.000Z', answers: { waterDone: true } },
          { type: 'unknown', completedAt: 'bad', answers: {} },
        ],
        plan: {
          completedGoalIds: ['normal:0:movement:Hit step target', '', 123, 'normal:0:movement:Hit step target'],
        },
      },
      DEFAULT_SETTINGS,
    );

    expect(log).not.toBeNull();
    expect(log?.id).toBe('custom');
    expect(log?.sleep.totalSleepMinutes).toBe(480);
    expect(log?.mode).toBe('build');
    expect(log?.movement.stepEstimate).toBe(0);
    expect(log?.movement.targetSteps).toBe(3000);
    expect(log?.checkIns).toHaveLength(1);
    expect(log?.plan.completedGoalIds).toEqual(['normal:0:movement:Hit step target']);
    expect(log?.dailyScore).toBeGreaterThan(0);
  });
});
