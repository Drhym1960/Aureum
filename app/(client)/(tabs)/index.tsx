import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CreditPills } from '@/components/CreditPills';
import { OrderCard } from '@/components/OrderCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { SERVICES } from '@/constants/catalog';
import { useAuth } from '@/hooks/useAuth';
import { useOrders } from '@/hooks/useOrders';
import { money } from '@/lib/format';
import { colors } from '@/theme';

export default function ClientHome() {
  const { user } = useAuth();
  const { orders } = useOrders(user?.uid);
  const latest = orders[0];

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Aureum</Text>
      <Text variant="title">Good evening{user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}</Text>
      <Text variant="subtitle" style={styles.sub}>
        Private readings and live minutes, held in one thread.
      </Text>

      <View style={styles.block}>
        <CreditPills
          questionCredits={user?.questionCredits ?? 0}
          liveSeconds={user?.liveSeconds ?? 0}
        />
      </View>

      <View style={styles.actions}>
        <Button title="Buy live minutes" onPress={() => router.push('/(client)/minutes')} />
        <Button
          title="Add a question credit · $9.99"
          variant="outline"
          onPress={() => router.push({ pathname: '/(client)/checkout', params: { kind: 'credit' } })}
        />
      </View>

      <Text variant="section" style={styles.heading}>Readings</Text>
      <View style={styles.grid}>
        {SERVICES.map((service) => (
          <Card
            key={service.id}
            onPress={() => router.push(`/(client)/service/${service.id}`)}
            style={styles.service}
          >
            <Text variant="label">{money(service.priceCents)}</Text>
            <Text variant="section">{service.name}</Text>
            <Text variant="caption">{service.tagline}</Text>
          </Card>
        ))}
      </View>

      <Text variant="section" style={styles.heading}>Latest order</Text>
      {latest ? (
        <OrderCard order={latest} onPress={() => router.push(`/(client)/order/${latest.id}`)} />
      ) : (
        <Card>
          <Text variant="muted">
            When you purchase a reading, it appears here and on the advisor desk immediately.
          </Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: {
    marginTop: 8,
    marginBottom: 8,
  },
  sub: {
    marginTop: 6,
    marginBottom: 22,
  },
  block: {
    marginBottom: 16,
  },
  actions: {
    gap: 10,
    marginBottom: 28,
  },
  heading: {
    marginBottom: 12,
    marginTop: 8,
  },
  grid: {
    gap: 12,
    marginBottom: 28,
  },
  service: {
    backgroundColor: colors.card,
    gap: 6,
  },
});
