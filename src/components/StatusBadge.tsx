import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { TaskStatus } from '../types';

const colors: Record<TaskStatus, string> = {
  Pending: theme.colors.warning,
  Submitted: theme.colors.info,
  Done: theme.colors.success,
};

export default function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <View style={[styles.badge, { backgroundColor: colors[status] }]}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: theme.radius.lg, alignSelf: 'flex-start' },
  text: { color: '#fff', fontSize: theme.font.small, fontWeight: '600' },
});
