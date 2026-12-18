import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import ScreenHeader from '../components/ScreenHeader';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export default function SignupScreen({ navigation }: any) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('Intern');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
    if (name.trim().length < 2) e.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email';
    if (password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await signup(name.trim(), email.trim(), password, role);
    } catch (err: any) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: theme.spacing.lg }}>
        <ScreenHeader title="Create Account" subtitle="Join InternHub" />
        <AppInput label="Full Name" value={name} onChangeText={setName} error={errors.name} />
        <AppInput label="Email" value={email} onChangeText={setEmail}
          autoCapitalize="none" keyboardType="email-address" error={errors.email} />
        <AppInput label="Password" value={password} onChangeText={setPassword}
          secureTextEntry error={errors.password} />

        <Text style={styles.label}>I am a</Text>
        <View style={styles.roles}>
          {(['Intern', 'Mentor'] as UserRole[]).map((r) => (
            <Pressable key={r} onPress={() => setRole(r)}
              style={[styles.role, role === r && styles.roleActive]}>
              <Text style={[styles.roleText, role === r && { color: '#fff' }]}>{r}</Text>
            </Pressable>
          ))}
        </View>

        {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
        <AppButton title="Sign Up" onPress={submit} loading={loading} />
        <Pressable onPress={() => navigation.goBack()} style={{ marginTop: theme.spacing.md }}>
          <Text style={styles.link}>Already have an account? Login</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  label: { color: theme.colors.text, fontWeight: '600', marginBottom: 4 },
  roles: { flexDirection: 'row', gap: 12, marginBottom: theme.spacing.lg },
  role: {
    flex: 1, padding: theme.spacing.md, borderRadius: theme.radius.md,
    borderWidth: 1, borderColor: theme.colors.primary, alignItems: 'center',
  },
  roleActive: { backgroundColor: theme.colors.primary },
  roleText: { color: theme.colors.primary, fontWeight: '600' },
  formError: { color: '#DC2626', marginBottom: theme.spacing.sm },
  link: { color: theme.colors.primary, textAlign: 'center', fontWeight: '600' },
});