import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogs } from '../hooks/useLogs';
import { AppHeader } from '../components/AppHeader';
import { CheckInStep } from '../components/CheckInStep';
import { Field, OptionGrid, YesNo } from '../components/OptionGrid';
import { computeSleepDuration, formatDuration } from '../utils/sleepMath';
import { computeMode, MODE_BLURB, MODE_LABEL } from '../utils/mode';
import type { Level3 } from '../types';

const QUALITY_OPTIONS = [
  { value: 1, label: '1', caption: 'Awful' },
  { value: 2, label: '2', caption: 'Poor' },
  { value: 3, label: '3', caption: 'Okay' },
  { value: 4, label: '4', caption: 'Good' },
  { value: 5, label: '5', caption: 'Great' },
];

const LEVEL_OPTIONS = [
  { value: 'low' as Level3, label: 'Low', emoji: '🌫️' },
  { value: 'medium' as Level3, label: 'Medium', emoji: '🌤️' },
  { value: 'high' as Level3, label: 'High', emoji: '☀️' },
];

const FOG_OPTIONS = [
  { value: 'high' as Level3, label: 'High', emoji: '🌫️', caption: 'Heavy' },
  { value: 'medium' as Level3, label: 'Medium', emoji: '🌤️', caption: 'Hazy' },
  { value: 'low' as Level3, label: 'Low', emoji: '☀️', caption: 'Clear' },
];

export default function AfterWaking() {
  const { todayLog, todayCycleDate, saveTodayLog } = useLogs();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const total = 7;

  const [sleepStart, setSleepStart] = useState(todayLog?.sleep.sleepStart ?? '07:30');
  const [wakeTime, setWakeTime] = useState(todayLog?.sleep.wakeTime ?? '15:00');
  const [broken, setBroken] = useState<boolean | null>(todayLog?.sleep.brokenSleep ?? null);
  const [quality, setQuality] = useState<number | null>(todayLog?.sleep.sleepQuality ?? null);
  const [fog, setFog] = useState<Level3 | null>(todayLog?.brainFog.brainFogLevel ?? null);
  const [energy, setEnergy] = useState<Level3 | null>(todayLog?.brainFog.energyLevel ?? null);

  const duration = computeSleepDuration(sleepStart, wakeTime);
  const previewMode = computeMode({
    sleepStart,
    wakeTime,
    totalSleepMinutes: duration,
    isApproximate: true,
    brokenSleep: broken,
    sleepQuality: (quality as 1 | 2 | 3 | 4 | 5 | null) ?? null,
    brainActiveBeforeSleep: null,
    notes: '',
  });

  function next() {
    setStep(s => Math.min(total, s + 1));
  }
  function back() {
    setStep(s => Math.max(1, s - 1));
  }

  async function commit() {
    await saveTodayLog(todayCycleDate, current => ({
      ...current,
      sleep: {
        ...current.sleep,
        sleepStart,
        wakeTime,
        totalSleepMinutes: duration,
        isApproximate: true,
        brokenSleep: broken,
        sleepQuality: (quality as 1 | 2 | 3 | 4 | 5 | null) ?? null,
      },
      brainFog: {
        ...current.brainFog,
        brainFogLevel: fog,
        energyLevel: energy,
      },
      checkIns: [
        ...current.checkIns.filter(c => c.type !== 'after_waking'),
        {
          type: 'after_waking',
          completedAt: new Date().toISOString(),
          answers: { sleepStart, wakeTime, broken, quality, fog, energy },
        },
      ],
    }));
    navigate('/');
  }

  return (
    <>
      <AppHeader title="After Waking" subtitle="Log how the night went" back />
      {step === 1 && (
        <CheckInStep
          step={1}
          total={total}
          title="What time did you sleep?"
          caption="Approximate is fine."
          onNext={next}
          onSkip={next}
        >
          <Field label="Sleep start">
            <input
              type="time"
              value={sleepStart}
              onChange={e => setSleepStart(e.target.value)}
              className="input"
            />
          </Field>
        </CheckInStep>
      )}

      {step === 2 && (
        <CheckInStep
          step={2}
          total={total}
          title="What time did you wake up?"
          caption="Round to the nearest 15 minutes."
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <Field label="Wake time">
            <input
              type="time"
              value={wakeTime}
              onChange={e => setWakeTime(e.target.value)}
              className="input"
            />
          </Field>
          <div className="mt-2 text-sm text-ink-500 dark:text-ink-400">
            Duration: <span className="font-medium">{formatDuration(duration)}</span>
          </div>
        </CheckInStep>
      )}

      {step === 3 && (
        <CheckInStep
          step={3}
          total={total}
          title="Was sleep broken?"
          caption="Did you wake up multiple times?"
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <YesNo value={broken} onChange={setBroken} yesLabel="Broken" noLabel="Mostly solid" />
        </CheckInStep>
      )}

      {step === 4 && (
        <CheckInStep
          step={4}
          total={total}
          title="Sleep quality"
          caption="How rested do you feel right now?"
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <OptionGrid
            options={QUALITY_OPTIONS}
            value={quality}
            onChange={v => setQuality(v as number)}
            columns={3}
          />
        </CheckInStep>
      )}

      {step === 5 && (
        <CheckInStep
          step={5}
          total={total}
          title="Brain fog right now"
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <OptionGrid options={FOG_OPTIONS} value={fog} onChange={v => setFog(v as Level3)} columns={3} />
        </CheckInStep>
      )}

      {step === 6 && (
        <CheckInStep
          step={6}
          total={total}
          title="Energy level"
          onBack={back}
          onNext={next}
          onSkip={next}
        >
          <OptionGrid
            options={LEVEL_OPTIONS}
            value={energy}
            onChange={v => setEnergy(v as Level3)}
            columns={3}
          />
        </CheckInStep>
      )}

      {step === 7 && (
        <CheckInStep
          step={7}
          total={total}
          title="Today’s mode"
          caption="Calculated from your sleep. Use this as the day’s shape."
          onBack={back}
          onNext={commit}
          nextLabel="Save"
        >
          <div className="card space-y-2">
            <div className="text-xs uppercase tracking-wide text-ink-400">Mode</div>
            <div className="font-display text-2xl">{MODE_LABEL[previewMode]}</div>
            <p className="text-sm text-ink-500 dark:text-ink-400">{MODE_BLURB[previewMode]}</p>
            <div className="mt-2 text-xs text-ink-400">
              Sleep: {formatDuration(duration)} · quality {quality ?? '-'}
              {broken === true && ' · broken'}
            </div>
          </div>
        </CheckInStep>
      )}

      <div className="h-16" />
    </>
  );
}
