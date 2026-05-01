import type { DailyLog, UserSettings } from '../types';
import { loadAllLogs, importLogs } from './logs';
import { loadSettings, sanitizeSettings, saveSettings } from './settings';

interface ExportPayload {
  exportedAt: string;
  appVersion: string;
  settings: UserSettings;
  logs: DailyLog[];
}

const APP_VERSION = '0.1.0-mvp';
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export async function buildExportPayload(): Promise<ExportPayload> {
  const settings = loadSettings();
  return {
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    settings,
    logs: await loadAllLogs(settings),
  };
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportJSON(): Promise<void> {
  const data = await buildExportPayload();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `reset-tracker-${data.exportedAt.slice(0, 10)}.json`);
}

const CSV_COLUMNS: { key: string; label: string }[] = [
  { key: 'cycleDate', label: 'cycleDate' },
  { key: 'isWorkday', label: 'isWorkday' },
  { key: 'mode', label: 'mode' },
  { key: 'dailyScore', label: 'dailyScore' },
  { key: 'sleep.sleepStart', label: 'sleepStart' },
  { key: 'sleep.wakeTime', label: 'wakeTime' },
  { key: 'sleep.totalSleepMinutes', label: 'sleepMinutes' },
  { key: 'sleep.brokenSleep', label: 'brokenSleep' },
  { key: 'sleep.sleepQuality', label: 'sleepQuality' },
  { key: 'sleep.brainActiveBeforeSleep', label: 'brainActiveBeforeSleep' },
  { key: 'movement.stepEstimate', label: 'steps' },
  { key: 'movement.targetSteps', label: 'stepsTarget' },
  { key: 'movement.walkedOutside', label: 'walkedOutside' },
  { key: 'gym.planned', label: 'gymPlanned' },
  { key: 'gym.completed', label: 'gymCompleted' },
  { key: 'gym.alternativeCompleted', label: 'gymAlternative' },
  { key: 'gym.skippedReason', label: 'gymSkippedReason' },
  { key: 'food.noJunk', label: 'noJunk' },
  { key: 'food.waterDone', label: 'water' },
  { key: 'food.proteinDone', label: 'protein' },
  { key: 'food.fruitDone', label: 'fruit' },
  { key: 'food.vegetablesDone', label: 'vegetables' },
  { key: 'food.heavyJunkBeforeSleep', label: 'heavyJunkBeforeSleep' },
  { key: 'recovery.silenceOrBreathingDone', label: 'silenceBreathing' },
  { key: 'recovery.lowStimulationBlock', label: 'lowStim' },
  { key: 'recovery.calmResetAfterWork', label: 'calmReset' },
  { key: 'recovery.negativeContentAvoided', label: 'noNegativeContent' },
  { key: 'recovery.sunlightExposure', label: 'sunlight' },
  { key: 'techFree.completed', label: 'techFreeDone' },
  { key: 'techFree.minutes', label: 'techFreeMinutes' },
  { key: 'techFree.activityType', label: 'techFreeActivity' },
  { key: 'plan.completedGoalIds', label: 'completedPlanGoals' },
  { key: 'brainFog.brainFogLevel', label: 'brainFog' },
  { key: 'brainFog.energyLevel', label: 'energy' },
  { key: 'brainFog.moodLevel', label: 'mood' },
  { key: 'brainFog.suspectedReason', label: 'fogReason' },
];

function getNested(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function csvCell(v: unknown): string {
  if (v == null) return '';
  const s = String(v);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function exportCSV(): Promise<void> {
  const settings = loadSettings();
  const logs = await loadAllLogs(settings);
  const header = CSV_COLUMNS.map(c => c.label).join(',');
  const rows = logs.map(log =>
    CSV_COLUMNS.map(c => csvCell(getNested(log, c.key))).join(',')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  downloadBlob(blob, `reset-tracker-${new Date().toISOString().slice(0, 10)}.csv`);
}

export async function importJSONFile(file: File): Promise<void> {
  const looksLikeJson =
    file.type === '' || file.type === 'application/json' || file.name.toLowerCase().endsWith('.json');
  if (!looksLikeJson) {
    throw new Error('Import file must be JSON');
  }
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error('Import file is too large');
  }

  const text = await file.text();
  const data = JSON.parse(text) as unknown;
  if (!isRecord(data)) {
    throw new Error('Import file is not a Reset Tracker export');
  }

  const nextSettings = 'settings' in data ? sanitizeSettings(data.settings) : loadSettings();

  // Validate everything before any persistent write so a malformed file does
  // not partially clobber existing settings while leaving logs untouched.
  let logsToImport: unknown[] | null = null;
  if ('logs' in data) {
    if (!Array.isArray(data.logs)) throw new Error('Import logs must be an array');
    logsToImport = data.logs;
  }

  if ('settings' in data) saveSettings(nextSettings);
  if (logsToImport) {
    await importLogs(logsToImport, nextSettings);
  }
}
