import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';

export default function ScreenHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: theme.spacing.md },
  title: { fontSize: theme.font.heading, fontWeight: '700', color: theme.colors.text },
  subtitle: { fontSize: theme.font.body, color: theme.colors.muted, marginTop: 2 },
});
