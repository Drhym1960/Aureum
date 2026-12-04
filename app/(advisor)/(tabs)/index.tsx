import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OrderCard } from '@/components/OrderCard';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useOrders } from '@/hooks/useOrders';
import { useThreads } from '@/hooks/useThread';
import { colors } from '@/theme';

export default function AdvisorDashboard() {
  const { orders } = useOrders();
  const { threads } = useThreads();
  const pending = orders.filter((o) => o.status !== 'completed');
  const completed = orders.filter((o) => o.status === 'completed');
  const live = threads.filter((t) => t.liveSessionActive || t.liveSessionId);
  const overdue = pending.filter((o) => o.dueAt < Date.now());

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Advisor desk</Text>
      <Text variant="title">Aureum</Text>
      <Text variant="subtitle" style={styles.sub}>Incoming orders appear the moment a client pays.</Text>

      <View style={styles.stats}>
        <Card style={styles.stat}>
          <Text variant="label">Pending</Text>
          <Text variant="price">{pending.length}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text variant="label">Completed</Text>
          <Text variant="price">{completed.length}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text variant="label">Live</Text>
          <Text variant="price">{live.length}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text variant="label">Overdue</Text>
          <Text variant="price">{overdue.length}</Text>
        </Card>
      </View>

      {live.length ? (
        <>
          <Text variant="section" style={styles.heading}>Live now</Text>
          {live.map((thread) => (
            <Card
              key={thread.clientId}
              onPress={() => router.push(`/(advisor)/client/${thread.clientId}`)}
              style={styles.live}
            >
              <Text variant="label">Live chat</Text>
              <Text variant="section">{thread.clientName}</Text>
              <Text variant="caption">{thread.lastMessage}</Text>
            </Card>
          ))}
        </>
      ) : null}

      <Text variant="section" style={styles.heading}>Waiting on you</Text>
      {pending.length ? (
        pending.slice(0, 6).map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            showClient
            onPress={() => router.push(`/(advisor)/order/${order.id}`)}
          />
        ))
      ) : (
        <Card>
          <Text variant="muted">The desk is quiet. New paid readings will land here instantly.</Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  sub: { marginTop: 6, marginBottom: 22 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  stat: { width: '47%', flexGrow: 1, gap: 6 },
  heading: { marginTop: 16, marginBottom: 12 },
  live: { marginBottom: 10, gap: 6, borderColor: colors.gold },
});
