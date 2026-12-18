import { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import { useTasks } from '../context/TasksContext';
import { useAuth } from '../context/AuthContext';
import { getCachedPlan, getTaskPlan } from '../services/aiService';
import { TaskPlan } from '../utils/offlinePlan';
import StatusBadge from '../components/StatusBadge';
import AppButton from '../components/AppButton';
import AiPlanCard from '../components/AiPlanCard';

export default function TaskDetailsScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { tasks } = useTasks();
  const { user } = useAuth();
  const task = tasks.find((t) => t.id === id);
  const [plan, setPlan] = useState<TaskPlan | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    getCachedPlan(id).then((p) => {
      if (p) setPlan(p);
    });
  }, [id]);

  const askAi = async () => {
    if (!task) return;
    setAiLoading(true);
    try {
      setPlan(await getTaskPlan(task));
    } finally {
      setAiLoading(false);
    }
  };

  if (!task) return <Text style={{ padding: 20 }}>Task not found</Text>;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.md }}>
        <View style={styles.card}>
          <Text style={styles.title}>{task.title}</Text>
          <StatusBadge status={task.status} />
          <Text style={styles.desc}>{task.description}</Text>
          <Text style={styles.meta}>Deadline: {task.deadline}</Text>
          <Text style={styles.meta}>Mentor: {task.mentor}</Text>
          {task.submissionLink ? <Text style={styles.meta}>Link: {task.submissionLink}</Text> : null}
          {task.submissionNote ? <Text style={styles.meta}>Note: {task.submissionNote}</Text> : null}
        </View>

        {plan ? <AiPlanCard plan={plan} /> : null}
        <AppButton
          title={plan ? 'Regenerate plan' : 'AI Task Helper'}
          onPress={askAi}
          loading={aiLoading}
        />
        <View style={{ height: theme.spacing.sm }} />

        {user?.role === 'Intern' && task.status === 'Pending' ? (
          <>
            <AppButton title="Submit Work" onPress={() => navigation.navigate('SubmitWork', { id: task.id })} />
            <View style={{ height: theme.spacing.sm }} />
          </>
        ) : null}
        <AppButton title="Go Back" variant="secondary" onPress={() => navigation.goBack()} />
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
  title: { fontSize: theme.font.heading, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  desc: { marginTop: 12, color: theme.colors.text },
  meta: { marginTop: 8, color: theme.colors.muted },
});