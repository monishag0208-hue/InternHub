import * as TaskManager from 'expo-task-manager';
import * as BackgroundTask from 'expo-background-task';
import { syncOnce } from './syncService';

export const BG_SYNC_TASK = 'internhub-background-sync';

try {
  TaskManager.defineTask(BG_SYNC_TASK, async () => {
    try {
      await syncOnce();
      return BackgroundTask.BackgroundTaskResult.Success;
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed;
    }
  });
} catch (e) {
  console.log('Background task is not available in this environment', e);
}

export async function registerBackgroundSync() {
  try {
    await BackgroundTask.registerTaskAsync(BG_SYNC_TASK, { minimumInterval: 15 });
  } catch (e) {
    console.log('Background sync not registered (works in a development or release build)', e);
  }
}