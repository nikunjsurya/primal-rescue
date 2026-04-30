import type { Mode } from '../types';

export interface ModeGoal {
  text: string;
  pillar: 'sleep' | 'movement' | 'gym' | 'food' | 'recovery' | 'techFree' | 'general';
}

export const MODE_GOALS: Record<Mode, ModeGoal[]> = {
  crash: [
    { text: 'Drink a glass of water', pillar: 'food' },
    { text: 'Eat one decent protein meal', pillar: 'food' },
    { text: 'Walk 5 to 10 minutes', pillar: 'movement' },
    { text: 'Avoid junk binge', pillar: 'food' },
    { text: '5 minutes silence', pillar: 'recovery' },
    { text: 'Prepare for better sleep tonight', pillar: 'sleep' },
  ],
  low_sleep: [
    { text: 'Light movement (10 minute walk)', pillar: 'movement' },
    { text: 'Hydrate steadily through the shift', pillar: 'food' },
    { text: 'Protein meal', pillar: 'food' },
    { text: 'One fruit or vegetable', pillar: 'food' },
    { text: 'No junk today', pillar: 'food' },
    { text: 'Short tech-free block (10 min)', pillar: 'techFree' },
    { text: 'Skip hard gym push unless you feel it', pillar: 'gym' },
  ],
  normal: [
    { text: 'Hit step target', pillar: 'movement' },
    { text: 'Gym if scheduled', pillar: 'gym' },
    { text: 'Complete food checklist', pillar: 'food' },
    { text: 'Recovery checklist', pillar: 'recovery' },
    { text: 'Tech-free 15 minutes', pillar: 'techFree' },
    { text: 'Brain fog rating before sleep', pillar: 'general' },
  ],
  build: [
    { text: 'Step target +1000', pillar: 'movement' },
    { text: 'Full gym session', pillar: 'gym' },
    { text: 'Full food checklist', pillar: 'food' },
    { text: 'Longer tech-free block (25 min)', pillar: 'techFree' },
    { text: 'Recovery + sunlight', pillar: 'recovery' },
    { text: 'Reflection note before sleep', pillar: 'general' },
  ],
};

export function stepTargetFromPhase(phase: 1 | 2 | 3 | 4 | 5): number {
  switch (phase) {
    case 1:
      return 3000;
    case 2:
      return 4000;
    case 3:
      return 5000;
    case 4:
      return 6000;
    case 5:
      return 8000;
  }
}

export const PHASE_LABEL: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Phase 1 — 3,000 steps',
  2: 'Phase 2 — 4,000 steps',
  3: 'Phase 3 — 5,000 steps',
  4: 'Phase 4 — 6,000 steps',
  5: 'Phase 5 — 8,000 steps',
};
