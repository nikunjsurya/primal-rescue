import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLogs } from '../hooks/useLogs';
import { useSettings } from '../hooks/useSettings';
import { AppHeader } from '../components/AppHeader';
import { PageVisual } from '../components/PageVisual';
import { ScoreBar } from '../components/ScoreBar';
import { PILLAR_META } from '../components/PillarCard';
import { pillarScores, PILLAR_ORDER } from '../utils/scoring';
import { formatDuration } from '../utils/sleepMath';
import { PHASE_LABEL } from '../data/modeRecommendations';

const PILLAR_DESCRIPTIONS: Record<keyof typeof PILLAR_META, { what: string; counts: string[] }> = {
  sleep: {
    what: 'Sleep duration, continuity, and how rested you feel matters more than perfection.',
    counts: [
      '7+ hours, not broken, quality 4-5 → 100',
      '6-7 hours, decent quality → 75',
      '5-6 hours OR broken sleep → 50',
      '3-5 hours → 25',
      'Under 3 hours → 0',
    ],
  },
  movement: {
    what: 'Build movement gradually. Phase 1 is 3,000 steps, not 10,000.',
    counts: [
      'Hit step target for the phase',
      'Walked outside, even briefly',
      '10+ minutes of intentional movement',
    ],
  },
  gym: {
    what: 'Gym is a goal, not a guilt trigger. Alternatives count, intentional rest counts.',
    counts: [
      'Full session → 100',
      'Stretch or 3 movements → 75',
      'Walk only → 50',
      'Planned rest day → 75',
      'Skipped without reason → 0',
    ],
  },
  food: {
    what: 'Five small wins beat one big plan: avoid junk, water, protein, fruit, vegetables.',
    counts: [
      'Foods that existed 100 years ago beat foods invented yesterday.',
      'Heavy junk close to sleep is tracked but does not score against you.',
    ],
  },
  recovery: {
    what: 'Reset rituals: silence, breath, prayer, sitting still. Pick what feels real to you.',
    counts: [
      '5 min silence or breathing',
      'Low-stimulation block during the day',
      'Calm reset after work',
      'Avoided negative content before sleep',
      'Sunlight (bonus)',
    ],
  },
  techFree: {
    what: 'No phone, no laptop, no headphones, no music, no games, no anime, no AI projects.',
    counts: [
      'Walk outside · sit quietly · read a physical book',
      'Journal on paper · stretch · eat without screen',
      'Talk to someone face-to-face',
    ],
  },
};

export default function Pillars() {
  const { settings } = useSettings();
  const { todayLog } = useLogs();
  const location = useLocation();

  // Scroll to hash anchor when set (e.g. #sleep from PillarCard).
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [location.hash]);

  if (!todayLog) return null;
  const scores = pillarScores(todayLog, settings.techFreeGoalMinutes);

  return (
    <>
      <AppHeader title="Pillars" subtitle="What counts, and how you’re tracking" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <PageVisual src="/visual-pillars.svg" alt="Six recovery pillars" />

        <div className="card text-sm">
          <div className="text-xs uppercase tracking-wide text-ink-400">Movement phase</div>
          <div className="mt-1 font-display text-base">{PHASE_LABEL[settings.movementPhase]}</div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            Phase ramps slowly. Edit in Settings when this feels comfortable.
          </p>
        </div>

        {PILLAR_ORDER.map(pillar => {
          const meta = PILLAR_META[pillar];
          const desc = PILLAR_DESCRIPTIONS[pillar];
          const score = scores[pillar];
          return (
            <section id={pillar} key={pillar} className="card flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wide text-ink-400">{meta.sub}</div>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-2xl">{meta.emoji}</span>
                    <span className="font-display text-xl">{meta.label}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl">{score}</div>
                  <div className="text-[10px] text-ink-400">today</div>
                </div>
              </div>
              <ScoreBar value={score} tone={meta.tone} />
              <p className="text-sm text-ink-600 dark:text-ink-300">{desc.what}</p>
              <ul className="space-y-1 text-xs text-ink-500 dark:text-ink-400">
                {desc.counts.map((c, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="select-none text-ink-400">·</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
              {pillar === 'sleep' && todayLog.sleep.totalSleepMinutes != null && (
                <div className="text-xs text-ink-500 dark:text-ink-400">
                  Tonight’s log: {formatDuration(todayLog.sleep.totalSleepMinutes)} ·
                  quality {todayLog.sleep.sleepQuality ?? '-'} ·
                  {todayLog.sleep.brokenSleep === true ? ' broken' : ' continuous'}
                </div>
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
