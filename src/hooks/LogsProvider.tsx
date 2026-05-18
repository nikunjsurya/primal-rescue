import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { DailyLog, UserSettings } from '../types';
import { getCycleDate, isCycleDate } from '../utils/cycleDate';
import {
  emptyLog,
  loadAllLogs,
  loadLog,
  upsertLog,
  wipeAllLogs,
  importLogs,
} from '../storage/logs';
import { buildSeedLogs } from '../data/seed';
import { LogsContext, type LogsContextValue } from './logsContext';

interface ProviderProps {
  settings: UserSettings;
  children: ReactNode;
}

export function LogsProvider({ settings, children }: ProviderProps) {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [cycleDateOverride, setCycleDateOverride] = useState<string | null>(null);

  // Serialize saves so back-to-back updates (e.g., rapid checkbox toggling)
  // are read-modify-write safely instead of racing on stale snapshots.
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());

  const fallbackCycleDate = useMemo(
    () => getCycleDate(new Date(), settings),
    [settings],
  );
  const todayCycleDate = cycleDateOverride ?? fallbackCycleDate;

  const refresh = useCallback(async () => {
    const all = await loadAllLogs(settings);
    setLogs(all);
  }, [settings]);

  useEffect(() => {
    let cancelled = false;
    setIsLoaded(false);
    loadAllLogs(settings).then(all => {
      if (cancelled) return;
      setLogs(all);
      setIsLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [settings]);

  const memoLogs = useMemo(() => {
    if (logs.find(l => l.cycleDate === todayCycleDate)) return logs;
    return [...logs, emptyLog(todayCycleDate, settings)];
  }, [logs, todayCycleDate, settings]);

  const todayLog = useMemo(
    () => memoLogs.find(l => l.cycleDate === todayCycleDate),
    [memoLogs, todayCycleDate],
  );

  const saveTodayLog = useCallback(
    (cycleDate: string, updater: (current: DailyLog) => DailyLog) => {
      const next = saveQueue.current
        .catch(() => undefined)
        .then(async () => {
          const result = await upsertLog(cycleDate, settings, updater);
          await refresh();
          return result;
        });
      saveQueue.current = next;
      return next;
    },
    [settings, refresh],
  );

  const loadByDate = useCallback(
    async (cycleDate: string) => {
      return loadLog(cycleDate, settings);
    },
    [settings],
  );

  const resetAll = useCallback(async () => {
    await wipeAllLogs();
    setCycleDateOverride(null);
    await refresh();
  }, [refresh]);

  const loadSeedData = useCallback(async () => {
    const seeds = buildSeedLogs(settings);
    await importLogs(seeds, settings);
    await refresh();
  }, [settings, refresh]);

  const setTodayCycleDate = useCallback((cycleDate: string) => {
    if (!isCycleDate(cycleDate)) {
      // Ignore garbage rather than corrupting the override; surface for
      // debugging so a caller mistake does not silently disappear.
      console.warn(`setTodayCycleDate: ignoring invalid cycleDate ${JSON.stringify(cycleDate)}`);
      return;
    }
    setCycleDateOverride(cycleDate);
  }, []);

  const value = useMemo<LogsContextValue>(
    () => ({
      isLoaded,
      logs: memoLogs,
      todayCycleDate,
      todayLog,
      refresh,
      saveTodayLog,
      loadByDate,
      resetAll,
      loadSeedData,
      setTodayCycleDate,
    }),
    [
      isLoaded,
      memoLogs,
      todayCycleDate,
      todayLog,
      refresh,
      saveTodayLog,
      loadByDate,
      resetAll,
      loadSeedData,
      setTodayCycleDate,
    ],
  );

  return <LogsContext.Provider value={value}>{children}</LogsContext.Provider>;
}
