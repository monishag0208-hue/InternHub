import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { useTasks } from '../context/TasksContext';

export default function SyncBanner() {
  const { offline, pending } = useTasks();

  if (!offline && pending === 0) return null;

  let text = 'Offline. Showing saved data.';
  let color = theme.colors.warning;

  if (offline && pending > 0) {
    text = `Offline. ${pending} change(s) saved on this phone and will sync automatically.`;
  } else if (!offline && pending > 0) {
    text = `Syncing ${pending} change(s)...`;
    color = theme.colors.info;
  }

  return (
    <View style={[styles.bar, { backgroundColor: color }]}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    padding: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    marginBottom: theme.spacing.sm,
  },
  text: { color: '#fff', fontSize: theme.font.small, fontWeight: '600' },
});