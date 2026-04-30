import type { ReactNode } from 'react';

interface Props {
  step: number;
  total: number;
  title: string;
  caption?: string;
  children: ReactNode;
  onBack?: () => void;
  onNext: () => void;
  onSkip?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
}

export function CheckInStep({
  step,
  total,
  title,
  caption,
  children,
  onBack,
  onNext,
  onSkip,
  nextLabel = 'Next',
  nextDisabled,
}: Props) {
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      <div className="mx-auto w-full max-w-xl px-4 pt-2">
        <div className="flex items-center gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i < step ? 'bg-ink-700 dark:bg-ink-100' : 'bg-ink-200 dark:bg-ink-700'
              }`}
            />
          ))}
        </div>
        <div className="mt-1 text-[11px] uppercase tracking-wider text-ink-400">
          Step {step} of {total}
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-4">
        <div>
          <h2 className="font-display text-2xl leading-tight">{title}</h2>
          {caption && (
            <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">{caption}</p>
          )}
        </div>
        <div className="flex-1">{children}</div>
        <div className="flex items-center gap-2 pt-3">
          {onBack ? (
            <button onClick={onBack} className="btn-ghost">
              Back
            </button>
          ) : (
            <span />
          )}
          <div className="ml-auto flex items-center gap-2">
            {onSkip && (
              <button onClick={onSkip} className="btn-ghost">
                Skip
              </button>
            )}
            <button onClick={onNext} disabled={nextDisabled} className="btn-primary disabled:opacity-50">
              {nextLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
