import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { GoldSwitch } from '@/components/ui/GoldSwitch';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/hooks/useAuth';
import { isDemoMode } from '@/lib/config';
import { api } from '@/services/backend';
import { signOut } from '@/services/auth';

const POLICIES = [
  { slug: 'terms', label: 'Terms of Use' },
  { slug: 'privacy', label: 'Privacy Policy' },
  { slug: 'refund', label: 'Refund Policy' },
  { slug: 'disclaimer', label: 'Disclaimer' },
] as const;

export default function ProfileScreen() {
  const { user } = useAuth();

  async function onSignOut() {
    await signOut();
    router.replace('/(auth)/welcome');
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Account</Text>
      <Text variant="title">{user?.displayName}</Text>
      <Text variant="muted">{user?.email}</Text>
      {isDemoMode ? (
        <Text variant="caption" style={styles.demo}>
          Running in demo mode until Firebase keys are added.
        </Text>
      ) : null}

      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text variant="bodyMedium">Push notifications</Text>
            <Text variant="caption">New deliveries and live chat</Text>
          </View>
          <GoldSwitch
            value={user?.notificationsEnabled !== false}
            onValueChange={(value) => {
              if (user) void api.updateProfile(user.uid, { notificationsEnabled: value });
            }}
          />
        </View>
      </Card>

      <Text variant="section" style={styles.heading}>Policies</Text>
      {POLICIES.map((p) => (
        <Card
          key={p.slug}
          onPress={() => router.push(`/(client)/policies/${p.slug}`)}
          style={styles.link}
        >
          <Text>{p.label}</Text>
        </Card>
      ))}

      <Card
        style={styles.link}
        onPress={() =>
          Alert.alert(
            'Refund request',
            'Email billing@aureum.app with your order time. Unused minutes and undelivered readings follow the Refund Policy.',
          )
        }
      >
        <Text>Request a refund</Text>
      </Card>

      <Button title="Sign out" variant="outline" onPress={() => void onSignOut()} style={styles.out} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  demo: { marginTop: 8 },
  card: { marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heading: { marginTop: 28, marginBottom: 12 },
  link: { marginBottom: 10 },
  out: { marginTop: 28 },
});
