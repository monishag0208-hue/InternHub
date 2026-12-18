import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Task } from '../types';
import { theme } from '../constants/theme';

type Props = { task: Task };

export default function TaskCard({ task }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.description}>{task.description}</Text>
      <View style={styles.row}>
        <Text style={styles.meta}>Deadline: {task.deadline}</Text>
        <Text style={styles.status}>{task.status}</Text>
      </View>
      <Text style={styles.meta}>Mentor: {task.mentor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  title: { fontSize: theme.font.title, fontWeight: 'bold', color: theme.colors.text, marginBottom: theme.spacing.xs },
  description: { fontSize: theme.font.body, color: theme.colors.muted, marginBottom: theme.spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: theme.spacing.xs },
  meta: { fontSize: theme.font.small, color: theme.colors.muted },
  status: { fontSize: theme.font.small, fontWeight: 'bold', color: theme.colors.primary },
});