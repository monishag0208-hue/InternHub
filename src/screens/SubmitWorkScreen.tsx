import { isValidUrl } from '../utils/validation';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import ScreenHeader from '../components/ScreenHeader';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { useTasks } from '../context/TasksContext';

export default function SubmitWorkScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { tasks, submitWork } = useTasks();
  const task = tasks.find((t) => t.id === id);
  const [link, setLink] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ link?: string; note?: string }>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
  if (!isValidUrl(link)) e.link = 'Enter a valid link (starts with http:// or https://)';
    if (note.trim().length < 10) e.note = 'Note must be at least 10 characters';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      await submitWork(id, link.trim(), note.trim());
      Alert.alert('Submitted', 'Your work was sent to the mentor.');
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Could not submit', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.md }} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Submit Work" subtitle={task?.title} />
        <AppInput
          label="GitHub / Drive link"
          value={link}
          onChangeText={setLink}
          autoCapitalize="none"
          keyboardType="url"
          placeholder="https://github.com/..."
          error={errors.link}
        />
        <AppInput
          label="Note to mentor"
          value={note}
          onChangeText={setNote}
          multiline
          style={{ height: 100, textAlignVertical: 'top' }}
          error={errors.note}
        />
        <AppButton title="Submit" onPress={submit} loading={saving} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
});