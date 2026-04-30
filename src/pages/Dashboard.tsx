import { Link } from 'react-router-dom';
import { useLogs } from '../hooks/useLogs';
import { useSettings } from '../hooks/useSettings';
import { AppHeader } from '../components/AppHeader';
import { ModeBadge } from '../components/ModeBadge';
import { PageVisual } from '../components/PageVisual';
import { ToneMessage } from '../components/ToneMessage';
import { PillarCard } from '../components/PillarCard';
import { ScoreBar } from '../components/ScoreBar';
import { pillarScores, PILLAR_ORDER, scoreWindow } from '../utils/scoring';
import { MODE_BLURB } from '../utils/mode';
import { MODE_GOALS, type ModeGoal } from '../data/modeRecommendations';
import { formatCycleDate } from '../utils/cycleDate';
import { formatDuration } from '../utils/sleepMath';

function nextCheckIn(log: ReturnType<typeof useLogs>['todayLog']): {
  type: 'after_waking' | 'mid_shift' | 'before_sleep';
  label: string;
  to: string;
} | null {
  if (!log) return null;
  const types = log.checkIns.map(c => c.type);
  if (!types.includes('after_waking'))
    return { type: 'after_waking', label: 'After Waking', to: '/checkin/after-waking' };
  if (!types.includes('mid_shift'))
    return { type: 'mid_shift', label: 'Mid-Shift', to: '/checkin/mid-shift' };
  if (!types.includes('before_sleep'))
    return { type: 'before_sleep', label: 'Before Sleep', to: '/checkin/before-sleep' };
  return null;
}

function goalIdFor(mode: string, goal: ModeGoal, index: number): string {
  return `${mode}:${index}:${goal.pillar}:${goal.text}`;
}

export default function Dashboard() {
  const { settings } = useSettings();
  const { todayLog, todayCycleDate, logs, saveTodayLog } = useLogs();
  if (!todayLog) return null;

  const todayMode = todayLog.mode;
  const scores = pillarScores(todayLog, settings.techFreeGoalMinutes);
  const goals = MODE_GOALS[todayMode];
  const completedGoalIds = new Set(todayLog.plan?.completedGoalIds ?? []);
  const next = nextCheckIn(todayLog);
  const hasAnyLog = logs.some(l => l.dailyScore > 0);
  const weekly = scoreWindow(logs, 7);
  const sleepDuration = todayLog.sleep.totalSleepMinutes;

  // Find lowest-scoring pillar to suggest where attention should go.
  const lowest = PILLAR_ORDER.reduce(
    (acc, p) => (scores[p] < acc.value ? { key: p, value: scores[p] } : acc),
    { key: PILLAR_ORDER[0], value: 100 }
  );

  function togglePlanGoal(goal: ModeGoal, index: number, checked: boolean) {
    const goalId = goalIdFor(todayMode, goal, index);
    void saveTodayLog(todayCycleDate, current => {
      const nextGoalIds = new Set(current.plan?.completedGoalIds ?? []);
      if (checked) {
        nextGoalIds.add(goalId);
      } else {
        nextGoalIds.delete(goalId);
      }

      return {
        ...current,
        plan: {
          completedGoalIds: [...nextGoalIds],
        },
      };
    });
  }

  return (
    <>
      <AppHeader
        title="Today"
        subtitle={formatCycleDate(todayCycleDate)}
        trailing={<ModeBadge mode={todayLog.mode} size="sm" />}
      />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <PageVisual src="/reset-visual.svg" alt="Night-shift recovery ritual" shape="hero" />

        <section className="card flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wide text-ink-400">Today’s mode</div>
              <h2 className="font-display text-2xl leading-tight">
                {{
                  crash: 'Survive softly.',
                  low_sleep: 'Light day.',
                  normal: 'Steady day.',
                  build: 'Strong day.',
                }[todayLog.mode]}
              </h2>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
                {MODE_BLURB[todayLog.mode]}
              </p>
            </div>
            <div className="text-right">
              <div className="font-display text-4xl leading-none">{todayLog.dailyScore}</div>
              <div className="text-[10px] text-ink-400">today’s score</div>
            </div>
          </div>
          <ScoreBar value={todayLog.dailyScore} tone="ink" />
          <div className="flex items-center justify-between text-xs text-ink-500 dark:text-ink-400">
            <span>
              Sleep: {formatDuration(sleepDuration)}
              {todayLog.sleep.brokenSleep === true && ' (broken)'}
            </span>
            <span>7-day avg: {weekly}</span>
          </div>
        </section>

        <ToneMessage
          mode={todayLog.mode}
          prefs={settings.tonePreferences}
          cycleDate={todayCycleDate}
        />

        {next ? (
          <Link
            to={next.to}
            className="card flex items-center justify-between gap-3 hover:-translate-y-0.5"
          >
            <div>
              <div className="text-xs uppercase tracking-wide text-ink-400">Next check-in</div>
              <div className="mt-0.5 font-display text-xl">{next.label}</div>
              <div className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">
                {next.type === 'after_waking' && 'Log how you woke up'}
                {next.type === 'mid_shift' && 'Quick mid-shift status'}
                {next.type === 'before_sleep' && 'Wrap up the day'}
              </div>
            </div>
            <span className="btn-primary">Start</span>
          </Link>
        ) : (
          <div className="card text-center">
            <div className="text-xs uppercase tracking-wide text-ink-400">All check-ins done</div>
            <p className="mt-1 font-display text-lg">Rest well. Tomorrow restarts the cycle.</p>
          </div>
        )}

        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs uppercase tracking-wide text-ink-400">Today’s plan</h3>
            <span className="text-[11px] text-ink-400">{goals.length} small actions</span>
          </div>
          <div className="card space-y-2">
            {goals.map((goal, i) => {
              const goalId = goalIdFor(todayMode, goal, i);
              const isChecked = completedGoalIds.has(goalId);
              return (
                <label
                  key={goalId}
                  className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-ink-50 dark:hover:bg-ink-700/50"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={event => togglePlanGoal(goal, i, event.currentTarget.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-ink-700 dark:accent-ink-100"
                  />
                  <span className={isChecked ? 'text-ink-400 line-through' : undefined}>
                    {goal.text}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs uppercase tracking-wide text-ink-400">Six pillars</h3>
            <span className="text-[11px] text-ink-400">
              Focus: {lowest.key === 'techFree' ? 'Tech-Free' : lowest.key}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {PILLAR_ORDER.map(p => (
              <PillarCard key={p} pillar={p} score={scores[p]} />
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="px-1 text-xs uppercase tracking-wide text-ink-400">Quick actions</h3>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/checkin/after-waking" className="btn-secondary text-sm">
              After Wake
            </Link>
            <Link to="/checkin/mid-shift" className="btn-secondary text-sm">
              Mid-Shift
            </Link>
            <Link to="/checkin/before-sleep" className="btn-secondary text-sm">
              Before Sleep
            </Link>
            <Link to="/checkin/edit" className="btn-secondary text-sm">
              Edit Today
            </Link>
            <Link to="/progress" className="btn-secondary col-span-2 text-sm">
              View Progress
            </Link>
          </div>
        </section>

        {!hasAnyLog && (
          <div className="card border-dashed text-center">
            <p className="text-sm text-ink-500 dark:text-ink-400">
              No logs yet. Start with the After Wake check-in to see your day shape up.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
