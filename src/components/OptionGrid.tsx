import type { ReactNode } from 'react';

interface Option<T> {
  value: T;
  label: string;
  caption?: string;
  emoji?: string;
}

interface Props<T> {
  options: Option<T>[];
  value: T | null;
  onChange: (next: T) => void;
  columns?: 2 | 3;
}

export function OptionGrid<T extends string | number | boolean>({
  options,
  value,
  onChange,
  columns = 2,
}: Props<T>) {
  const gridCols = columns === 3 ? 'grid-cols-3' : 'grid-cols-2';
  return (
    <div className={`grid gap-2 ${gridCols}`}>
      {options.map(opt => {
        const active = value === opt.value;
        return (
          <button
            type="button"
            key={String(opt.value)}
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            className={`rounded-2xl border px-3 py-3 text-left transition active:scale-[0.98] ${
              active
                ? 'border-ink-700 bg-ink-700 text-ink-50 dark:border-ink-100 dark:bg-ink-100 dark:text-ink-900'
                : 'border-ink-200 bg-white text-ink-700 hover:border-ink-400 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
            }`}
          >
            <div className="flex items-center gap-2 text-base font-medium">
              {opt.emoji && <span className="text-lg">{opt.emoji}</span>}
              <span>{opt.label}</span>
            </div>
            {opt.caption && (
              <div className={`mt-0.5 text-xs ${active ? 'opacity-80' : 'text-ink-400'}`}>
                {opt.caption}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function YesNo<T extends boolean>({
  value,
  onChange,
  yesLabel = 'Yes',
  noLabel = 'No',
}: {
  value: boolean | null;
  onChange: (v: T) => void;
  yesLabel?: string;
  noLabel?: string;
}) {
  return (
    <OptionGrid<boolean>
      options={[
        { value: true, label: yesLabel, emoji: '✓' },
        { value: false, label: noLabel, emoji: '✗' },
      ]}
      value={value}
      onChange={v => onChange(v as T)}
    />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink-600 dark:text-ink-300">{label}</span>
      {children}
    </label>
  );
}
