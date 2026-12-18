import { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import ScreenHeader from '../components/ScreenHeader';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email';
    if (password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: any) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: theme.spacing.lg }}>
        <ScreenHeader title="Welcome Back" subtitle="Login to InternHub" />
        <AppInput label="Email" value={email} onChangeText={setEmail}
          autoCapitalize="none" keyboardType="email-address" error={errors.email} />
        <AppInput label="Password" value={password} onChangeText={setPassword}
          secureTextEntry error={errors.password} />
        {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
        <AppButton title="Login" onPress={submit} loading={loading} />
        <Pressable onPress={() => navigation.navigate('Signup')} style={{ marginTop: theme.spacing.md }}>
          <Text style={styles.link}>New here? Create an account</Text>
        </Pressable>
        <Text style={styles.hint}>Demo: intern@demo.com or mentor@demo.com / 123456</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  formError: { color: '#DC2626', marginBottom: theme.spacing.sm },
  link: { color: theme.colors.primary, textAlign: 'center', fontWeight: '600' },
  hint: { color: theme.colors.muted, textAlign: 'center', marginTop: theme.spacing.lg, fontSize: theme.font.small },
});