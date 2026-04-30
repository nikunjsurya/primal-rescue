interface Props {
  value: number; // 0-100
  size?: 'sm' | 'md';
  tone?: 'sage' | 'amber' | 'sky' | 'rose' | 'ink';
}

const toneClasses: Record<NonNullable<Props['tone']>, string> = {
  sage: 'bg-sage-500',
  amber: 'bg-amber-500',
  sky: 'bg-sky-500',
  rose: 'bg-rose-500',
  ink: 'bg-ink-700 dark:bg-ink-200',
};

export function ScoreBar({ value, size = 'md', tone = 'ink' }: Props) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2';
  return (
    <div className={`w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-700 ${heightClass}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${toneClasses[tone]}`}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}
