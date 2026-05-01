import { createContext } from 'react';
import type { DailyLog } from '../types';

export interface LogsContextValue {
  isLoaded: boolean;
  logs: DailyLog[];
  todayCycleDate: string;
  todayLog: DailyLog | undefined;
  refresh: () => Promise<void>;
  saveTodayLog: (
    cycleDate: string,
    updater: (current: DailyLog) => DailyLog,
  ) => Promise<DailyLog>;
  loadByDate: (cycleDate: string) => Promise<DailyLog | undefined>;
  resetAll: () => Promise<void>;
  loadSeedData: () => Promise<void>;
  setTodayCycleDate: (cycleDate: string) => void;
}

export const LogsContext = createContext<LogsContextValue | null>(null);
