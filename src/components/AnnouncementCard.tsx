import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Announcement } from '../types';
import { theme } from '../constants/theme';

type Props = { item: Announcement };

export default function AnnouncementCard({ item }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.message}>{item.message}</Text>
      <Text style={styles.date}>{item.date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.info,
    borderRadius: theme.radius.sm,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  title: { fontSize: theme.font.body, fontWeight: 'bold', color: theme.colors.text },
  message: { fontSize: theme.font.body, color: theme.colors.muted, marginVertical: theme.spacing.xs },
  date: { fontSize: theme.font.small, color: theme.colors.muted },
});