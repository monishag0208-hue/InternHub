import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import AppButton from './AppButton';

type Props = { message: string; onRetry: () => void };

export default function ErrorView({ message, onRetry }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.msg}>{message}</Text>
      <View style={{ width: 160, marginTop: theme.spacing.md }}>
        <AppButton title="Retry" onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg },
  title: { fontSize: theme.font.title, fontWeight: '700', color: theme.colors.text },
  msg: { color: theme.colors.muted, textAlign: 'center', marginTop: theme.spacing.sm },
});