import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import { ImageGrid } from '@/components/ImageGrid';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useOrder } from '@/hooks/useOrders';
import { formatDate, formatDue, statusLabel } from '@/lib/format';
import { goBackOr } from '@/lib/nav';
import { api } from '@/services/backend';

export default function AdvisorOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { order, loading } = useOrder(id);
  const [delivery, setDelivery] = useState('');
  const [busy, setBusy] = useState(false);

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
        <EmptyState title="Order missing" body="It may still be writing to the desk." />
      </Screen>
    );
  }

  async function markProgress() {
    if (!order) return;
    setBusy(true);
    try {
      await api.updateOrderStatus(order.id, 'in_progress');
    } finally {
      setBusy(false);
    }
  }

  async function complete() {
    if (!order) return;
    if (!delivery.trim()) {
      Alert.alert('Delivery', 'Write the reading before marking it complete. It is posted to the client thread.');
      return;
    }
    setBusy(true);
    try {
      await api.updateOrderStatus(order.id, 'completed', delivery.trim());
      Alert.alert('Delivered', 'The client has been notified in-app. Push and email send when Cloud Functions are deployed.');
      router.push(`/(advisor)/client/${order.clientId}`);
    } catch (e) {
      Alert.alert('Could not complete', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>{order.clientName}</Text>
      <Text variant="title">{order.serviceName}</Text>
      <Badge label={statusLabel(order.status)} />
      <Text variant="caption">{formatDate(order.createdAt)}</Text>
      {order.status !== 'completed' ? <Text variant="gold">{formatDue(order.dueAt)}</Text> : null}

      <Card style={styles.card}>
        <Text variant="label">Question</Text>
        <Text>{order.question}</Text>
      </Card>

      {order.imageUrls.length ? (
        <Card style={styles.card}>
          <Text variant="label">Pictures from the client</Text>
          <ImageGrid uris={order.imageUrls} />
        </Card>
      ) : (
        <Card style={styles.card}>
          <Text variant="muted">No pictures were attached.</Text>
        </Card>
      )}

      {order.status !== 'completed' ? (
        <>
          <Input
            label="Written reading"
            value={delivery}
            onChangeText={setDelivery}
            multiline
            style={styles.area}
            placeholder="Write the reading. It is posted to the client thread and emailed."
          />
          {order.status === 'pending' ? (
            <Button title="Mark in progress" variant="outline" onPress={() => void markProgress()} loading={busy} />
          ) : null}
          <Button title="Mark completed & notify" onPress={() => void complete()} loading={busy} style={styles.btn} />
        </>
      ) : (
        <Card style={styles.card}>
          <Text variant="label">Delivered</Text>
          <Text>{order.deliveryText}</Text>
        </Card>
      )}

      <Button title="Open client thread" variant="outline" onPress={() => router.push(`/(advisor)/client/${order.clientId}`)} />
      <Button title="Back" variant="ghost" onPress={() => goBackOr('/(advisor)/(tabs)/orders')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  card: { marginTop: 16, gap: 10 },
  area: { minHeight: 180, textAlignVertical: 'top', marginTop: 8 },
  btn: { marginTop: 12, marginBottom: 8 },
});
