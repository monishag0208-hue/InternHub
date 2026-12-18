import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Task } from '../types';

export const CHANNEL_ID = 'reminders-v2';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'InternHub Reminders',
      importance: Notifications.AndroidImportance.MAX,
      sound: 'default',
      vibrationPattern: [0, 250, 250, 250],
    });
  } catch (e) {
    console.warn('Channel error:', e);
  }
}

export async function setupNotifications(): Promise<boolean> {
  try {
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    if (status !== 'granted') {
      status = (await Notifications.requestPermissionsAsync()).status;
    }
    return status === 'granted';
  } catch (e) {
    console.warn('Notification setup error:', e);
    return false;
  }
}

export async function permissionStatus(): Promise<string> {
  try {
    return (await Notifications.getPermissionsAsync()).status;
  } catch {
    return 'unknown';
  }
}

export async function notifyNow(title: string, body: string) {
  try {
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { channelId: CHANNEL_ID },
    });
  } catch (e) {
    console.warn('notifyNow error:', e);
  }
}

export async function scheduleTestNotification() {
  try {
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      content: { title: 'InternHub', body: 'Test notification is working.' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        channelId: CHANNEL_ID,
      },
    });
  } catch (e) {
    console.warn('Test notification error:', e);
  }
}

// Reminder one day before the deadline at 9:00 AM.
export async function scheduleDeadlineReminder(task: Task) {
  try {
    const when = new Date(`${task.deadline}T09:00:00`);
    when.setDate(when.getDate() - 1);
    if (isNaN(when.getTime()) || when.getTime() <= Date.now()) return;
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      identifier: `deadline-${task.id}`,
      content: {
        title: 'Deadline tomorrow',
        body: `${task.title} is due on ${task.deadline}`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
        channelId: CHANNEL_ID,
      },
    });
  } catch (e) {
    console.warn('Deadline reminder error:', e);
  }
}

export async function cancelReminder(taskId: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(`deadline-${taskId}`);
  } catch (e) {
    console.warn('Cancel reminder error:', e);
  }
}

export async function countScheduled(): Promise<number> {
  try {
    return (await Notifications.getAllScheduledNotificationsAsync()).length;
  } catch (e) {
    console.warn('Count scheduled error:', e);
    return 0;
  }
}