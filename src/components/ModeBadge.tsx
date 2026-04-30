import type { Mode } from '../types';
import { MODE_LABEL, MODE_TONE } from '../utils/mode';

export function ModeBadge({ mode, size = 'md' }: { mode: Mode; size?: 'sm' | 'md' }) {
  const padding = size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm';
  return (
    <span className={`pill font-medium ${padding} ${MODE_TONE[mode]}`}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {MODE_LABEL[mode]}
    </span>
  );
}
