import { useContext } from 'react';
import { LogsContext, type LogsContextValue } from './logsContext';

export function useLogs(): LogsContextValue {
  const ctx = useContext(LogsContext);
  if (!ctx) throw new Error('useLogs must be used inside LogsProvider');
  return ctx;
}
