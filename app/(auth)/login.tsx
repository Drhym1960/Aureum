import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { isDemoMode } from '@/lib/config';
import {
  demoGoogle,
  finishGoogleSignIn,
  googleSignInConfigured,
  signIn,
  useGoogleAuthRequest,
} from '@/services/auth';

export default function LoginScreen() {
  const [email, setEmail] = useState(isDemoMode ? 'advisor@aureum.app' : '');
  const [password, setPassword] = useState(isDemoMode ? 'Owner123!' : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [request, , promptAsync] = useGoogleAuthRequest();

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  }

  async function onGoogle() {
    setError(null);
    setLoading(true);
    try {
      if (isDemoMode) {
        await demoGoogle();
        router.replace('/');
        return;
      }
      const result = await promptAsync();
      if (result.type === 'success' && result.params.id_token) {
        await finishGoogleSignIn(String(result.params.id_token));
        router.replace('/');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Google sign-in is not available yet.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.head}>
        <Logo size="sm" />
        <Text variant="title">Welcome back</Text>
        <Text variant="muted">Sign in to your private readings.</Text>
      </View>
      <View style={styles.form}>
        <Input
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <Input
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        {error ? <Text variant="caption" color="#C4A574">{error}</Text> : null}
        <Button title="Sign in" onPress={() => void onSubmit()} loading={loading} />
        <Button
          title="Continue with Google"
          variant="outline"
          onPress={() => void onGoogle()}
          disabled={!isDemoMode && (!googleSignInConfigured || !request)}
        />
        <Link href="/(auth)/forgot-password" style={styles.center}>
          <Text variant="gold">Forgot password</Text>
        </Link>
        <Link href="/(auth)/register" style={styles.center}>
          <Text variant="caption">Need an account? Create one</Text>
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
  center: {
    alignSelf: 'center',
    marginTop: 4,
  },
});
