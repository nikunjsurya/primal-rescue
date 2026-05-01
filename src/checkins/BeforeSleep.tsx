import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogs } from '../hooks/useLogs';
import { useSettings } from '../hooks/useSettings';
import { AppHeader } from '../components/AppHeader';
import { CheckInLoading } from '../components/CheckInLoading';
import { CheckInStep } from '../components/CheckInStep';
import { Field, OptionGrid, YesNo } from '../components/OptionGrid';
import { shiftCycleDate } from '../utils/cycleDate';

const SLEEP_TARGETS = [
  { value: '06:00', label: '6 hours', caption: 'Survival floor' },
  { value: '07:00', label: '7 hours', caption: 'Solid' },
  { value: '08:00', label: '8 hours', caption: 'Build' },
];

const FOOD_OPTIONS = [
  { key: 'noJunk' as const, label: 'No junk' },
  { key: 'waterDone' as const, label: 'Water' },
  { key: 'proteinDone' as const, label: 'Protein' },
  { key: 'fruitDone' as const, label: 'Fruit' },
  { key: 'vegetablesDone' as const, label: 'Vegetables' },
];

export default function BeforeSleep() {
  const { isLoaded } = useLogs();
  if (!isLoaded) return <CheckInLoading title="Before Sleep" />;
  return <BeforeSleepForm />;
}

function BeforeSleepForm() {
  const { settings } = useSettings();
  const { todayLog, todayCycleDate, saveTodayLog, setTodayCycleDate } = useLogs();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const total = 7;

  const [food, setFood] = useState({
    noJunk: todayLog?.food.noJunk ?? null,
    waterDone: todayLog?.food.waterDone ?? null,
    proteinDone: todayLog?.food.proteinDone ?? null,
    fruitDone: todayLog?.food.fruitDone ?? null,
    vegetablesDone: todayLog?.food.vegetablesDone ?? null,
  });

  const [movementOrGym, setMovementOrGym] = useState<'gym' | 'alt' | 'none' | null>(
    todayLog?.gym.completed
      ? 'gym'
      : todayLog?.gym.alternativeCompleted
      ? 'alt'
      : todayLog?.gym.completed === false
      ? 'none'
      : null
  );

  const [techFreeDone, setTechFreeDone] = useState<boolean | null>(
    todayLog?.techFree.completed ?? null
  );
  const [techFreeMinutes, setTechFreeMinutes] = useState<number>(
    todayLog?.techFree.minutes ?? settings.techFreeGoalMinutes
  );

  const [recoveryDone, setRecoveryDone] = useState<boolean | null>(
    todayLog?.recovery.silenceOrBreathingDone ?? null
  );
  const [screenBeforeSleep, setScreenBeforeSleep] = useState<boolean | null>(
    todayLog?.sleep.brainActiveBeforeSleep ?? null
  );
  const [tomorrowSleepTarget, setTomorrowSleepTarget] = useState<string>('07:00');
  const [reflection, setReflection] = useState<string>(todayLog?.sleep.notes ?? '');

  function next() {
    setStep(s => Math.min(total, s + 1));
  }
  function back() {
    setStep(s => Math.max(1, s - 1));
  }
  function toggleFood(key: keyof typeof food) {
    setFood(f => ({ ...f, [key]: f[key] === true ? false : true }));
  }

  async function commit() {
    await saveTodayLog(todayCycleDate, current => {
      const gym = { ...current.gym };
      if (movementOrGym === 'gym') {
        gym.completed = true;
        gym.alternativeCompleted = null;
        gym.skippedReason = null;
      } else if (movementOrGym === 'alt') {
        gym.completed = false;
        gym.alternativeCompleted = current.gym.alternativeCompleted ?? 'walk_10';
        gym.skippedReason = null;
      } else if (movementOrGym === 'none') {
        gym.completed = false;
        gym.alternativeCompleted = null;
        gym.skippedReason = current.gym.skippedReason ?? 'no_reason';
      }

      return {
        ...current,
        food: { ...current.food, ...food },
        gym,
        techFree: {
          ...current.techFree,
          completed: techFreeDone,
          minutes: techFreeMinutes,
        },
        recovery: {
          ...current.recovery,
          silenceOrBreathingDone: recoveryDone,
          calmResetAfterWork: recoveryDone ?? current.recovery.calmResetAfterWork,
        },
        sleep: {
          ...current.sleep,
          brainActiveBeforeSleep: screenBeforeSleep,
          notes: reflection,
        },
        checkIns: [
          ...current.checkIns.filter(c => c.type !== 'before_sleep'),
          {
            type: 'before_sleep',
            completedAt: new Date().toISOString(),
            answers: {
              food,
              movementOrGym,
              techFreeDone,
              techFreeMinutes,
              recoveryDone,
              screenBeforeSleep,
              tomorrowSleepTarget,
              reflection,
            },
          },
        ],
      };
    });
    setTodayCycleDate(shiftCycleDate(todayCycleDate, 1));
    navigate('/');
  }

  return (
    <>
      <AppHeader title="Before Sleep" subtitle="Wrap up the day" back />
      {step === 1 && (
        <CheckInStep
          step={1}
          total={total}
          title="Food checklist"
          caption="Check what actually got done. Skip if not sure."
          onNext={next}
          onSkip={next}
        >
          <div className="grid grid-cols-2 gap-2">
            {FOOD_OPTIONS.map(o => {
              const v = food[o.key];
              return (
                <button
                  key={o.key}
                  onClick={() => toggleFood(o.key)}
                  className={`rounded-2xl border px-3 py-3 text-left transition active:scale-[0.98] ${
                    v === true
                      ? 'border-sage-500 bg-sage-100 text-sage-700 dark:bg-sage-700/20 dark:text-sage-300'
                      : 'border-ink-200 bg-white text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{o.label}</span>
                    <span className="text-sm">{v === true ? '✓' : '·'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </CheckInStep>
      )}

      {step === 2 && (
        <CheckInStep step={2} total={total} title="Movement or gym" onBack={back} onNext={next} onSkip={next}>
          <OptionGrid
            options={[
              { value: 'gym', label: 'Gym session', emoji: '🏋️' },
              { value: 'alt', label: 'Alternative', emoji: '🚶', caption: 'Walk, stretch, three movements' },
              { value: 'none', label: 'Skipped', emoji: '·' },
            ]}
            value={movementOrGym}
            onChange={v => setMovementOrGym(v as 'gym' | 'alt' | 'none')}
            columns={3}
          />
        </CheckInStep>
      )}

      {step === 3 && (
        <CheckInStep
          step={3}
          total={total}
          title="Tech-free time"
          caption={`Goal: ${settings.techFreeGoalMinutes} minutes. Approximate is fine.`}
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <div className="space-y-3">
            <YesNo
              value={techFreeDone}
              onChange={setTechFreeDone}
              yesLabel="Done"
              noLabel="Did not happen"
            />
            <Field label="Minutes (rough)">
              <input
                type="number"
                min={0}
                max={240}
                value={techFreeMinutes}
                onChange={e => setTechFreeMinutes(parseInt(e.target.value, 10) || 0)}
                className="input"
              />
            </Field>
          </div>
        </CheckInStep>
      )}

      {step === 4 && (
        <CheckInStep
          step={4}
          total={total}
          title="5 minutes recovery"
          caption="Silence, breathing, prayer, sitting quietly - any of these count."
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <YesNo value={recoveryDone} onChange={setRecoveryDone} yesLabel="Yes" noLabel="No" />
        </CheckInStep>
      )}

      {step === 5 && (
        <CheckInStep
          step={5}
          total={total}
          title="Screen close to sleep?"
          caption="Was your brain still active in the last hour before sleep?"
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <YesNo
            value={screenBeforeSleep}
            onChange={setScreenBeforeSleep}
            yesLabel="Yes (active)"
            noLabel="No (winding down)"
          />
        </CheckInStep>
      )}

      {step === 6 && (
        <CheckInStep step={6} total={total} title="Tomorrow’s sleep target" onBack={back} onNext={next} onSkip={next}>
          <OptionGrid
            options={SLEEP_TARGETS}
            value={tomorrowSleepTarget}
            onChange={v => setTomorrowSleepTarget(v as string)}
            columns={3}
          />
        </CheckInStep>
      )}

      {step === 7 && (
        <CheckInStep
          step={7}
          total={total}
          title="One reflection note"
          caption="Optional. One sentence is plenty."
          onBack={back}
          onNext={commit}
          onSkip={commit}
          nextLabel="Save & sleep"
        >
          <textarea
            value={reflection}
            onChange={e => setReflection(e.target.value)}
            placeholder="What helped today? What threw the day off?"
            className="input min-h-[120px] resize-none"
          />
        </CheckInStep>
      )}
      <div className="h-16" />
    </>
  );
}
