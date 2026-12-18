import SyncBanner from '../services/SyncBanner';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import { useTasks } from '../context/TasksContext';
import { useAuth } from '../context/AuthContext';
import ScreenHeader from '../components/ScreenHeader';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';

export default function DashboardScreen() {
  const { tasks, loading, error, refresh } = useTasks();
  const { user } = useAuth();

  if (loading) return <LoadingView />;
  if (error && tasks.length === 0) return <ErrorView message={error} onRetry={refresh} />;

  const count = (s: string) => tasks.filter((t) => t.status === s).length;
  const percent = tasks.length ? Math.round((count('Done') / tasks.length) * 100) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.md }}>
        <ScreenHeader title={`Hi, ${user?.name ?? 'Intern'}`} subtitle="Here is your progress" />
        <SyncBanner />
        <View style={styles.card}>
          <Text style={styles.label}>Overall progress</Text>
          <Text style={styles.num}>{percent}%</Text>
          <View style={styles.barBg}>
            <View style={[styles.barFill, { width: `${percent}%` }]} />
          </View>
        </View>
        {[
          ['Pending', 'Pending Tasks'],
          ['Submitted', 'Submitted'],
          ['Done', 'Completed'],
        ].map(([status, label]) => (
          <View key={status} style={styles.card}>
            <Text style={styles.num}>{count(status)}</Text>
            <Text style={styles.label}>{label}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  num: { fontSize: 32, fontWeight: '700', color: theme.colors.primary },
  label: { color: theme.colors.muted },
  barBg: { height: 8, backgroundColor: theme.colors.border, borderRadius: 4, marginTop: 8 },
  barFill: { height: 8, backgroundColor: theme.colors.success, borderRadius: 4 },
});