import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { TaskPlan } from '../utils/offlinePlan';

export default function AiPlanCard({ plan }: { plan: TaskPlan }) {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.title}>Your plan</Text>
        <View style={[styles.badge, { backgroundColor: plan.source === 'ai' ? theme.colors.primary : theme.colors.warning }]}>
          <Text style={styles.badgeText}>{plan.source === 'ai' ? 'AI' : 'Offline suggestion'}</Text>
        </View>
      </View>
      {plan.steps.map((s, i) => (
        <Text key={i} style={styles.step}>
          {i + 1}. {s}
        </Text>
      ))}
      {plan.tips.length > 0 ? <Text style={styles.tipsTitle}>Tips</Text> : null}
      {plan.tips.map((t, i) => (
        <Text key={i} style={styles.tip}>
          • {t}
        </Text>
      ))}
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
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: theme.font.title, fontWeight: '700', color: theme.colors.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: theme.radius.lg },
  badgeText: { color: '#fff', fontSize: theme.font.small, fontWeight: '600' },
  step: { color: theme.colors.text, marginTop: 6 },
  tipsTitle: { fontWeight: '700', color: theme.colors.text, marginTop: 12 },
  tip: { color: theme.colors.muted, marginTop: 4 },
});