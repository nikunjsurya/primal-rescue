interface TimeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  size?: 'default' | 'compact';
  onClear?: () => void;
  clearLabel?: string;
}

function parseTime(value: string): { hour: number; minute: number } {
  const [rawHour, rawMinute] = value.split(':');
  const hour = Number(rawHour);
  const minute = Number(rawMinute);
  return {
    hour: Number.isFinite(hour) ? Math.max(0, Math.min(23, hour)) : 0,
    minute: Number.isFinite(minute) ? Math.max(0, Math.min(59, minute)) : 0,
  };
}

function formatTime(hour: number, minute: number): string {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function nudge(value: string, deltaMinutes: number): string {
  const { hour, minute } = parseTime(value);
  const day = 24 * 60;
  const next = (((hour * 60 + minute + deltaMinutes) % day) + day) % day;
  return formatTime(Math.floor(next / 60), next % 60);
}

export function TimeInput({
  label,
  value,
  onChange,
  size = 'default',
  onClear,
  clearLabel = 'Clear',
}: TimeInputProps) {
  const { hour, minute } = parseTime(value);
  const inputClass =
    size === 'compact'
      ? 'input text-center text-base tabular-nums'
      : 'input text-center text-2xl tabular-nums';
  const buttonClass =
    size === 'compact' ? 'btn-secondary py-2 text-xs' : 'btn-secondary py-2 text-sm';

  function setHour(raw: string) {
    const next = digitsOnly(raw);
    const parsed = next === '' ? 0 : Math.max(0, Math.min(23, Number(next)));
    onChange(formatTime(parsed, minute));
  }

  function setMinute(raw: string) {
    const next = digitsOnly(raw);
    const parsed = next === '' ? 0 : Math.max(0, Math.min(59, Number(next)));
    onChange(formatTime(hour, parsed));
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink-600 dark:text-ink-300">{label}</span>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <input
          aria-label={`${label} hour`}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          value={hour.toString().padStart(2, '0')}
          onChange={e => setHour(e.target.value)}
          onBlur={() => onChange(formatTime(hour, minute))}
          className={inputClass}
        />
        <span className="text-xl font-semibold text-ink-400">:</span>
        <input
          aria-label={`${label} minute`}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={2}
          value={minute.toString().padStart(2, '0')}
          onChange={e => setMinute(e.target.value)}
          onBlur={() => onChange(formatTime(hour, minute))}
          className={inputClass}
        />
      </div>
      <div className={`grid gap-2 ${onClear ? 'grid-cols-3' : 'grid-cols-2'}`}>
        <button type="button" onClick={() => onChange(nudge(value, -15))} className={buttonClass}>
          -15 min
        </button>
        <button type="button" onClick={() => onChange(nudge(value, 15))} className={buttonClass}>
          +15 min
        </button>
        {onClear && (
          <button type="button" onClick={onClear} className={buttonClass}>
            {clearLabel}
          </button>
        )}
      </div>
    </div>
  );
}
