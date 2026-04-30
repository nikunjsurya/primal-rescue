import type {
  CheckIn,
  CheckInType,
  DailyLog,
  FogReason,
  GymAlternative,
  Level3,
  Mode,
  Mood,
  SkippedReason,
  TechFreeActivity,
  UserSettings,
} from '../types';
import { computeMode } from '../utils/mode';
import { computeSleepDuration } from '../utils/sleepMath';
import { scoreDay } from '../utils/scoring';
import { stepTargetFromPhase } from '../data/modeRecommendations';
import { isWorkday } from '../utils/cycleDate';
import { getLog, putLog, getAllLogs, deleteLog, clearAllLogs, bulkPutLogs } from './db';
import { DEFAULT_SETTINGS } from './settings';

const MODES: Mode[] = ['crash', 'low_sleep', 'normal', 'build'];
const LEVELS: Level3[] = ['low', 'medium', 'high'];
const MOODS: Mood[] = ['low', 'okay', 'good'];
const CHECK_IN_TYPES: CheckInType[] = ['after_waking', 'mid_shift', 'before_sleep'];
const GYM_ALTS: Exclude<GymAlternative, null>[] = [
  'walk_10',
  'stretch_10',
  'three_movements',
  'rest_day',
];
const SKIPPED_REASONS: Exclude<SkippedReason, null>[] = [
  'low_sleep',
  'low_energy',
  'work_issue',
  'time_issue',
  'body_pain',
  'no_reason',
];
const FOG_REASONS: Exclude<FogReason, null>[] = [
  'bad_sleep',
  'junk_food',
  'screen_overload',
  'stress',
  'no_movement',
  'not_sure',
];
const TECH_FREE_ACTIVITIES: Exclude<TechFreeActivity, null>[] = [
  'walk_outside',
  'sit_quietly',
  'read_book',
  'journal_paper',
  'stretch',
  'eat_no_screen',
  'face_to_face',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCycleDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  return !Number.isNaN(d.getTime()) && value === d.toISOString().slice(0, 10);
}

function isTime(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value.slice(0, 2000) : fallback;
}

function booleanOrNull(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

function numberOrNull(value: unknown, min = 0, max = 100000): number | null {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function stringList(value: unknown, maxItems = 100): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().slice(0, 200);
    if (trimmed) seen.add(trimmed);
    if (seen.size >= maxItems) break;
  }
  return [...seen];
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[]): T | null {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : null;
}

function checkInsFrom(value: unknown): CheckIn[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => {
      if (!isRecord(item)) return null;
      const type = oneOf(item.type, CHECK_IN_TYPES);
      if (!type) return null;
      return {
        type,
        completedAt: stringValue(item.completedAt, new Date().toISOString()),
        answers: isRecord(item.answers) ? item.answers : {},
      };
    })
    .filter((item): item is CheckIn => item !== null);
}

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
    plan: {
      completedGoalIds: [],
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

export function normalizeLog(
  input: unknown,
  settings: UserSettings = DEFAULT_SETTINGS,
): DailyLog | null {
  if (!isRecord(input) || !isCycleDate(input.cycleDate)) return null;

  const cycleDate = input.cycleDate;
  const base = emptyLog(cycleDate, settings);
  const sleep = isRecord(input.sleep) ? input.sleep : {};
  const movement = isRecord(input.movement) ? input.movement : {};
  const gym = isRecord(input.gym) ? input.gym : {};
  const food = isRecord(input.food) ? input.food : {};
  const recovery = isRecord(input.recovery) ? input.recovery : {};
  const techFree = isRecord(input.techFree) ? input.techFree : {};
  const plan = isRecord(input.plan) ? input.plan : {};
  const brainFog = isRecord(input.brainFog) ? input.brainFog : {};

  base.id = stringValue(input.id, `log-${cycleDate}`);
  base.createdAt = stringValue(input.createdAt, base.createdAt);
  base.updatedAt = stringValue(input.updatedAt, base.updatedAt);
  base.mode = oneOf(input.mode, MODES) ?? base.mode;

  base.sleep = {
    ...base.sleep,
    sleepStart: isTime(sleep.sleepStart) ? sleep.sleepStart : null,
    wakeTime: isTime(sleep.wakeTime) ? sleep.wakeTime : null,
    totalSleepMinutes: numberOrNull(sleep.totalSleepMinutes, 0, 24 * 60),
    isApproximate:
      typeof sleep.isApproximate === 'boolean'
        ? sleep.isApproximate
        : base.sleep.isApproximate,
    brokenSleep: booleanOrNull(sleep.brokenSleep),
    sleepQuality: numberOrNull(sleep.sleepQuality, 1, 5) as DailyLog['sleep']['sleepQuality'],
    brainActiveBeforeSleep: booleanOrNull(sleep.brainActiveBeforeSleep),
    notes: stringValue(sleep.notes),
  };

  base.movement = {
    ...base.movement,
    stepEstimate: numberOrNull(movement.stepEstimate, 0, 100000),
    hitTarget: booleanOrNull(movement.hitTarget),
    walkedOutside: booleanOrNull(movement.walkedOutside),
    movementMinutes: numberOrNull(movement.movementMinutes, 0, 1440),
    targetSteps: stepTargetFromPhase(settings.movementPhase),
  };

  base.gym = {
    ...base.gym,
    planned: typeof gym.planned === 'boolean' ? gym.planned : base.gym.planned,
    completed: booleanOrNull(gym.completed),
    alternativeCompleted: oneOf(gym.alternativeCompleted, GYM_ALTS),
    skippedReason: oneOf(gym.skippedReason, SKIPPED_REASONS),
  };

  base.food = {
    noJunk: booleanOrNull(food.noJunk),
    waterDone: booleanOrNull(food.waterDone),
    proteinDone: booleanOrNull(food.proteinDone),
    fruitDone: booleanOrNull(food.fruitDone),
    vegetablesDone: booleanOrNull(food.vegetablesDone),
    heavyJunkBeforeSleep: booleanOrNull(food.heavyJunkBeforeSleep),
  };

  base.recovery = {
    silenceOrBreathingDone: booleanOrNull(recovery.silenceOrBreathingDone),
    lowStimulationBlock: booleanOrNull(recovery.lowStimulationBlock),
    calmResetAfterWork: booleanOrNull(recovery.calmResetAfterWork),
    negativeContentAvoided: booleanOrNull(recovery.negativeContentAvoided),
    sunlightExposure: booleanOrNull(recovery.sunlightExposure),
  };

  base.techFree = {
    completed: booleanOrNull(techFree.completed),
    minutes: numberOrNull(techFree.minutes, 0, 1440),
    activityType: oneOf(techFree.activityType, TECH_FREE_ACTIVITIES),
    noHeadphones: booleanOrNull(techFree.noHeadphones),
    noMusic: booleanOrNull(techFree.noMusic),
    noScreen: booleanOrNull(techFree.noScreen),
  };

  base.plan = {
    completedGoalIds: stringList(plan.completedGoalIds, 50),
  };

  base.brainFog = {
    brainFogLevel: oneOf(brainFog.brainFogLevel, LEVELS),
    energyLevel: oneOf(brainFog.energyLevel, LEVELS),
    moodLevel: oneOf(brainFog.moodLevel, MOODS),
    suspectedReason: oneOf(brainFog.suspectedReason, FOG_REASONS),
  };

  base.checkIns = checkInsFrom(input.checkIns);

  const computedSleep = computeSleepDuration(base.sleep.sleepStart, base.sleep.wakeTime);
  base.sleep.totalSleepMinutes = computedSleep ?? base.sleep.totalSleepMinutes;
  base.mode = computeMode(base.sleep);
  base.isWorkday = isWorkday(cycleDate, settings);
  base.dailyScore = scoreDay(base, settings.techFreeGoalMinutes);

  return base;
}

// Recompute everything that's derived from raw inputs and persist.
export async function upsertLog(
  cycleDate: string,
  settings: UserSettings,
  partial: (current: DailyLog) => DailyLog
): Promise<DailyLog> {
  const existing = normalizeLog(await getLog(cycleDate), settings) ?? emptyLog(cycleDate, settings);
  const next = partial(existing);

  // Recompute derived fields.
  next.sleep.totalSleepMinutes =
    computeSleepDuration(next.sleep.sleepStart, next.sleep.wakeTime) ??
    next.sleep.totalSleepMinutes;
  next.movement.targetSteps = stepTargetFromPhase(settings.movementPhase);
  next.mode = computeMode(next.sleep);
  next.dailyScore = scoreDay(next, settings.techFreeGoalMinutes);
  next.isWorkday = isWorkday(cycleDate, settings);
  next.updatedAt = new Date().toISOString();

  await putLog(next);
  return next;
}

export async function loadAllLogs(settings: UserSettings = DEFAULT_SETTINGS): Promise<DailyLog[]> {
  const logs = await getAllLogs();
  return logs
    .map(log => normalizeLog(log, settings))
    .filter((log): log is DailyLog => log !== null);
}

export async function loadLog(
  cycleDate: string,
  settings: UserSettings = DEFAULT_SETTINGS,
): Promise<DailyLog | undefined> {
  return normalizeLog(await getLog(cycleDate), settings) ?? undefined;
}

export async function removeLog(cycleDate: string): Promise<void> {
  return deleteLog(cycleDate);
}

export async function wipeAllLogs(): Promise<void> {
  return clearAllLogs();
}

export async function importLogs(
  logs: unknown[],
  settings: UserSettings = DEFAULT_SETTINGS,
): Promise<void> {
  const normalized = logs
    .map(log => normalizeLog(log, settings))
    .filter((log): log is DailyLog => log !== null);
  if (logs.length > 0 && normalized.length === 0) {
    throw new Error('No valid logs found in import');
  }
  await clearAllLogs();
  await bulkPutLogs(normalized);
}
