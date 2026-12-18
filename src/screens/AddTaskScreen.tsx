import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import ScreenHeader from '../components/ScreenHeader';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { useTasks } from '../context/TasksContext';
import { useAuth } from '../context/AuthContext';

const isValidDate = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

type Errors = { title?: string; description?: string; deadline?: string };

export default function AddTaskScreen() {
  const { addTask } = useTasks();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const e: Errors = {};
    const today = new Date().toISOString().slice(0, 10);
    if (title.trim().length < 3) e.title = 'Title must be at least 3 characters';
    if (description.trim().length < 10) e.description = 'Description must be at least 10 characters';
    if (!isValidDate(deadline)) e.deadline = 'Use format YYYY-MM-DD (example 2026-12-30)';
    else if (deadline < today) e.deadline = 'Deadline cannot be in the past';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      await addTask({
        title: title.trim(),
        description: description.trim(),
        deadline,
        mentor: user?.name ?? 'Mentor',
      });
      setTitle('');
      setDescription('');
      setDeadline('');
     Alert.alert('Task saved', 'Saved on this phone. It syncs to the server automatically when online.');
    } catch (err: any) {
      Alert.alert('Could not save task', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.md }} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Add Task" subtitle="Create a new task for interns" />
        <AppInput label="Title" value={title} onChangeText={setTitle} error={errors.title} />
        <AppInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ height: 100, textAlignVertical: 'top' }}
          error={errors.description}
        />
        <AppInput
          label="Deadline (YYYY-MM-DD)"
          value={deadline}
          onChangeText={setDeadline}
          placeholder="2026-12-30"
          keyboardType="numbers-and-punctuation"
          error={errors.deadline}
        />
        <AppButton title="Add Task" onPress={submit} loading={saving} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
});