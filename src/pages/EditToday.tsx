import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogs } from '../hooks/useLogs';
import { AppHeader } from '../components/AppHeader';
import { CheckInLoading } from '../components/CheckInLoading';
import { Field, OptionGrid } from '../components/OptionGrid';
import { TimeInput } from '../components/TimeInput';
import { isCycleDate } from '../utils/cycleDate';
import { computeSleepDuration, formatDuration } from '../utils/sleepMath';

export default function EditToday() {
  const { isLoaded } = useLogs();
  if (!isLoaded) return <CheckInLoading title="Edit Today" />;
  return <EditTodayForm />;
}

function EditTodayForm() {
  const { todayLog, todayCycleDate, saveTodayLog, loadByDate, setTodayCycleDate } = useLogs();
  const navigate = useNavigate();
  const [cycleDate, setCycleDate] = useState(todayCycleDate);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const cycleDateValid = isCycleDate(cycleDate);

  // Mirror state for every editable field. Re-seed whenever the user picks a
  // different cycleDate so the form reflects the saved log for that day,
  // not whatever was on screen for the previously selected day.
  const [sleepStart, setSleepStart] = useState(todayLog?.sleep.sleepStart ?? '');
  const [wakeTime, setWakeTime] = useState(todayLog?.sleep.wakeTime ?? '');
  const [broken, setBroken] = useState<boolean | null>(todayLog?.sleep.brokenSleep ?? null);
  const [quality, setQuality] = useState<number | null>(todayLog?.sleep.sleepQuality ?? null);
  const [brainActive, setBrainActive] = useState<boolean | null>(
    todayLog?.sleep.brainActiveBeforeSleep ?? null
  );
  const [steps, setSteps] = useState<string>(
    todayLog?.movement.stepEstimate?.toString() ?? ''
  );
  const [walkedOutside, setWalkedOutside] = useState<boolean | null>(
    todayLog?.movement.walkedOutside ?? null
  );
  const [gymCompleted, setGymCompleted] = useState<boolean | null>(
    todayLog?.gym.completed ?? null
  );
  const [foodFlags, setFoodFlags] = useState({
    noJunk: todayLog?.food.noJunk ?? null,
    waterDone: todayLog?.food.waterDone ?? null,
    proteinDone: todayLog?.food.proteinDone ?? null,
    fruitDone: todayLog?.food.fruitDone ?? null,
    vegetablesDone: todayLog?.food.vegetablesDone ?? null,
  });
  const [recovery, setRecovery] = useState({
    silenceOrBreathingDone: todayLog?.recovery.silenceOrBreathingDone ?? null,
    lowStimulationBlock: todayLog?.recovery.lowStimulationBlock ?? null,
    calmResetAfterWork: todayLog?.recovery.calmResetAfterWork ?? null,
    negativeContentAvoided: todayLog?.recovery.negativeContentAvoided ?? null,
    sunlightExposure: todayLog?.recovery.sunlightExposure ?? null,
  });
  const [techFreeMin, setTechFreeMin] = useState<string>(
    todayLog?.techFree.minutes?.toString() ?? ''
  );
  const [notes, setNotes] = useState(todayLog?.sleep.notes ?? '');

  useEffect(() => {
    let cancelled = false;
    if (cycleDate === todayCycleDate) return;
    if (!cycleDateValid) return;
    void loadByDate(cycleDate).then(log => {
      if (cancelled) return;
      setSleepStart(log?.sleep.sleepStart ?? '');
      setWakeTime(log?.sleep.wakeTime ?? '');
      setBroken(log?.sleep.brokenSleep ?? null);
      setQuality(log?.sleep.sleepQuality ?? null);
      setBrainActive(log?.sleep.brainActiveBeforeSleep ?? null);
      setSteps(log?.movement.stepEstimate?.toString() ?? '');
      setWalkedOutside(log?.movement.walkedOutside ?? null);
      setGymCompleted(log?.gym.completed ?? null);
      setFoodFlags({
        noJunk: log?.food.noJunk ?? null,
        waterDone: log?.food.waterDone ?? null,
        proteinDone: log?.food.proteinDone ?? null,
        fruitDone: log?.food.fruitDone ?? null,
        vegetablesDone: log?.food.vegetablesDone ?? null,
      });
      setRecovery({
        silenceOrBreathingDone: log?.recovery.silenceOrBreathingDone ?? null,
        lowStimulationBlock: log?.recovery.lowStimulationBlock ?? null,
        calmResetAfterWork: log?.recovery.calmResetAfterWork ?? null,
        negativeContentAvoided: log?.recovery.negativeContentAvoided ?? null,
        sunlightExposure: log?.recovery.sunlightExposure ?? null,
      });
      setTechFreeMin(log?.techFree.minutes?.toString() ?? '');
      setNotes(log?.sleep.notes ?? '');
    });
    return () => {
      cancelled = true;
    };
  }, [cycleDate, cycleDateValid, todayCycleDate, loadByDate]);

  function flag<T extends Record<string, boolean | null>>(
    obj: T,
    setter: (n: T) => void,
    key: keyof T
  ) {
    setter({ ...obj, [key]: obj[key] === true ? false : true });
  }

  async function save() {
    if (!cycleDateValid) {
      setSaveError('Pick a valid date before saving.');
      return;
    }
    setSaveError(null);
    setSubmitting(true);
    const parsedSteps = steps ? Math.max(0, parseInt(steps, 10) || 0) : null;
    const parsedTechFree = techFreeMin ? Math.max(0, parseInt(techFreeMin, 10) || 0) : null;
    try {
      await saveTodayLog(cycleDate, current => {
        const gym = {
          ...current.gym,
          completed: gymCompleted,
        };
        if (gymCompleted === true) {
          gym.alternativeCompleted = null;
          gym.skippedReason = null;
        } else if (gymCompleted === false && gym.alternativeCompleted == null) {
          gym.skippedReason = gym.skippedReason ?? 'no_reason';
        }

        return {
          ...current,
          sleep: {
            ...current.sleep,
            sleepStart: sleepStart || null,
            wakeTime: wakeTime || null,
            totalSleepMinutes: computeSleepDuration(sleepStart || null, wakeTime || null),
            brokenSleep: broken,
            sleepQuality: (quality as 1 | 2 | 3 | 4 | 5 | null) ?? null,
            brainActiveBeforeSleep: brainActive,
            notes,
          },
          movement: {
            ...current.movement,
            stepEstimate: parsedSteps,
            walkedOutside,
          },
          gym,
          food: { ...current.food, ...foodFlags },
          recovery: { ...current.recovery, ...recovery },
          techFree: {
            ...current.techFree,
            minutes: parsedTechFree,
            completed: parsedTechFree != null ? parsedTechFree > 0 : current.techFree.completed,
          },
        };
      });
      setTodayCycleDate(cycleDate);
      navigate('/');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Save failed. Try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <AppHeader title="Edit Today" subtitle="Adjust any field" back />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4 pb-12">
        <Field label="Cycle date">
          <input
            type="date"
            value={cycleDate}
            required
            aria-invalid={!cycleDateValid}
            onChange={e => setCycleDate(e.target.value)}
            className="input"
          />
          {!cycleDateValid && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              Pick a valid date. Cleared dates are not saved.
            </p>
          )}
        </Field>

        <section className="card space-y-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Sleep</div>
          <div className="grid grid-cols-2 gap-3">
            <TimeInput
              label="Sleep start"
              value={sleepStart || '00:00'}
              onChange={setSleepStart}
              onClear={() => setSleepStart('')}
              size="compact"
            />
            <TimeInput
              label="Wake time"
              value={wakeTime || '00:00'}
              onChange={setWakeTime}
              onClear={() => setWakeTime('')}
              size="compact"
            />
          </div>
          <div className="text-xs text-ink-500 dark:text-ink-400">
            Duration: {formatDuration(computeSleepDuration(sleepStart || null, wakeTime || null))}
          </div>
          <Field label="Broken sleep">
            <OptionGrid
              options={[
                { value: true, label: 'Broken' },
                { value: false, label: 'Continuous' },
              ]}
              value={broken}
              onChange={v => setBroken(v as boolean)}
            />
          </Field>
          <Field label="Quality (1-5)">
            <OptionGrid
              options={[1, 2, 3, 4, 5].map(n => ({ value: n, label: n.toString() }))}
              value={quality}
              onChange={v => setQuality(v as number)}
              columns={3}
            />
          </Field>
          <Field label="Brain active before sleep?">
            <OptionGrid
              options={[
                { value: true, label: 'Yes' },
                { value: false, label: 'No' },
              ]}
              value={brainActive}
              onChange={v => setBrainActive(v as boolean)}
            />
          </Field>
        </section>

        <section className="card space-y-3">
          <div className="text-xs uppercase tracking-wide text-ink-400">Movement & gym</div>
          <Field label="Steps (estimate)">
            <input
              type="number"
              min={0}
              value={steps}
              onChange={e => setSteps(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Walked outside?">
            <OptionGrid
              options={[
                { value: true, label: 'Yes' },
                { value: false, label: 'No' },
              ]}
              value={walkedOutside}
              onChange={v => setWalkedOutside(v as boolean)}
            />
          </Field>
          <Field label="Gym completed?">
            <OptionGrid
              options={[
                { value: true, label: 'Yes' },
                { value: false, label: 'No' },
              ]}
              value={gymCompleted}
              onChange={v => setGymCompleted(v as boolean)}
            />
          </Field>
        </section>

        <section className="card space-y-2">
          <div className="text-xs uppercase tracking-wide text-ink-400">Food</div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(foodFlags) as (keyof typeof foodFlags)[]).map(k => {
              const labels: Record<typeof k, string> = {
                noJunk: 'No junk',
                waterDone: 'Water',
                proteinDone: 'Protein',
                fruitDone: 'Fruit',
                vegetablesDone: 'Vegetables',
              };
              const v = foodFlags[k];
              return (
                <button
                  key={k}
                  onClick={() => flag(foodFlags, setFoodFlags, k)}
                  className={`rounded-2xl border px-3 py-2 text-left text-sm transition ${
                    v === true
                      ? 'border-sage-500 bg-sage-100 text-sage-700 dark:bg-sage-700/20 dark:text-sage-300'
                      : 'border-ink-200 bg-white text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
                  }`}
                >
                  {labels[k]} {v === true ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </section>

        <section className="card space-y-2">
          <div className="text-xs uppercase tracking-wide text-ink-400">Recovery</div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(recovery) as (keyof typeof recovery)[]).map(k => {
              const labels: Record<typeof k, string> = {
                silenceOrBreathingDone: 'Silence / breath',
                lowStimulationBlock: 'Low-stim block',
                calmResetAfterWork: 'Calm reset',
                negativeContentAvoided: 'No negative content',
                sunlightExposure: 'Sunlight (bonus)',
              };
              const v = recovery[k];
              return (
                <button
                  key={k}
                  onClick={() => flag(recovery, setRecovery, k)}
                  className={`rounded-2xl border px-3 py-2 text-left text-sm transition ${
                    v === true
                      ? 'border-sage-500 bg-sage-100 text-sage-700 dark:bg-sage-700/20 dark:text-sage-300'
                      : 'border-ink-200 bg-white text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
                  }`}
                >
                  {labels[k]} {v === true ? '✓' : ''}
                </button>
              );
            })}
          </div>
        </section>

        <section className="card space-y-2">
          <div className="text-xs uppercase tracking-wide text-ink-400">Tech-free</div>
          <Field label="Minutes">
            <input
              type="number"
              min={0}
              value={techFreeMin}
              onChange={e => setTechFreeMin(e.target.value)}
              className="input"
            />
          </Field>
        </section>

        <section className="card space-y-2">
          <div className="text-xs uppercase tracking-wide text-ink-400">Reflection</div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="One sentence is plenty."
            className="input min-h-[100px] resize-none"
          />
        </section>

        {saveError && (
          <p className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200">
            {saveError}
          </p>
        )}
        <button
          onClick={save}
          disabled={!cycleDateValid || submitting}
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Save changes'}
        </button>
      </main>
    </>
  );
}
