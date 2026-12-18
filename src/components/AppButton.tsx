import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
};

export default function AppButton({ title, onPress, variant = 'primary', loading }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={[styles.btn, primary ? styles.primary : styles.secondary]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? '#fff' : theme.colors.primary} />
      ) : (
        <Text style={[styles.text, { color: primary ? '#fff' : theme.colors.primary }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { padding: theme.spacing.md, borderRadius: theme.radius.md, alignItems: 'center' },
  primary: { backgroundColor: theme.colors.primary },
  secondary: { borderWidth: 1, borderColor: theme.colors.primary },
  text: { fontSize: theme.font.body, fontWeight: '600' },
});
