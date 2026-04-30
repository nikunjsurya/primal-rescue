import type {
  DailyLog,
  FoodLog,
  GymLog,
  MovementLog,
  PillarScores,
  RecoveryLog,
  Score,
  TechFreeLog,
} from '../types';
import { scoreSleep } from './sleepMath';

const BANDS: Score[] = [0, 25, 50, 75, 100];

function bandFromCount(done: number, total: number): Score {
  if (total === 0) return 0;
  const frac = done / total;
  if (frac >= 1) return 100;
  if (frac >= 0.75) return 75;
  if (frac >= 0.5) return 50;
  if (frac >= 0.25) return 25;
  return 0;
}

function clampBand(value: number): Score {
  // Snap any 0-100 number to the nearest 25 band.
  const snapped = Math.round(value / 25) * 25;
  const safe = Math.max(0, Math.min(100, snapped)) as Score;
  return BANDS.includes(safe) ? safe : 0;
}

export function scoreMovement(m: MovementLog): Score {
  // Use steps if logged, otherwise fall back to checkbox heuristics.
  if (m.stepEstimate != null && m.targetSteps > 0) {
    const ratio = m.stepEstimate / m.targetSteps;
    if (ratio >= 1) return 100;
    if (ratio >= 0.75) return 75;
    if (ratio >= 0.5) return 50;
    if (ratio >= 0.25) return 25;
    return 0;
  }
  if (m.hitTarget) return 100;
  let pts = 0;
  if (m.walkedOutside) pts += 50;
  if ((m.movementMinutes ?? 0) >= 10) pts += 50;
  return clampBand(pts);
}

export function scoreGym(g: GymLog): Score {
  if (g.completed) return 100;
  if (g.alternativeCompleted === 'stretch_10' || g.alternativeCompleted === 'three_movements')
    return 75;
  if (g.alternativeCompleted === 'walk_10') return 50;
  if (g.alternativeCompleted === 'rest_day') return 75; // intentional rest is healthy
  if (g.planned && g.skippedReason && g.completed === false) return 25;
  return 0;
}

export function scoreFood(f: FoodLog): Score {
  // Five core checks. heavyJunkBeforeSleep is a tracker, not a gate.
  const checks = [f.noJunk, f.waterDone, f.proteinDone, f.fruitDone, f.vegetablesDone];
  const done = checks.filter(c => c === true).length;
  return bandFromCount(done, 5);
}

export function scoreRecovery(r: RecoveryLog): Score {
  const checks = [
    r.silenceOrBreathingDone,
    r.lowStimulationBlock,
    r.calmResetAfterWork,
    r.negativeContentAvoided,
  ];
  const done = checks.filter(c => c === true).length;
  // Sunlight is a bonus if available - bumps score by 25 (capped).
  const base = bandFromCount(done, 4);
  if (r.sunlightExposure === true && base < 100) {
    const bumped = Math.min(100, base + 25);
    return clampBand(bumped);
  }
  return base;
}

export function scoreTechFree(t: TechFreeLog, goalMinutes: number): Score {
  if (t.completed === true && (t.minutes ?? 0) >= goalMinutes) return 100;
  if ((t.minutes ?? 0) >= goalMinutes * 0.75) return 75;
  if ((t.minutes ?? 0) >= goalMinutes * 0.5) return 50;
  if ((t.minutes ?? 0) > 0 || t.completed === true) return 25;
  return 0;
}

export function pillarScores(log: DailyLog, techFreeGoal: number): PillarScores {
  return {
    sleep: scoreSleep(log.sleep),
    movement: scoreMovement(log.movement),
    gym: scoreGym(log.gym),
    food: scoreFood(log.food),
    recovery: scoreRecovery(log.recovery),
    techFree: scoreTechFree(log.techFree, techFreeGoal),
  };
}

export function scoreDay(log: DailyLog, techFreeGoal: number): number {
  const s = pillarScores(log, techFreeGoal);
  const total = s.sleep + s.movement + s.gym + s.food + s.recovery + s.techFree;
  return Math.round(total / 6);
}

// Average of last N daily scores. Skips missing/zero-only days so a few rest
// days don't drag the trend down. (Recovery-first: don't punish skipped logs.)
export function scoreWindow(logs: DailyLog[], days: number): number {
  if (logs.length === 0) return 0;
  const sorted = [...logs].sort((a, b) => b.cycleDate.localeCompare(a.cycleDate));
  const sliced = sorted.slice(0, days).filter(l => l.dailyScore > 0);
  if (sliced.length === 0) return 0;
  const sum = sliced.reduce((acc, l) => acc + l.dailyScore, 0);
  return Math.round(sum / sliced.length);
}

export const PILLAR_LABEL = {
  sleep: 'Sleep',
  movement: 'Movement',
  gym: 'Gym',
  food: 'Real Food',
  recovery: 'Recovery',
  techFree: 'Tech-Free',
} as const;

export const PILLAR_ORDER: (keyof PillarScores)[] = [
  'sleep',
  'movement',
  'gym',
  'food',
  'recovery',
  'techFree',
];
