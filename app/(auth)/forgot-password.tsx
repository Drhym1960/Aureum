import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { resetPassword } from '@/services/auth';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send a reset email.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.head}>
        <Text variant="title">Reset password</Text>
        <Text variant="muted">We will send a reset link to your email.</Text>
      </View>
      {sent ? (
        <Text variant="gold">If an account exists, a reset email is on its way.</Text>
      ) : (
        <View style={styles.form}>
          <Input
            label="Email"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          {error ? <Text variant="caption" color="#C4A574">{error}</Text> : null}
          <Button title="Send reset link" onPress={() => void onSubmit()} loading={loading} />
        </View>
      )}
      <Link href="/(auth)/login" style={styles.center}>
        <Text variant="caption">Back to sign in</Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: {
    gap: 8,
    paddingTop: 24,
    marginBottom: 28,
  },
  form: {
    gap: 14,
  },
  center: {
    marginTop: 24,
    alignSelf: 'center',
  },
});
