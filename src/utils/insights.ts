import type { DailyLog } from '../types';
import { computeSleepDuration } from './sleepMath';

export interface Insight {
  text: string;
  confidence: 'low' | 'medium' | 'high';
  sampleSize: number;
}

const FOG_VAL: Record<string, number> = { low: 1, medium: 2, high: 3 };
const ENERGY_VAL: Record<string, number> = { low: 1, medium: 2, high: 3 };

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function confidenceFor(n: number): Insight['confidence'] {
  if (n >= 14) return 'high';
  if (n >= 7) return 'medium';
  return 'low';
}

// "Brain fog higher after broken sleep"
function brokenSleepFog(logs: DailyLog[]): Insight | null {
  const broken = logs.filter(
    l => l.sleep.brokenSleep === true && l.brainFog.brainFogLevel != null
  );
  const intact = logs.filter(
    l => l.sleep.brokenSleep === false && l.brainFog.brainFogLevel != null
  );
  if (broken.length < 3 || intact.length < 3) return null;
  const brokenAvg = avg(broken.map(l => FOG_VAL[l.brainFog.brainFogLevel as string]));
  const intactAvg = avg(intact.map(l => FOG_VAL[l.brainFog.brainFogLevel as string]));
  if (brokenAvg - intactAvg > 0.4) {
    return {
      text: 'Brain fog appears higher after broken sleep nights.',
      confidence: confidenceFor(broken.length + intact.length),
      sampleSize: broken.length + intact.length,
    };
  }
  return null;
}

// "Food score better when water done"
function waterFoodLink(logs: DailyLog[]): Insight | null {
  const withWater = logs.filter(l => l.food.waterDone === true);
  const withoutWater = logs.filter(l => l.food.waterDone === false);
  if (withWater.length < 3 || withoutWater.length < 3) return null;
  const wAvg = avg(withWater.map(l => l.dailyScore));
  const woAvg = avg(withoutWater.map(l => l.dailyScore));
  if (wAvg - woAvg > 8) {
    return {
      text: 'Days with water target hit have higher overall scores.',
      confidence: confidenceFor(withWater.length + withoutWater.length),
      sampleSize: withWater.length + withoutWater.length,
    };
  }
  return null;
}

// "Gym completion higher when sleep > 6h"
function gymSleepLink(logs: DailyLog[]): Insight | null {
  const longSleep = logs.filter(l => {
    const mins =
      l.sleep.totalSleepMinutes ??
      computeSleepDuration(l.sleep.sleepStart, l.sleep.wakeTime) ??
      0;
    return mins / 60 >= 6;
  });
  const shortSleep = logs.filter(l => {
    const mins =
      l.sleep.totalSleepMinutes ??
      computeSleepDuration(l.sleep.sleepStart, l.sleep.wakeTime) ??
      0;
    return mins > 0 && mins / 60 < 6;
  });
  if (longSleep.length < 3 || shortSleep.length < 3) return null;
  const longRate = longSleep.filter(l => l.gym.completed).length / longSleep.length;
  const shortRate = shortSleep.filter(l => l.gym.completed).length / shortSleep.length;
  if (longRate - shortRate > 0.2) {
    return {
      text: 'You complete gym more often when sleep is over 6 hours.',
      confidence: confidenceFor(longSleep.length + shortSleep.length),
      sampleSize: longSleep.length + shortSleep.length,
    };
  }
  return null;
}

// "Screen before sleep linked to worse sleep quality"
function screenSleepLink(logs: DailyLog[]): Insight | null {
  // Compare quality on logs where heavyJunkBeforeSleep or brainActiveBeforeSleep is true
  // vs false. We use brain-active-before-sleep as the primary screen-proxy signal.
  const screen = logs.filter(
    l => l.sleep.brainActiveBeforeSleep === true && l.sleep.sleepQuality != null
  );
  const noScreen = logs.filter(
    l => l.sleep.brainActiveBeforeSleep === false && l.sleep.sleepQuality != null
  );
  if (screen.length < 3 || noScreen.length < 3) return null;
  const sAvg = avg(screen.map(l => l.sleep.sleepQuality as number));
  const nAvg = avg(noScreen.map(l => l.sleep.sleepQuality as number));
  if (nAvg - sAvg > 0.3) {
    return {
      text: 'Sleep quality is lower on nights when your brain was still active before sleep.',
      confidence: confidenceFor(screen.length + noScreen.length),
      sampleSize: screen.length + noScreen.length,
    };
  }
  return null;
}

// "Energy is higher when junk is avoided"
function junkEnergyLink(logs: DailyLog[]): Insight | null {
  const clean = logs.filter(
    l => l.food.noJunk === true && l.brainFog.energyLevel != null
  );
  const junk = logs.filter(
    l => l.food.noJunk === false && l.brainFog.energyLevel != null
  );
  if (clean.length < 3 || junk.length < 3) return null;
  const cAvg = avg(clean.map(l => ENERGY_VAL[l.brainFog.energyLevel as string]));
  const jAvg = avg(junk.map(l => ENERGY_VAL[l.brainFog.energyLevel as string]));
  if (cAvg - jAvg > 0.3) {
    return {
      text: 'Energy levels look higher on days you avoided junk.',
      confidence: confidenceFor(clean.length + junk.length),
      sampleSize: clean.length + junk.length,
    };
  }
  return null;
}

export function generateInsights(logs: DailyLog[]): Insight[] {
  const recent = logs.slice(-30);
  const insights: Insight[] = [];
  const candidates = [
    brokenSleepFog,
    waterFoodLink,
    gymSleepLink,
    screenSleepLink,
    junkEnergyLink,
  ];
  for (const fn of candidates) {
    const insight = fn(recent);
    if (insight && insight.sampleSize >= 5) insights.push(insight);
  }
  return insights;
}
