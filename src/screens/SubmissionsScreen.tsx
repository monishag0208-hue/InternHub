import { Alert, FlatList, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import { useTasks } from '../context/TasksContext';
import ScreenHeader from '../components/ScreenHeader';
import TaskCard from '../components/TaskCard';
import AppButton from '../components/AppButton';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import EmptyState from '../components/EmptyState';

export default function SubmissionsScreen() {
  const { tasks, loading, error, refresh, approveTask } = useTasks();

  if (loading) return <LoadingView />;
  if (error && tasks.length === 0) return <ErrorView message={error} onRetry={refresh} />;

  const submitted = tasks.filter((t) => t.status === 'Submitted');

  const approve = async (id: string) => {
    try {
      await approveTask(id);
    } catch (e: any) {
      Alert.alert('Could not approve', e.message);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={submitted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: theme.spacing.md }}
        ListHeaderComponent={<ScreenHeader title="Review Submissions" subtitle="Tasks submitted by interns" />}
        ListEmptyComponent={<EmptyState message="No submissions to review" />}
        renderItem={({ item }) => (
          <View style={{ marginBottom: theme.spacing.md }}>
            <TaskCard task={item} />
            {item.submissionLink ? <Text style={styles.meta}>Link: {item.submissionLink}</Text> : null}
            {item.submissionNote ? <Text style={styles.meta}>Note: {item.submissionNote}</Text> : null}
            <View style={{ height: theme.spacing.sm }} />
            <AppButton title="Approve" onPress={() => approve(item.id)} />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  meta: { color: theme.colors.muted, marginTop: -8, marginBottom: 4 },
});