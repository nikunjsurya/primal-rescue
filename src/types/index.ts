// Core domain types for the 6 Pillar Reset Tracker.

export type Mode = 'crash' | 'low_sleep' | 'normal' | 'build';

export type ToneStyle =
  | 'spiritual_calm'
  | 'motivational'
  | 'pushy_respectful'
  | 'cute_kind'
  | 'humorous';

export type Weekday =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday';

export type Score = 0 | 25 | 50 | 75 | 100;

export type Level3 = 'low' | 'medium' | 'high';
export type Mood = 'low' | 'okay' | 'good';

export type CheckInType = 'after_waking' | 'mid_shift' | 'before_sleep';

export type SkippedReason =
  | 'low_sleep'
  | 'low_energy'
  | 'work_issue'
  | 'time_issue'
  | 'body_pain'
  | 'no_reason'
  | null;

export type GymAlternative = 'walk_10' | 'stretch_10' | 'three_movements' | 'rest_day' | null;

export type FogReason =
  | 'bad_sleep'
  | 'junk_food'
  | 'screen_overload'
  | 'stress'
  | 'no_movement'
  | 'not_sure'
  | null;

export type TechFreeActivity =
  | 'walk_outside'
  | 'sit_quietly'
  | 'read_book'
  | 'journal_paper'
  | 'stretch'
  | 'eat_no_screen'
  | 'face_to_face'
  | null;

export interface ReminderPreferences {
  afterWaking: string | null; // "HH:mm" or null
  midShift: string | null;
  beforeSleep: string | null;
}

export interface TonePreferences {
  // Weights 0-1; values are normalized when sampling.
  spiritual_calm: number;
  motivational: number;
  pushy_respectful: number;
  cute_kind: number;
  humorous: number;
}

export interface UserSettings {
  workDays: Weekday[];
  shiftStart: string; // "22:00"
  shiftEnd: string; // "06:30"
  commuteMinutes: number;
  targetSleepStart: string; // "07:00"
  targetWakeTime: string; // "17:00"
  gymTargetTime: string; // "19:00"
  techFreeGoalMinutes: number;
  movementPhase: 1 | 2 | 3 | 4 | 5; // maps to step targets
  reminderPreferences: ReminderPreferences;
  tonePreferences: TonePreferences;
  darkMode: 'system' | 'light' | 'dark';
  foodRules: {
    avoidJunk: boolean;
    waterTarget: boolean;
    proteinTarget: boolean;
    fruitTarget: boolean;
    vegetableTarget: boolean;
  };
}

export interface SleepLog {
  sleepStart: string | null; // "HH:mm"
  wakeTime: string | null; // "HH:mm"
  totalSleepMinutes: number | null;
  isApproximate: boolean;
  brokenSleep: boolean | null;
  sleepQuality: 1 | 2 | 3 | 4 | 5 | null;
  brainActiveBeforeSleep: boolean | null;
  notes: string;
}

export interface MovementLog {
  stepEstimate: number | null;
  hitTarget: boolean | null;
  walkedOutside: boolean | null;
  movementMinutes: number | null;
  targetSteps: number;
}

export interface GymLog {
  planned: boolean;
  completed: boolean | null;
  alternativeCompleted: GymAlternative;
  skippedReason: SkippedReason;
}

export interface FoodLog {
  noJunk: boolean | null;
  waterDone: boolean | null;
  proteinDone: boolean | null;
  fruitDone: boolean | null;
  vegetablesDone: boolean | null;
  heavyJunkBeforeSleep: boolean | null;
}

export interface RecoveryLog {
  silenceOrBreathingDone: boolean | null;
  lowStimulationBlock: boolean | null;
  calmResetAfterWork: boolean | null;
  negativeContentAvoided: boolean | null;
  sunlightExposure: boolean | null;
}

export interface TechFreeLog {
  completed: boolean | null;
  minutes: number | null;
  activityType: TechFreeActivity;
  noHeadphones: boolean | null;
  noMusic: boolean | null;
  noScreen: boolean | null;
}

export interface PlanLog {
  completedGoalIds: string[];
}

export interface BrainFogLog {
  brainFogLevel: Level3 | null;
  energyLevel: Level3 | null;
  moodLevel: Mood | null;
  suspectedReason: FogReason;
}

export interface CheckIn {
  type: CheckInType;
  completedAt: string; // ISO
  // Free-form payload of the answers given. Each check-in screen owns its keys.
  answers: Record<string, unknown>;
}

export interface DailyLog {
  id: string;
  cycleDate: string; // YYYY-MM-DD - the lifestyle day key
  isWorkday: boolean;
  mode: Mode;
  createdAt: string;
  updatedAt: string;
  sleep: SleepLog;
  movement: MovementLog;
  gym: GymLog;
  food: FoodLog;
  recovery: RecoveryLog;
  techFree: TechFreeLog;
  plan: PlanLog;
  brainFog: BrainFogLog;
  checkIns: CheckIn[];
  dailyScore: number;
}

export interface PillarScores {
  sleep: Score;
  movement: Score;
  gym: Score;
  food: Score;
  recovery: Score;
  techFree: Score;
}
