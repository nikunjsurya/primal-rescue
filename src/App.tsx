import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import {
  EMPTY_DAY,
  PILLARS,
  STORAGE_KEY,
  average,
  bestStreak,
  currentStreak,
  cycleDate,
  loadStore,
  parseStore,
  saveStore,
  score,
  shiftDate,
  withDay,
  type PillarKey,
  type Store,
} from './days';

const WEEKS_SHOWN = 5;

function prettyDate(key: string): string {
  return format(new Date(`${key}T12:00:00`), 'EEE, MMM d');
}

function cellTone(s: number, logged: boolean): string {
  if (!logged) return 'border border-ink-200 dark:border-ink-700';
  if (s === 0) return 'bg-ink-200 dark:bg-ink-700';
  if (s <= 33) return 'bg-sage-100 text-sage-700';
  if (s <= 66) return 'bg-sage-300 text-sage-700';
  if (s < 100) return 'bg-sage-500 text-white';
  return 'bg-sage-700 text-white';
}

export default function App() {
  const [store, setStore] = useState<Store>(loadStore);
  const [now, setNow] = useState(() => new Date());
  const [picked, setPicked] = useState<string | null>(null); // null = follow today
  const [error, setError] = useState<string | null>(null);
  const settingsRef = useRef<HTMLDialogElement>(null);

  // Roll over to the new day while the app stays open, and stay in sync with other tabs.
  useEffect(() => {
    const tick = () => setNow(new Date());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setStore(loadStore());
    };
    const timer = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('storage', onStorage);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const today = cycleDate(now, store.dayStartHour);
  const selected = picked && picked < today ? picked : today;
  const day = store.days[selected] ?? EMPTY_DAY;
  const dayScore = score(day);
  const streak = currentStreak(store, today);

  function commit(next: Store) {
    try {
      saveStore(next);
      setStore(next);
      setError(null);
    } catch {
      setError('Could not save. Your phone storage may be full.');
    }
  }

  function setReset(value: boolean) {
    commit(withDay(store, selected, { ...day, reset: day.reset === value ? null : value }));
  }

  function togglePillar(key: PillarKey) {
    const pillars = day.pillars.includes(key)
      ? day.pillars.filter(p => p !== key)
      : PILLARS.map(p => p.key).filter(p => p === key || day.pillars.includes(p));
    commit(withDay(store, selected, { ...day, pillars }));
  }

  // Calendar: WEEKS_SHOWN rows of Sun..Sat, ending with the week that contains today.
  const lastSaturday = shiftDate(today, 6 - new Date(`${today}T12:00:00`).getDay());
  const cells = Array.from({ length: WEEKS_SHOWN * 7 }, (_, i) =>
    shiftDate(lastSaturday, i - (WEEKS_SHOWN * 7 - 1)),
  );

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-4 pb-8 pt-[max(env(safe-area-inset-top),1rem)]">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl">Reset</h1>
          <p className="text-sm text-ink-500 dark:text-ink-400">
            {selected === today ? `Today · ${prettyDate(today)}` : prettyDate(selected)}
            {selected !== today && (
              <button className="ml-2 underline" onClick={() => setPicked(null)}>
                back to today
              </button>
            )}
          </p>
        </div>
        <button
          className="btn-ghost text-xl"
          aria-label="Settings"
          onClick={() => settingsRef.current?.showModal()}
        >
          ⚙️
        </button>
      </header>

      {error && (
        <p role="alert" className="rounded-lg bg-rose-100 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}

      <section className="card flex flex-col gap-3">
        <h2 className="text-lg">Did you do your reset?</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            className={day.reset === true ? 'btn-primary bg-sage-700 dark:bg-sage-300' : 'btn-secondary'}
            aria-pressed={day.reset === true}
            onClick={() => setReset(true)}
          >
            Yes
          </button>
          <button
            className={day.reset === false ? 'btn-primary bg-rose-500 dark:bg-rose-300' : 'btn-secondary'}
            aria-pressed={day.reset === false}
            onClick={() => setReset(false)}
          >
            No
          </button>
        </div>
        <p className="text-sm text-ink-500 dark:text-ink-400">
          {streak > 0 ? `🔥 ${streak} day streak` : 'No streak yet'} · best {bestStreak(store)}
        </p>
      </section>

      <section className="card flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <h2 className="text-lg">What did you do?</h2>
          <div className="text-right">
            <span className="font-display text-3xl leading-none">{dayScore}</span>
            <span className="text-xs text-ink-400"> / 100</span>
            <div className="text-xs text-ink-400">
              {day.pillars.length} of {PILLARS.length} pillars
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PILLARS.map(p => {
            const done = day.pillars.includes(p.key);
            return (
              <button
                key={p.key}
                aria-pressed={done}
                onClick={() => togglePillar(p.key)}
                className={`flex flex-col items-start rounded-xl border px-3 py-3 text-left transition active:scale-[0.98] ${
                  done
                    ? 'border-sage-500 bg-sage-100 text-sage-700 dark:bg-sage-700/30 dark:text-sage-100'
                    : 'border-ink-200 dark:border-ink-700'
                }`}
              >
                <span className="text-base font-medium">
                  {p.emoji} {p.label} {done && '✓'}
                </span>
                <span className="text-xs opacity-70">{p.sub}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card flex flex-col gap-3">
        <div className="flex items-end justify-between">
          <h2 className="text-lg">Consistency</h2>
          <span className="text-xs text-ink-400">7-day avg {average(store, today, 7)}</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] text-ink-400">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
          {cells.map(key => {
            const entry = store.days[key];
            const future = key > today;
            return (
              <button
                key={key}
                disabled={future}
                onClick={() => setPicked(key)}
                aria-label={`${prettyDate(key)}: ${entry ? `score ${score(entry)}` : 'nothing logged'}${
                  entry?.reset ? ', reset done' : ''
                }`}
                className={`relative h-9 rounded-md text-[11px] ${
                  future ? 'opacity-30' : cellTone(score(entry), !!entry)
                } ${key === selected ? 'ring-2 ring-sky-500 ring-offset-1' : ''}`}
              >
                {Number(key.slice(8))}
                {entry?.reset === true && (
                  <span className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" />
                )}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-ink-400">More color = more pillars. Dot = reset done. Tap a day to fill it in.</p>
      </section>

      <SettingsDialog ref={settingsRef} store={store} onChange={commit} />
    </div>
  );
}

function SettingsDialog({
  ref,
  store,
  onChange,
}: {
  ref: React.Ref<HTMLDialogElement>;
  store: Store;
  onChange: (s: Store) => void;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  function exportBackup() {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `reset-backup-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function importBackup(file: File | undefined) {
    if (!file) return;
    try {
      const next = parseStore(JSON.parse(await file.text()));
      onChange(next);
      setMessage(`Imported ${Object.keys(next.days).length} days.`);
    } catch {
      setMessage('That file is not a Reset backup. Nothing was changed.');
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setMessage(null);
        setConfirmClear(false);
      }}
      className="w-[min(92vw,26rem)] rounded-2xl bg-white p-0 text-ink-700 backdrop:bg-black/40 dark:bg-ink-800 dark:text-ink-100"
    >
      <form method="dialog" className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg">Settings</h2>
          <button className="btn-ghost" aria-label="Close">
            ✕
          </button>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          New day starts at
          <select
            className="input"
            value={store.dayStartHour}
            onChange={e => onChange({ ...store, dayStartHour: Number(e.target.value) })}
          >
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, '0')}:00
              </option>
            ))}
          </select>
          <span className="text-xs text-ink-400">
            Before this time, it still counts as the previous day. Set it a few hours before you usually wake up.
          </span>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn-secondary text-sm" onClick={exportBackup}>
            Export backup
          </button>
          <label className="btn-secondary cursor-pointer text-sm">
            Import backup
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={e => {
                void importBackup(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
        </div>
        <p className="-mt-2 text-xs text-ink-400">Importing replaces everything currently in the app.</p>

        <button
          type="button"
          className="btn-ghost text-rose-500"
          onClick={() => {
            if (!confirmClear) return setConfirmClear(true);
            onChange({ ...store, days: {} });
            setConfirmClear(false);
            setMessage('All days cleared.');
          }}
        >
          {confirmClear ? 'Tap again to delete everything' : 'Clear all data'}
        </button>

        {message && <p className="text-sm">{message}</p>}

        <p className="text-xs text-ink-400">
          Tracks habits only. Not medical advice: if sleep or health problems continue, talk to a doctor.
        </p>
      </form>
    </dialog>
  );
}
