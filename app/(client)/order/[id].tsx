import { router, useLocalSearchParams } from 'expo-router';
import { goBackOr } from '@/lib/nav';
import { StyleSheet, View } from 'react-native';

import { ImageGrid } from '@/components/ImageGrid';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useOrder } from '@/hooks/useOrders';
import { formatDate, formatDue, money, statusLabel } from '@/lib/format';

export default function ClientOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { order, loading } = useOrder(id);

  if (loading) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (!order) {
    return (
      <Screen>
        <EmptyState title="Order not found" body="It may still be settling. Return to history in a moment." />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Order</Text>
      <View style={styles.row}>
        <Text variant="title">{order.serviceName}</Text>
        <Badge label={statusLabel(order.status)} />
      </View>
      <Text variant="caption">{formatDate(order.createdAt)}</Text>
      {order.status !== 'completed' ? (
        <Text variant="gold" style={styles.due}>{formatDue(order.dueAt)}</Text>
      ) : null}

      <Card style={styles.card}>
        <Text variant="label">Your question</Text>
        <Text>{order.question}</Text>
      </Card>

      {order.imageUrls.length ? (
        <Card style={styles.card}>
          <Text variant="label">Attached pictures</Text>
          <ImageGrid uris={order.imageUrls} />
        </Card>
      ) : null}

      {order.deliveryText ? (
        <Card style={styles.card}>
          <Text variant="label">Reading</Text>
          <Text>{order.deliveryText}</Text>
        </Card>
      ) : (
        <Card style={styles.card}>
          <Text variant="muted">
            Your advisor is sitting with this now. You will receive a push notification and email when it is complete.
          </Text>
        </Card>
      )}

      <Text variant="caption">
        {order.usedCredit ? 'Paid with 1 question credit' : `Paid ${money(order.amountCents)}`}
      </Text>
      <Button title="Open thread" onPress={() => router.push('/(client)/(tabs)/chat')} style={styles.btn} />
      <Button title="Back" variant="ghost" onPress={() => goBackOr('/(client)/(tabs)/orders')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  due: { marginTop: 8 },
  card: { marginTop: 16, gap: 10 },
  btn: { marginTop: 24 },
});
