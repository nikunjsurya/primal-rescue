import { format, subDays } from 'date-fns';
import type { DailyLog, UserSettings } from '../types';
import { emptyLog } from '../storage/logs';
import { computeMode } from '../utils/mode';
import { computeSleepDuration } from '../utils/sleepMath';
import { scoreDay } from '../utils/scoring';
import { getCycleDate } from '../utils/cycleDate';

// Realistic 14-day seed data for a night-shift worker.
// Mix of crash, low_sleep, normal, build days. No streaks - some recovery days.
interface SeedSpec {
  daysAgo: number;
  sleep: { start: string; wake: string; broken: boolean; quality: 1 | 2 | 3 | 4 | 5 };
  food: [boolean, boolean, boolean, boolean, boolean]; // junk, water, protein, fruit, veg
  gym: { planned: boolean; completed: boolean | null; alt?: 'walk_10' | 'stretch_10' | 'rest_day' };
  steps: number;
  walkOutside: boolean;
  techFree: number; // minutes
  recovery: [boolean, boolean, boolean, boolean]; // silence, lowstim, calm, noNegative
  fog: 'low' | 'medium' | 'high';
  energy: 'low' | 'medium' | 'high';
  mood: 'low' | 'okay' | 'good';
  brainActiveBeforeSleep?: boolean;
}

const SEED: SeedSpec[] = [
  {
    daysAgo: 13,
    sleep: { start: '07:30', wake: '13:00', broken: true, quality: 2 },
    food: [false, true, false, false, false],
    gym: { planned: true, completed: false, alt: 'walk_10' },
    steps: 2400,
    walkOutside: false,
    techFree: 0,
    recovery: [false, false, false, false],
    fog: 'high',
    energy: 'low',
    mood: 'low',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 12,
    sleep: { start: '08:00', wake: '15:30', broken: false, quality: 3 },
    food: [true, true, true, false, true],
    gym: { planned: true, completed: false, alt: 'walk_10' },
    steps: 3600,
    walkOutside: true,
    techFree: 10,
    recovery: [true, false, true, false],
    fog: 'medium',
    energy: 'medium',
    mood: 'okay',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 11,
    sleep: { start: '07:00', wake: '14:00', broken: true, quality: 3 },
    food: [false, true, true, false, false],
    gym: { planned: true, completed: false, alt: 'rest_day' },
    steps: 2900,
    walkOutside: false,
    techFree: 0,
    recovery: [false, true, false, false],
    fog: 'high',
    energy: 'low',
    mood: 'okay',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 10,
    sleep: { start: '06:00', wake: '09:00', broken: true, quality: 1 },
    food: [false, false, false, false, false],
    gym: { planned: false, completed: false, alt: 'rest_day' },
    steps: 1800,
    walkOutside: false,
    techFree: 0,
    recovery: [false, false, false, false],
    fog: 'high',
    energy: 'low',
    mood: 'low',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 9,
    sleep: { start: '00:00', wake: '07:30', broken: false, quality: 4 },
    food: [true, true, true, true, false],
    gym: { planned: false, completed: false, alt: 'rest_day' },
    steps: 4200,
    walkOutside: true,
    techFree: 20,
    recovery: [true, true, true, true],
    fog: 'low',
    energy: 'medium',
    mood: 'good',
    brainActiveBeforeSleep: false,
  },
  {
    daysAgo: 8,
    sleep: { start: '23:30', wake: '07:00', broken: false, quality: 5 },
    food: [true, true, true, true, true],
    gym: { planned: true, completed: true },
    steps: 6800,
    walkOutside: true,
    techFree: 30,
    recovery: [true, true, true, true],
    fog: 'low',
    energy: 'high',
    mood: 'good',
    brainActiveBeforeSleep: false,
  },
  {
    daysAgo: 7,
    sleep: { start: '08:00', wake: '13:30', broken: true, quality: 2 },
    food: [false, true, true, false, false],
    gym: { planned: true, completed: false, alt: 'walk_10' },
    steps: 2700,
    walkOutside: true,
    techFree: 5,
    recovery: [false, false, false, true],
    fog: 'high',
    energy: 'low',
    mood: 'low',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 6,
    sleep: { start: '07:30', wake: '14:30', broken: false, quality: 3 },
    food: [true, true, true, true, false],
    gym: { planned: true, completed: false, alt: 'stretch_10' },
    steps: 4100,
    walkOutside: true,
    techFree: 15,
    recovery: [true, true, true, false],
    fog: 'medium',
    energy: 'medium',
    mood: 'okay',
    brainActiveBeforeSleep: false,
  },
  {
    daysAgo: 5,
    sleep: { start: '07:00', wake: '15:00', broken: false, quality: 4 },
    food: [true, true, true, true, true],
    gym: { planned: true, completed: true },
    steps: 5800,
    walkOutside: true,
    techFree: 25,
    recovery: [true, true, true, true],
    fog: 'low',
    energy: 'high',
    mood: 'good',
    brainActiveBeforeSleep: false,
  },
  {
    daysAgo: 4,
    sleep: { start: '08:00', wake: '12:30', broken: true, quality: 2 },
    food: [false, true, false, false, false],
    gym: { planned: true, completed: false, alt: 'walk_10' },
    steps: 2300,
    walkOutside: false,
    techFree: 0,
    recovery: [false, false, false, false],
    fog: 'high',
    energy: 'low',
    mood: 'low',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 3,
    sleep: { start: '07:30', wake: '14:00', broken: false, quality: 3 },
    food: [true, true, true, false, true],
    gym: { planned: true, completed: false, alt: 'stretch_10' },
    steps: 3900,
    walkOutside: true,
    techFree: 15,
    recovery: [true, false, true, true],
    fog: 'medium',
    energy: 'medium',
    mood: 'okay',
    brainActiveBeforeSleep: true,
  },
  {
    daysAgo: 2,
    sleep: { start: '00:30', wake: '08:00', broken: false, quality: 4 },
    food: [true, true, true, true, true],
    gym: { planned: false, completed: false, alt: 'rest_day' },
    steps: 5200,
    walkOutside: true,
    techFree: 30,
    recovery: [true, true, true, true],
    fog: 'low',
    energy: 'high',
    mood: 'good',
    brainActiveBeforeSleep: false,
  },
  {
    daysAgo: 1,
    sleep: { start: '07:00', wake: '14:30', broken: false, quality: 4 },
    food: [true, true, true, true, false],
    gym: { planned: true, completed: true },
    steps: 5600,
    walkOutside: true,
    techFree: 20,
    recovery: [true, true, true, true],
    fog: 'low',
    energy: 'high',
    mood: 'good',
    brainActiveBeforeSleep: false,
  },
  {
    daysAgo: 0,
    sleep: { start: '07:30', wake: '15:00', broken: false, quality: 4 },
    food: [true, true, true, false, true],
    gym: { planned: true, completed: false, alt: 'walk_10' },
    steps: 4400,
    walkOutside: true,
    techFree: 15,
    recovery: [true, false, true, true],
    fog: 'medium',
    energy: 'medium',
    mood: 'okay',
    brainActiveBeforeSleep: false,
  },
];

export function buildSeedLogs(settings: UserSettings): DailyLog[] {
  // Anchor seed logs to the current cycleDate, not the calendar date.
  // Otherwise pre-cutoff loads (e.g. 7am, before the day flips) write today's
  // seed to a calendar-keyed date that doesn't match the provider's cycleDate.
  const todayCycle = getCycleDate(new Date(), settings);
  const anchor = new Date(todayCycle + 'T12:00:00');
  return SEED.map(spec => {
    const cycleDate = format(subDays(anchor, spec.daysAgo), 'yyyy-MM-dd');
    const log = emptyLog(cycleDate, settings);
    log.sleep.sleepStart = spec.sleep.start;
    log.sleep.wakeTime = spec.sleep.wake;
    log.sleep.brokenSleep = spec.sleep.broken;
    log.sleep.sleepQuality = spec.sleep.quality;
    log.sleep.brainActiveBeforeSleep = spec.brainActiveBeforeSleep ?? false;
    log.sleep.totalSleepMinutes = computeSleepDuration(spec.sleep.start, spec.sleep.wake);
    log.movement.stepEstimate = spec.steps;
    log.movement.walkedOutside = spec.walkOutside;
    log.movement.hitTarget = spec.steps >= log.movement.targetSteps;
    log.gym.planned = spec.gym.planned;
    log.gym.completed = spec.gym.completed;
    log.gym.alternativeCompleted = spec.gym.alt ?? null;
    log.gym.skippedReason = spec.gym.completed === false ? 'low_sleep' : null;
    log.food.noJunk = spec.food[0];
    log.food.waterDone = spec.food[1];
    log.food.proteinDone = spec.food[2];
    log.food.fruitDone = spec.food[3];
    log.food.vegetablesDone = spec.food[4];
    log.recovery.silenceOrBreathingDone = spec.recovery[0];
    log.recovery.lowStimulationBlock = spec.recovery[1];
    log.recovery.calmResetAfterWork = spec.recovery[2];
    log.recovery.negativeContentAvoided = spec.recovery[3];
    log.techFree.completed = spec.techFree >= settings.techFreeGoalMinutes;
    log.techFree.minutes = spec.techFree;
    log.brainFog.brainFogLevel = spec.fog;
    log.brainFog.energyLevel = spec.energy;
    log.brainFog.moodLevel = spec.mood;
    log.mode = computeMode(log.sleep);
    log.dailyScore = scoreDay(log, settings.techFreeGoalMinutes);
    return log;
  });
}
