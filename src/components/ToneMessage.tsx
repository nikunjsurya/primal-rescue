import type { Mode, TonePreferences } from '../types';
import { pickToneMessage, TONE_LABEL } from '../utils/tone';

interface Props {
  mode: Mode;
  prefs: TonePreferences;
  cycleDate: string;
}

export function ToneMessage({ mode, prefs, cycleDate }: Props) {
  const { text, tone } = pickToneMessage(mode, prefs, cycleDate);
  return (
    <div className="card flex gap-3">
      <div className="text-2xl leading-none">“</div>
      <div className="flex-1">
        <p className="font-display text-base leading-relaxed text-ink-700 dark:text-ink-100">
          {text}
        </p>
        <p className="mt-1 text-xs uppercase tracking-wider text-ink-400">{TONE_LABEL[tone]}</p>
      </div>
    </div>
  );
}
