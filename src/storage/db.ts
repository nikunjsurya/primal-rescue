import { openDB, type IDBPDatabase } from 'idb';
import type { DailyLog } from '../types';

const DB_NAME = 'primal-rescue';
const DB_VERSION = 1;
const LOG_STORE = 'logs';
const META_STORE = 'meta';

interface PrimalDB {
  logs: DailyLog;
  meta: { key: string; value: unknown };
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(LOG_STORE)) {
          db.createObjectStore(LOG_STORE, { keyPath: 'cycleDate' });
        }
        if (!db.objectStoreNames.contains(META_STORE)) {
          db.createObjectStore(META_STORE, { keyPath: 'key' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllLogs(): Promise<DailyLog[]> {
  const db = await getDB();
  const logs = (await db.getAll(LOG_STORE)) as DailyLog[];
  return logs.sort((a, b) => a.cycleDate.localeCompare(b.cycleDate));
}

export async function getLog(cycleDate: string): Promise<DailyLog | undefined> {
  const db = await getDB();
  return (await db.get(LOG_STORE, cycleDate)) as DailyLog | undefined;
}

export async function putLog(log: DailyLog): Promise<void> {
  const db = await getDB();
  await db.put(LOG_STORE, log);
}

export async function deleteLog(cycleDate: string): Promise<void> {
  const db = await getDB();
  await db.delete(LOG_STORE, cycleDate);
}

export async function clearAllLogs(): Promise<void> {
  const db = await getDB();
  await db.clear(LOG_STORE);
}

export async function bulkPutLogs(logs: DailyLog[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(LOG_STORE, 'readwrite');
  for (const log of logs) await tx.store.put(log);
  await tx.done;
}

export async function getMeta<T = unknown>(key: string): Promise<T | undefined> {
  const db = await getDB();
  const row = (await db.get(META_STORE, key)) as { value: T } | undefined;
  return row?.value;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  const db = await getDB();
  await db.put(META_STORE, { key, value });
}

export type { PrimalDB };
