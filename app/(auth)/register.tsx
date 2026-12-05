import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { signUp } from '@/services/auth';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    if (password.length < 8) {
      setError('Use at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      await signUp(email, password, name);
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create your account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.head}>
        <Logo size="sm" />
        <Text variant="title">Create your account</Text>
        <Text variant="muted">A private space for your questions and live minutes.</Text>
      </View>
      <View style={styles.form}>
        <Input
          label="Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          placeholder="Elena Voss"
        />
        <Input
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          placeholder="you@email.com"
        />
        <Input
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
        />
        {error ? <Text variant="caption" color="#C4A574">{error}</Text> : null}
        <Button title="Create account" onPress={() => void onSubmit()} loading={loading} />
        <Text variant="caption" style={styles.legal}>
          By continuing you agree to the Terms of Use, Privacy Policy, Refund Policy, and Disclaimer.
        </Text>
        <Link href="/(auth)/login" style={styles.center}>
          <Text variant="gold">Already have an account? Sign in</Text>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 24,
    marginBottom: 32,
  },
  form: {
    gap: 14,
  },
  legal: {
    textAlign: 'center',
  },
  center: {
    alignSelf: 'center',
  },
});
