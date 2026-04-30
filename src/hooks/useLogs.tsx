import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { DailyLog, UserSettings } from '../types';
import { getCycleDate } from '../utils/cycleDate';
import {
  emptyLog,
  loadAllLogs,
  loadLog,
  upsertLog,
  wipeAllLogs,
  importLogs,
} from '../storage/logs';
import { buildSeedLogs } from '../data/seed';

interface LogsContextValue {
  logs: DailyLog[];
  todayCycleDate: string;
  todayLog: DailyLog | undefined;
  refresh: () => Promise<void>;
  saveTodayLog: (
    cycleDate: string,
    updater: (current: DailyLog) => DailyLog
  ) => Promise<DailyLog>;
  loadByDate: (cycleDate: string) => Promise<DailyLog | undefined>;
  resetAll: () => Promise<void>;
  loadSeedData: () => Promise<void>;
  setTodayCycleDate: (cycleDate: string) => void;
}

const LogsContext = createContext<LogsContextValue | null>(null);

interface ProviderProps {
  settings: UserSettings;
  children: ReactNode;
}

export function LogsProvider({ settings, children }: ProviderProps) {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [todayCycleDate, setTodayCycleDate] = useState<string>(() =>
    getCycleDate(new Date(), settings)
  );

  const refresh = useCallback(async () => {
    const all = await loadAllLogs();
    setLogs(all);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Recompute today cycle when settings change (e.g. wake-time edit)
  useEffect(() => {
    setTodayCycleDate(getCycleDate(new Date(), settings));
  }, [settings.targetWakeTime]); // eslint-disable-line react-hooks/exhaustive-deps

  // Synthesize an empty log for today if none is persisted yet, so the
  // dashboard always has something to render on first launch.
  const memoLogs = useMemo(() => {
    if (logs.find(l => l.cycleDate === todayCycleDate)) return logs;
    return [...logs, emptyLog(todayCycleDate, settings)];
  }, [logs, todayCycleDate, settings]);

  const todayLog = useMemo(
    () => memoLogs.find(l => l.cycleDate === todayCycleDate),
    [memoLogs, todayCycleDate]
  );

  const saveTodayLog = useCallback(
    async (cycleDate: string, updater: (current: DailyLog) => DailyLog) => {
      const next = await upsertLog(cycleDate, settings, updater);
      await refresh();
      return next;
    },
    [settings, refresh]
  );

  const loadByDate = useCallback(async (cycleDate: string) => {
    return loadLog(cycleDate);
  }, []);

  const resetAll = useCallback(async () => {
    await wipeAllLogs();
    await refresh();
  }, [refresh]);

  const loadSeedData = useCallback(async () => {
    const seeds = buildSeedLogs(settings);
    await importLogs(seeds);
    await refresh();
  }, [settings, refresh]);

  const value: LogsContextValue = {
    logs: memoLogs,
    todayCycleDate,
    todayLog,
    refresh,
    saveTodayLog,
    loadByDate,
    resetAll,
    loadSeedData,
    setTodayCycleDate,
  };

  return <LogsContext.Provider value={value}>{children}</LogsContext.Provider>;
}

export function useLogs(): LogsContextValue {
  const ctx = useContext(LogsContext);
  if (!ctx) throw new Error('useLogs must be used inside LogsProvider');
  return ctx;
}
