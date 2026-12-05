import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { OrderCard } from '@/components/OrderCard';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useOrders } from '@/hooks/useOrders';
import { colors, radii } from '@/theme';
import type { OrderStatus } from '@/types';

const FILTERS: Array<{ id: 'all' | 'overdue' | OrderStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
];

export default function AdvisorInbox() {
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const rows = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'overdue') return orders.filter((o) => o.status !== 'completed' && o.dueAt < Date.now());
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Inbox</Text>
      <Text variant="title">Orders</Text>
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={[styles.chip, filter === f.id && styles.chipOn]}
          >
            <Text variant="caption" color={filter === f.id ? colors.bg : colors.textSecondary}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>
      {loading ? (
        <LoadingState />
      ) : !rows.length ? (
        <EmptyState title="No orders in this view" body="Paid readings arrive here as soon as checkout completes." />
      ) : (
        <View style={styles.list}>
          {rows.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              showClient
              onPress={() => router.push(`/(advisor)/order/${order.id}`)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 },
  chip: {
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  list: { gap: 12 },
});
