import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types';

const TASKS_KEY = 'cache:tasks';
const QUEUE_KEY = 'queue:actions';
const SYNCED_KEY = 'cache:lastSynced';

export type QueuedAction =
  | { type: 'create'; task: Task }
  | { type: 'update'; id: string; patch: Partial<Task> };

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const loadCachedTasks = () => readJson<Task[]>(TASKS_KEY, []);
export const saveCachedTasks = (tasks: Task[]) =>
  AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));

export const loadQueue = () => readJson<QueuedAction[]>(QUEUE_KEY, []);
export const saveQueue = (queue: QueuedAction[]) =>
  AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));

export const loadLastSynced = () => readJson<string | null>(SYNCED_KEY, null);
export const saveLastSynced = (iso: string) =>
  AsyncStorage.setItem(SYNCED_KEY, JSON.stringify(iso));