import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { DEMO_ADVISOR_EMAIL, SLA_HOURS } from '@/constants/catalog';
import { useAuth } from '@/hooks/useAuth';
import { isDemoMode } from '@/lib/config';
import { signOut } from '@/services/auth';

export default function AdvisorSettings() {
  const { user } = useAuth();

  async function onSignOut() {
    await signOut();
    router.replace('/(auth)/welcome');
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Advisor</Text>
      <Text variant="title">Settings</Text>
      <Card style={styles.card}>
        <Text variant="label">Signed in</Text>
        <Text variant="section">{user?.displayName}</Text>
        <Text variant="caption">{user?.email}</Text>
      </Card>
      <Card style={styles.card}>
        <Text variant="label">Desk rules</Text>
        <Text>Single advisor account. Clients cannot be promoted.</Text>
        <Text variant="caption">Delivery window: {SLA_HOURS} hours from purchase.</Text>
        <Text variant="caption">Reserved login: {DEMO_ADVISOR_EMAIL}</Text>
        {isDemoMode ? (
          <Text variant="caption">Demo mode is active. Connect Firebase and Google Play Billing to go live.</Text>
        ) : null}
      </Card>
      <Button title="Sign out" variant="outline" onPress={() => void onSignOut()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  card: { marginVertical: 12, gap: 8 },
});
