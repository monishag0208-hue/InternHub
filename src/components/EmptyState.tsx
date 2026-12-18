import { View, Text } from 'react-native';
import { theme } from '../constants/theme';

export default function EmptyState({ message }: { message: string }) {
  return (
    <View style={{ padding: theme.spacing.xl, alignItems: 'center' }}>
      <Text style={{ color: theme.colors.muted }}>{message}</Text>
    </View>
  );
}
