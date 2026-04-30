import { useMemo } from 'react';
import { useLogs } from '../hooks/useLogs';
import { AppHeader } from '../components/AppHeader';
import { PageVisual } from '../components/PageVisual';
import { generateInsights } from '../utils/insights';

export default function Insights() {
  const { logs } = useLogs();
  const insights = useMemo(() => generateInsights(logs), [logs]);
  const enoughData = logs.filter(l => l.dailyScore > 0).length >= 5;

  return (
    <>
      <AppHeader title="Insights" subtitle="Patterns we noticed" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <PageVisual src="/visual-insights.svg" alt="Insights constellation" />

        {!enoughData && (
          <div className="card border-dashed text-center">
            <div className="text-2xl">🌱</div>
            <h2 className="mt-2 font-display text-lg">Not enough data yet</h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              We need around 5 days of check-ins before patterns start showing up. Keep going.
            </p>
          </div>
        )}
        {enoughData && insights.length === 0 && (
          <div className="card">
            <p className="text-sm text-ink-500 dark:text-ink-400">
              No clear patterns yet. That is normal in the first weeks - the system needs broken nights and good
              nights to compare.
            </p>
          </div>
        )}
        {insights.map((insight, i) => (
          <article key={i} className="card flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-ink-400">
              <span
                className={`pill ${
                  insight.confidence === 'high'
                    ? 'bg-sage-100 text-sage-700 dark:bg-sage-700/30 dark:text-sage-300'
                    : insight.confidence === 'medium'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-700/30 dark:text-amber-300'
                    : 'bg-ink-100 text-ink-600 dark:bg-ink-700 dark:text-ink-300'
                }`}
              >
                {insight.confidence} confidence
              </span>
              <span>{insight.sampleSize} days</span>
            </div>
            <p className="font-display text-lg leading-snug">{insight.text}</p>
          </article>
        ))}
        <div className="card border-dashed">
          <div className="text-xs uppercase tracking-wide text-ink-400">How insights work</div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            These are simple rule-based patterns over your last 30 days. Not medical advice. The smarter coach
            comes in a later phase.
          </p>
        </div>
      </main>
    </>
  );
}
