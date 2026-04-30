import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useSettings } from '../hooks/useSettings';
import { useLogs } from '../hooks/useLogs';
import { AppHeader } from '../components/AppHeader';
import { PageVisual } from '../components/PageVisual';
import { Field } from '../components/OptionGrid';
import { TimeInput } from '../components/TimeInput';
import { exportCSV, exportJSON, importJSONFile } from '../storage/export';
import { TONE_LABEL } from '../utils/tone';
import { PHASE_LABEL } from '../data/modeRecommendations';
import type { ToneStyle, Weekday } from '../types';

const WEEKDAY_OPTIONS: { value: Weekday; label: string }[] = [
  { value: 'sunday', label: 'Sun' },
  { value: 'monday', label: 'Mon' },
  { value: 'tuesday', label: 'Tue' },
  { value: 'wednesday', label: 'Wed' },
  { value: 'thursday', label: 'Thu' },
  { value: 'friday', label: 'Fri' },
  { value: 'saturday', label: 'Sat' },
];

export default function Settings() {
  const { settings, update, reset } = useSettings();
  const { resetAll, loadSeedData } = useLogs();
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function toggleWorkday(day: Weekday) {
    update(s => {
      const has = s.workDays.includes(day);
      return {
        ...s,
        workDays: has ? s.workDays.filter(d => d !== day) : [...s.workDays, day],
      };
    });
  }

  function toneSliderChange(tone: ToneStyle, value: number) {
    update(s => ({
      ...s,
      tonePreferences: { ...s.tonePreferences, [tone]: value },
    }));
  }

  async function onImportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importJSONFile(file);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert('Could not import that file. Make sure it is a Reset Tracker JSON export.');
    }
  }

  return (
    <>
      <AppHeader title="Settings" subtitle="Tune the app to your real life" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4 pb-12">
        <PageVisual src="/visual-settings.svg" alt="Settings controls" />

        <section className="card flex flex-col gap-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Schedule</div>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_OPTIONS.map(d => {
              const on = settings.workDays.includes(d.value);
              return (
                <button
                  key={d.value}
                  onClick={() => toggleWorkday(d.value)}
                  className={`pill border ${
                    on
                      ? 'border-ink-700 bg-ink-700 text-ink-50 dark:border-ink-100 dark:bg-ink-100 dark:text-ink-900'
                      : 'border-ink-200 bg-white text-ink-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TimeInput
              label="Shift start"
              value={settings.shiftStart}
              onChange={value => update(s => ({ ...s, shiftStart: value }))}
              size="compact"
            />
            <TimeInput
              label="Shift end"
              value={settings.shiftEnd}
              onChange={value => update(s => ({ ...s, shiftEnd: value }))}
              size="compact"
            />
            <Field label="Commute (min)">
              <input
                type="number"
                value={settings.commuteMinutes}
                onChange={e =>
                  update(s => ({ ...s, commuteMinutes: parseInt(e.target.value, 10) || 0 }))
                }
                className="input"
              />
            </Field>
            <TimeInput
              label="Gym target"
              value={settings.gymTargetTime}
              onChange={value => update(s => ({ ...s, gymTargetTime: value }))}
              size="compact"
            />
            <TimeInput
              label="Target sleep start"
              value={settings.targetSleepStart}
              onChange={value => update(s => ({ ...s, targetSleepStart: value }))}
              size="compact"
            />
            <TimeInput
              label="Target wake time"
              value={settings.targetWakeTime}
              onChange={value => update(s => ({ ...s, targetWakeTime: value }))}
              size="compact"
            />
          </div>
        </section>

        <section className="card flex flex-col gap-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Targets</div>
          <Field label={`Movement phase — ${PHASE_LABEL[settings.movementPhase]}`}>
            <input
              type="range"
              min={1}
              max={5}
              value={settings.movementPhase}
              onChange={e =>
                update(s => ({
                  ...s,
                  movementPhase: parseInt(e.target.value, 10) as 1 | 2 | 3 | 4 | 5,
                }))
              }
              className="w-full"
            />
          </Field>
          <Field label={`Tech-free goal: ${settings.techFreeGoalMinutes} min/day`}>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={settings.techFreeGoalMinutes}
              onChange={e =>
                update(s => ({ ...s, techFreeGoalMinutes: parseInt(e.target.value, 10) }))
              }
              className="w-full"
            />
          </Field>
        </section>

        <section className="card flex flex-col gap-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Reminders (display only for MVP)</div>
          <TimeInput
            label="After Waking reminder"
            value={settings.reminderPreferences.afterWaking ?? '17:30'}
            onChange={value =>
              update(s => ({
                ...s,
                reminderPreferences: { ...s.reminderPreferences, afterWaking: value },
              }))
            }
            onClear={() =>
              update(s => ({
                ...s,
                reminderPreferences: { ...s.reminderPreferences, afterWaking: null },
              }))
            }
            size="compact"
          />
          <TimeInput
            label="Mid-Shift reminder"
            value={settings.reminderPreferences.midShift ?? '02:00'}
            onChange={value =>
              update(s => ({
                ...s,
                reminderPreferences: { ...s.reminderPreferences, midShift: value },
              }))
            }
            onClear={() =>
              update(s => ({
                ...s,
                reminderPreferences: { ...s.reminderPreferences, midShift: null },
              }))
            }
            size="compact"
          />
          <TimeInput
            label="Before Sleep reminder"
            value={settings.reminderPreferences.beforeSleep ?? '07:00'}
            onChange={value =>
              update(s => ({
                ...s,
                reminderPreferences: { ...s.reminderPreferences, beforeSleep: value },
              }))
            }
            onClear={() =>
              update(s => ({
                ...s,
                reminderPreferences: { ...s.reminderPreferences, beforeSleep: null },
              }))
            }
            size="compact"
          />
          <p className="text-xs text-ink-400">
            Native push notifications come in Phase 2. For now these times are saved for reference.
          </p>
        </section>

        <section className="card flex flex-col gap-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Tone mix</div>
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Adjust how often each voice shows up. Crash days only sample from the soft tones.
          </p>
          {(Object.keys(settings.tonePreferences) as ToneStyle[]).map(tone => (
            <div key={tone} className="flex items-center gap-3">
              <span className="w-32 text-sm">{TONE_LABEL[tone]}</span>
              <input
                type="range"
                min={0}
                max={3}
                step={0.5}
                value={settings.tonePreferences[tone]}
                onChange={e => toneSliderChange(tone, parseFloat(e.target.value))}
                className="flex-1"
              />
              <span className="w-8 text-right text-xs tabular-nums text-ink-400">
                {settings.tonePreferences[tone]}
              </span>
            </div>
          ))}
        </section>

        <section className="card flex flex-col gap-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Theme</div>
          <div className="grid grid-cols-3 gap-2">
            {(['system', 'light', 'dark'] as const).map(opt => (
              <button
                key={opt}
                onClick={() => update(s => ({ ...s, darkMode: opt }))}
                className={`rounded-2xl border px-3 py-2 text-sm capitalize transition ${
                  settings.darkMode === opt
                    ? 'border-ink-700 bg-ink-700 text-ink-50 dark:border-ink-100 dark:bg-ink-100 dark:text-ink-900'
                    : 'border-ink-200 bg-white text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </section>

        <section className="card flex flex-col gap-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Data</div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={exportJSON} className="btn-secondary text-sm">
              Export JSON
            </button>
            <button onClick={exportCSV} className="btn-secondary text-sm">
              Export CSV
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="btn-secondary text-sm">
              Import JSON
            </button>
            <button onClick={loadSeedData} className="btn-secondary text-sm">
              Load sample data
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={onImportFile}
          />
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="btn-ghost text-sm">
              Reset all data
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-ink-300 bg-ink-100 px-3 py-2 dark:border-ink-600 dark:bg-ink-700">
              <span className="text-sm">Erase all logs and settings?</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl px-3 py-1 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await resetAll();
                    reset();
                    setConfirmReset(false);
                  }}
                  className="rounded-xl bg-rose-500 px-3 py-1 text-sm text-white"
                >
                  Yes, erase
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="card text-xs text-ink-500 dark:text-ink-400">
          <div className="text-xs uppercase tracking-wide text-ink-400">Note</div>
          <p className="mt-2">
            This app helps track lifestyle patterns. It does not diagnose or treat medical conditions. If severe sleep
            issues, brain fog, or health symptoms continue, speak with a healthcare professional.
          </p>
        </section>

        <p className="px-1 text-center text-[11px] text-ink-400">v0.1 MVP · local-first · no account needed</p>
      </main>
    </>
  );
}
