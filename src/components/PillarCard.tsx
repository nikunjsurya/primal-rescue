import { Link } from 'react-router-dom';
import type { PillarScores } from '../types';
import { ScoreBar } from './ScoreBar';

type PillarKey = keyof PillarScores;

const PILLAR_META: Record<PillarKey, { label: string; tone: 'sage' | 'amber' | 'sky' | 'rose' | 'ink'; emoji: string; sub: string }> = {
  sleep: { label: 'Sleep', tone: 'sky', emoji: '🌙', sub: 'duration + quality' },
  movement: { label: 'Movement', tone: 'sage', emoji: '🚶', sub: 'steps + walks' },
  gym: { label: 'Gym', tone: 'amber', emoji: '🏋️', sub: 'session or alt' },
  food: { label: 'Real Food', tone: 'sage', emoji: '🥗', sub: 'no junk + protein' },
  recovery: { label: 'Recovery', tone: 'rose', emoji: '🌿', sub: 'reset + breath' },
  techFree: { label: 'Tech-Free', tone: 'ink', emoji: '📵', sub: 'unplug minutes' },
};

interface Props {
  pillar: PillarKey;
  score: number;
  hint?: string;
}

export function PillarCard({ pillar, score, hint }: Props) {
  const meta = PILLAR_META[pillar];
  return (
    <Link to={`/pillars#${pillar}`} className="card flex flex-col gap-3 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wide text-ink-400">{meta.sub}</div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="text-2xl">{meta.emoji}</span>
            <span className="font-display text-lg leading-tight">{meta.label}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-display text-3xl leading-none">{score}</div>
          <div className="text-[10px] text-ink-400">/ 100</div>
        </div>
      </div>
      <ScoreBar value={score} tone={meta.tone} />
      {hint && <div className="text-xs text-ink-500 dark:text-ink-400">{hint}</div>}
    </Link>
  );
}

export { PILLAR_META };
