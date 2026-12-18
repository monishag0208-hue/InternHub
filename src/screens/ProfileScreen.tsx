
import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { theme } from '../constants/theme';
import ScreenHeader from '../components/ScreenHeader';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TasksContext';
import {
  countScheduled,
  notifyNow,
  permissionStatus,
  scheduleTestNotification,
  setupNotifications,
} from '../services/notifications';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { offline, pending, lastUpdated, refresh, syncing } = useTasks();
  const [scheduled, setScheduled] = useState(0);
  const [perm, setPerm] = useState('checking');

  const loadStatus = useCallback(async () => {
    setScheduled(await countScheduled());
    setPerm(await permissionStatus());
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus, lastUpdated]);

  const instantNotification = async () => {
    const ok = await setupNotifications();
    await loadStatus();

    if (!ok) {
      Alert.alert(
        'Permission not granted',
        'Allow notifications for Expo Go in your phone settings.',
      );
      return;
    }

    await notifyNow('InternHub', 'Instant notification is working.');
  };

  const testNotification = async () => {
    try {
      const ok = await setupNotifications();
      await loadStatus();

      if (!ok) {
        Alert.alert(
          'Permission not granted',
          'Allow notifications for Expo Go in your phone settings.',
        );
        return;
      }

      await scheduleTestNotification();
      Alert.alert(
        'Scheduled',
        'You will get a notification in 5 seconds. You can minimise the app.',
      );
      loadStatus();
    } catch (e: any) {
      Alert.alert('Notification error', String(e?.message ?? e));
    }
  };

  // Uses the default Android channel, to check if our own channel is the problem.
  const debugNotification = async () => {
    try {
      const p = await Notifications.getPermissionsAsync();
      const id = await Notifications.scheduleNotificationAsync({
        content: { title: 'Debug', body: 'Debug notification' },
        trigger: null,
      });
      const all = await Notifications.getAllScheduledNotificationsAsync();
      Alert.alert(
        'Debug result',
        `permission: ${p.status}\nid: ${id}\nscheduled: ${all.length}`,
      );
    } catch (e: any) {
      Alert.alert('Debug error', String(e?.message ?? e));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.md }}>
        <ScreenHeader title="Profile" />

        <View style={styles.card}>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.sub}>{user?.email}</Text>
          <Text style={styles.sub}>Role: {user?.role}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Sync status</Text>
          <Text style={styles.sub}>
            Connection: {offline ? 'Offline' : 'Online'}
          </Text>
          <Text style={styles.sub}>
            Changes waiting to sync: {pending}
          </Text>
          <Text style={styles.sub}>
            Last synced: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Not yet'}
          </Text>
          <Text style={styles.sub}>Scheduled reminders: {scheduled}</Text>
          <Text style={styles.sub}>Notification permission: {perm}</Text>
        </View>

        <AppButton title="Sync now" onPress={refresh} loading={syncing} />
        <View style={{ height: theme.spacing.sm }} />

        <AppButton
          title="Send notification now"
          onPress={instantNotification}
        />
        <View style={{ height: theme.spacing.sm }} />

        <AppButton
          title="Send test notification (5 sec)"
          variant="secondary"
          onPress={testNotification}
        />
        <View style={{ height: theme.spacing.sm }} />

        <AppButton
          title="Debug notification"
          variant="secondary"
          onPress={debugNotification}
        />
        <View style={{ height: theme.spacing.sm }} />

        <AppButton title="Logout" variant="secondary" onPress={logout} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  name: {
    fontSize: theme.font.title,
    fontWeight: '700',
    color: theme.colors.text,
  },
  title: {
    fontSize: theme.font.body,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  sub: {
    color: theme.colors.muted,
    marginTop: 4,
  },
});
