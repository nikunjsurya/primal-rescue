import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogs } from '../hooks/useLogs';
import { AppHeader } from '../components/AppHeader';
import { CheckInLoading } from '../components/CheckInLoading';
import { CheckInStep } from '../components/CheckInStep';
import { OptionGrid, YesNo } from '../components/OptionGrid';
import type { Level3 } from '../types';

const LEVEL_OPTIONS = [
  { value: 'low' as Level3, label: 'Low', emoji: '🟢' },
  { value: 'medium' as Level3, label: 'Medium', emoji: '🟡' },
  { value: 'high' as Level3, label: 'High', emoji: '🔴' },
];

const MICRO_ACTIONS = [
  'Stand up, stretch your back for 60 seconds.',
  'Drink a full glass of water before the next task.',
  'Step outside for 2 minutes of fresh air.',
  'Eyes off screen for 30 seconds. Look at something far.',
  'One slow box-breath cycle: 4 in, 4 hold, 4 out, 4 hold.',
  'Eat a piece of fruit instead of the next snack craving.',
];

export default function MidShift() {
  const { isLoaded } = useLogs();
  if (!isLoaded) return <CheckInLoading title="Mid-Shift" />;
  return <MidShiftForm />;
}

function MidShiftForm() {
  const { todayLog, todayCycleDate, saveTodayLog } = useLogs();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const total = 7;

  const [waterDone, setWaterDone] = useState<boolean | null>(todayLog?.food.waterDone ?? null);
  const [proteinDone, setProteinDone] = useState<boolean | null>(todayLog?.food.proteinDone ?? null);
  const [noJunk, setNoJunk] = useState<boolean | null>(todayLog?.food.noJunk ?? null);
  const [moved, setMoved] = useState<boolean | null>(
    todayLog?.movement.walkedOutside ?? todayLog?.movement.hitTarget ?? null
  );
  const [fog, setFog] = useState<Level3 | null>(todayLog?.brainFog.brainFogLevel ?? null);
  const [stress, setStress] = useState<Level3 | null>(null);
  const [needsReset, setNeedsReset] = useState<boolean | null>(null);

  const microAction = useMemo(() => {
    const seed = todayCycleDate
      .split('-')
      .reduce((acc, p) => acc + parseInt(p, 10), 0);
    return MICRO_ACTIONS[seed % MICRO_ACTIONS.length];
  }, [todayCycleDate]);

  function next() {
    setStep(s => Math.min(total, s + 1));
  }
  function back() {
    setStep(s => Math.max(1, s - 1));
  }

  async function commit() {
    await saveTodayLog(todayCycleDate, current => ({
      ...current,
      food: {
        ...current.food,
        waterDone: waterDone ?? current.food.waterDone,
        proteinDone: proteinDone ?? current.food.proteinDone,
        noJunk: noJunk ?? current.food.noJunk,
      },
      movement: {
        ...current.movement,
        walkedOutside: moved ?? current.movement.walkedOutside,
      },
      brainFog: {
        ...current.brainFog,
        brainFogLevel: fog ?? current.brainFog.brainFogLevel,
      },
      recovery: {
        ...current.recovery,
        calmResetAfterWork:
          needsReset === true ? false : current.recovery.calmResetAfterWork,
      },
      checkIns: [
        ...current.checkIns.filter(c => c.type !== 'mid_shift'),
        {
          type: 'mid_shift',
          completedAt: new Date().toISOString(),
          answers: { waterDone, proteinDone, noJunk, moved, fog, stress, needsReset },
        },
      ],
    }));
    navigate('/');
  }

  return (
    <>
      <AppHeader title="Mid-Shift" subtitle="Quick status check" back />
      {step === 1 && (
        <CheckInStep step={1} total={total} title="Water done so far?" onNext={next} onSkip={next}>
          <YesNo value={waterDone} onChange={setWaterDone} yesLabel="Yes" noLabel="Not yet" />
        </CheckInStep>
      )}
      {step === 2 && (
        <CheckInStep step={2} total={total} title="Protein meal done?" onBack={back} onNext={next} onSkip={next}>
          <YesNo value={proteinDone} onChange={setProteinDone} yesLabel="Yes" noLabel="Not yet" />
        </CheckInStep>
      )}
      {step === 3 && (
        <CheckInStep step={3} total={total} title="Junk avoided so far?" onBack={back} onNext={next} onSkip={next}>
          <YesNo value={noJunk} onChange={setNoJunk} yesLabel="Clean so far" noLabel="Slipped" />
        </CheckInStep>
      )}
      {step === 4 && (
        <CheckInStep step={4} total={total} title="Steps or movement done?" onBack={back} onNext={next} onSkip={next}>
          <YesNo value={moved} onChange={setMoved} yesLabel="Yes" noLabel="Not yet" />
        </CheckInStep>
      )}
      {step === 5 && (
        <CheckInStep step={5} total={total} title="Brain fog right now" onBack={back} onNext={next} onSkip={next}>
          <OptionGrid options={LEVEL_OPTIONS} value={fog} onChange={v => setFog(v as Level3)} columns={3} />
        </CheckInStep>
      )}
      {step === 6 && (
        <CheckInStep step={6} total={total} title="Stress level" onBack={back} onNext={next} onSkip={next}>
          <OptionGrid options={LEVEL_OPTIONS} value={stress} onChange={v => setStress(v as Level3)} columns={3} />
        </CheckInStep>
      )}
      {step === 7 && (
        <CheckInStep
          step={7}
          total={total}
          title="Need a recovery reset?"
          caption="One micro-action to interrupt the loop."
          onBack={back}
          onNext={commit}
          nextLabel="Save"
        >
          <div className="space-y-3">
            <YesNo value={needsReset} onChange={setNeedsReset} yesLabel="Yes" noLabel="Pushing through" />
            <div className="card">
              <div className="text-xs uppercase tracking-wide text-ink-400">Suggested micro-action</div>
              <p className="mt-1 font-display text-base">{microAction}</p>
            </div>
          </div>
        </CheckInStep>
      )}
      <div className="h-16" />
    </>
  );
}
