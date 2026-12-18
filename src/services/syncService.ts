import { Task } from '../types';
import { getTasks, createTask, updateTask } from './api';
import {
  loadQueue,
  saveQueue,
  saveCachedTasks,
  saveLastSynced,
  QueuedAction,
} from './storage';

export type SyncResult = {
  pending: number;
  blocked: boolean;
  tasks: Task[] | null;
};

async function flushQueue(): Promise<{ pending: number; blocked: boolean }> {
  const queue = await loadQueue();
  if (queue.length === 0) return { pending: 0, blocked: false };

  const remaining: QueuedAction[] = [];
  let blocked = false;

  for (const action of queue) {
    if (blocked) {
      remaining.push(action);
      continue;
    }
    try {
      if (action.type === 'create') await createTask(action.task);
      else await updateTask(action.id, action.patch);
    } catch (e: any) {
      const msg = String(e?.message ?? '');
      // Server replied with an error: retrying will not help, so drop it.
      if (msg.startsWith('Server error')) continue;
      // Network problem: keep it and stop, we will retry later.
      blocked = true;
      remaining.push(action);
    }
  }

  // Keep actions that were added while we were syncing.
  const latest = await loadQueue();
  const added = latest.slice(queue.length);
  const finalQueue = [...remaining, ...added];
  await saveQueue(finalQueue);
  return { pending: finalQueue.length, blocked };
}

export async function syncOnce(): Promise<SyncResult> {
  const flushed = await flushQueue();
  if (flushed.blocked) return { pending: flushed.pending, blocked: true, tasks: null };

  const fresh = await getTasks();

  // New changes were queued while fetching: keep local data for now.
  const queueNow = await loadQueue();
  if (queueNow.length > 0) return { pending: queueNow.length, blocked: false, tasks: null };

  await saveCachedTasks(fresh);
  await saveLastSynced(new Date().toISOString());
  return { pending: 0, blocked: false, tasks: fresh };
}