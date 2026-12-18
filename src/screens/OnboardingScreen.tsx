import { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';

const slides = [
  { icon: 'clipboard' as const, title: 'Track Your Tasks', text: 'See all tasks, deadlines and requirements in one place.' },
  { icon: 'megaphone' as const, title: 'Stay Updated', text: 'Get announcements and mentor updates instantly.' },
  { icon: 'cloud-upload' as const, title: 'Submit Your Work', text: 'Check your submission status and mentor feedback.' },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const { finishOnboarding } = useAuth();
  const slide = slides[index];
  const last = index === slides.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.skip} onPress={finishOnboarding}>
        <Text style={{ color: theme.colors.muted }}>Skip</Text>
      </Pressable>
      <View style={styles.center}>
        <Ionicons name={slide.icon} size={100} color={theme.colors.primary} />
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.text}>{slide.text}</Text>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      </View>
      <View style={{ padding: theme.spacing.lg }}>
        <AppButton
          title={last ? 'Get Started' : 'Next'}
          onPress={() => (last ? finishOnboarding() : setIndex(index + 1))}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  skip: { alignSelf: 'flex-end', padding: theme.spacing.md },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.spacing.lg },
  title: { fontSize: 24, fontWeight: '700', color: theme.colors.text, marginTop: theme.spacing.lg },
  text: { textAlign: 'center', color: theme.colors.muted, marginTop: theme.spacing.sm },
  dots: { flexDirection: 'row', marginTop: theme.spacing.lg, gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.colors.border },
  dotActive: { backgroundColor: theme.colors.primary, width: 24 },
});