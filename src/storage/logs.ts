import type { DailyLog, UserSettings } from '../types';
import { computeMode } from '../utils/mode';
import { computeSleepDuration } from '../utils/sleepMath';
import { scoreDay } from '../utils/scoring';
import { stepTargetFromPhase } from '../data/modeRecommendations';
import { isWorkday } from '../utils/cycleDate';
import { getLog, putLog, getAllLogs, deleteLog, clearAllLogs, bulkPutLogs } from './db';

export function emptyLog(cycleDate: string, settings: UserSettings): DailyLog {
  const now = new Date().toISOString();
  return {
    id: `log-${cycleDate}`,
    cycleDate,
    isWorkday: isWorkday(cycleDate, settings),
    mode: 'low_sleep',
    createdAt: now,
    updatedAt: now,
    sleep: {
      sleepStart: null,
      wakeTime: null,
      totalSleepMinutes: null,
      isApproximate: false,
      brokenSleep: null,
      sleepQuality: null,
      brainActiveBeforeSleep: null,
      notes: '',
    },
    movement: {
      stepEstimate: null,
      hitTarget: null,
      walkedOutside: null,
      movementMinutes: null,
      targetSteps: stepTargetFromPhase(settings.movementPhase),
    },
    gym: {
      planned: isWorkday(cycleDate, settings),
      completed: null,
      alternativeCompleted: null,
      skippedReason: null,
    },
    food: {
      noJunk: null,
      waterDone: null,
      proteinDone: null,
      fruitDone: null,
      vegetablesDone: null,
      heavyJunkBeforeSleep: null,
    },
    recovery: {
      silenceOrBreathingDone: null,
      lowStimulationBlock: null,
      calmResetAfterWork: null,
      negativeContentAvoided: null,
      sunlightExposure: null,
    },
    techFree: {
      completed: null,
      minutes: null,
      activityType: null,
      noHeadphones: null,
      noMusic: null,
      noScreen: null,
    },
    brainFog: {
      brainFogLevel: null,
      energyLevel: null,
      moodLevel: null,
      suspectedReason: null,
    },
    checkIns: [],
    dailyScore: 0,
  };
}

// Recompute everything that's derived from raw inputs and persist.
export async function upsertLog(
  cycleDate: string,
  settings: UserSettings,
  partial: (current: DailyLog) => DailyLog
): Promise<DailyLog> {
  const existing = (await getLog(cycleDate)) ?? emptyLog(cycleDate, settings);
  const next = partial(existing);

  // Recompute derived fields.
  next.sleep.totalSleepMinutes =
    next.sleep.totalSleepMinutes ??
    computeSleepDuration(next.sleep.sleepStart, next.sleep.wakeTime);
  next.movement.targetSteps = stepTargetFromPhase(settings.movementPhase);
  next.mode = computeMode(next.sleep);
  next.dailyScore = scoreDay(next, settings.techFreeGoalMinutes);
  next.isWorkday = isWorkday(cycleDate, settings);
  next.updatedAt = new Date().toISOString();

  await putLog(next);
  return next;
}

export async function loadAllLogs(): Promise<DailyLog[]> {
  return getAllLogs();
}

export async function loadLog(cycleDate: string): Promise<DailyLog | undefined> {
  return getLog(cycleDate);
}

export async function removeLog(cycleDate: string): Promise<void> {
  return deleteLog(cycleDate);
}

export async function wipeAllLogs(): Promise<void> {
  return clearAllLogs();
}

export async function importLogs(logs: DailyLog[]): Promise<void> {
  await clearAllLogs();
  await bulkPutLogs(logs);
}
