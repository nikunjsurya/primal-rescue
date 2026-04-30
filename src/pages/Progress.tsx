import { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { useLogs } from '../hooks/useLogs';
import { useSettings } from '../hooks/useSettings';
import { AppHeader } from '../components/AppHeader';
import { PageVisual } from '../components/PageVisual';
import { pillarScores, PILLAR_LABEL, scoreWindow } from '../utils/scoring';
import { computeSleepDuration } from '../utils/sleepMath';

const FOG_VAL: Record<string, number> = { low: 1, medium: 2, high: 3 };
const PILLAR_COLORS = ['#9bbed1', '#a9c0a0', '#e6c882', '#6f8f64', '#daa599', '#403f3a'];

export default function Progress() {
  const { settings } = useSettings();
  const { logs } = useLogs();

  const data = useMemo(() => {
    const rows = logs
      .filter(l => l.dailyScore > 0 || l.checkIns.length > 0)
      .slice(-14)
      .map(l => {
        const mins =
          l.sleep.totalSleepMinutes ??
          computeSleepDuration(l.sleep.sleepStart, l.sleep.wakeTime) ??
          0;
        const p = pillarScores(l, settings.techFreeGoalMinutes);
        return {
          date: l.cycleDate.slice(5), // MM-DD
          full: l.cycleDate,
          score: l.dailyScore,
          sleepHours: Math.round((mins / 60) * 10) / 10,
          sleep: p.sleep,
          movement: p.movement,
          gym: p.gym,
          food: p.food,
          recovery: p.recovery,
          techFree: p.techFree,
          steps: l.movement.stepEstimate ?? 0,
          fog: l.brainFog.brainFogLevel ? FOG_VAL[l.brainFog.brainFogLevel] : null,
          junkFree: l.food.noJunk === true ? 1 : 0,
          gymDone: l.gym.completed === true ? 1 : 0,
          techFreeMinutes: l.techFree.minutes ?? 0,
        };
      });
    return rows;
  }, [logs, settings.techFreeGoalMinutes]);

  const hasData = data.length > 0;
  const latestPillarData = useMemo(() => {
    const latest = data.at(-1);
    if (!latest) return [];
    return [
      { pillar: PILLAR_LABEL.sleep, score: latest.sleep },
      { pillar: PILLAR_LABEL.movement, score: latest.movement },
      { pillar: PILLAR_LABEL.gym, score: latest.gym },
      { pillar: PILLAR_LABEL.food, score: latest.food },
      { pillar: PILLAR_LABEL.recovery, score: latest.recovery },
      { pillar: PILLAR_LABEL.techFree, score: latest.techFree },
    ];
  }, [data]);
  const weekly = scoreWindow(logs, 7);
  const monthly = scoreWindow(logs, 30);
  const totalGymSessions = logs.filter(l => l.gym.completed === true).length;
  const totalJunkFreeDays = logs.filter(l => l.food.noJunk === true).length;
  const totalTechFreeMinutes = logs.reduce((acc, l) => acc + (l.techFree.minutes ?? 0), 0);
  const avgSteps = (() => {
    const stepLogs = logs.filter(l => (l.movement.stepEstimate ?? 0) > 0);
    if (stepLogs.length === 0) return 0;
    const sum = stepLogs.reduce((a, l) => a + (l.movement.stepEstimate ?? 0), 0);
    return Math.round(sum / stepLogs.length);
  })();

  if (!hasData) {
    return (
      <>
        <AppHeader title="Progress" />
        <main className="mx-auto max-w-xl px-4 py-6">
          <div className="card overflow-hidden p-0 text-center">
            <img
              src="/visual-progress.svg"
              alt="Progress trend"
              className="aspect-[16/6] w-full object-cover"
            />
            <div className="p-4">
              <div className="text-2xl">📈</div>
              <h2 className="mt-2 font-display text-lg">No progress yet</h2>
              <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
                Complete at least one check-in to start seeing your trend. Or load 14 days of sample data from Settings.
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader title="Progress" subtitle={`${data.length} days tracked`} />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <PageVisual src="/visual-progress.svg" alt="Progress trend" />

        <section className="grid grid-cols-2 gap-3">
          <div className="card">
            <div className="text-xs uppercase tracking-wide text-ink-400">7-day avg</div>
            <div className="mt-1 font-display text-3xl leading-none">{weekly}</div>
            <div className="mt-1 text-[10px] text-ink-400">/ 100</div>
          </div>
          <div className="card">
            <div className="text-xs uppercase tracking-wide text-ink-400">30-day avg</div>
            <div className="mt-1 font-display text-3xl leading-none">{monthly}</div>
            <div className="mt-1 text-[10px] text-ink-400">/ 100</div>
          </div>
          <div className="card">
            <div className="text-xs uppercase tracking-wide text-ink-400">Gym sessions</div>
            <div className="mt-1 font-display text-3xl leading-none">{totalGymSessions}</div>
          </div>
          <div className="card">
            <div className="text-xs uppercase tracking-wide text-ink-400">Junk-free days</div>
            <div className="mt-1 font-display text-3xl leading-none">{totalJunkFreeDays}</div>
          </div>
          <div className="card">
            <div className="text-xs uppercase tracking-wide text-ink-400">Avg steps</div>
            <div className="mt-1 font-display text-3xl leading-none">{avgSteps.toLocaleString()}</div>
          </div>
          <div className="card">
            <div className="text-xs uppercase tracking-wide text-ink-400">Tech-free total</div>
            <div className="mt-1 font-display text-3xl leading-none">{totalTechFreeMinutes}</div>
            <div className="mt-1 text-[10px] text-ink-400">minutes</div>
          </div>
        </section>

        <section className="card">
          <div className="flex items-center justify-between">
            <div className="text-xs uppercase tracking-wide text-ink-400">Daily score</div>
            <div className="text-[11px] text-ink-400">last {data.length} days</div>
          </div>
          <div className="mt-2 h-44">
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip wrapperClassName="!text-xs" />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#5d8ea8"
                  strokeWidth={2}
                  dot={{ r: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <div className="text-xs uppercase tracking-wide text-ink-400">Sleep duration (hrs)</div>
          <div className="mt-2 h-40">
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 10]} />
                <Tooltip wrapperClassName="!text-xs" />
                <Bar dataKey="sleepHours" fill="#9bbed1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <div className="text-xs uppercase tracking-wide text-ink-400">Brain fog (1-3)</div>
          <div className="mt-2 h-32">
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} interval="preserveStartEnd" />
                <YAxis domain={[1, 3]} tick={{ fontSize: 10 }} />
                <Tooltip wrapperClassName="!text-xs" />
                <Line type="monotone" dataKey="fog" stroke="#a96f5f" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-ink-400">1 = clear · 2 = hazy · 3 = heavy</p>
        </section>

        <section className="card">
          <div className="text-xs uppercase tracking-wide text-ink-400">Last tracked pillar scores</div>
          <div className="mt-2 h-44">
            <ResponsiveContainer>
              <BarChart data={latestPillarData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" opacity={0.4} />
                <XAxis dataKey="pillar" tick={{ fontSize: 10 }} interval={0} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip wrapperClassName="!text-xs" />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {latestPillarData.map((_, index) => (
                    <Cell key={index} fill={PILLAR_COLORS[index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
    </>
  );
}
