import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { OrderCard } from '@/components/OrderCard';
import { EmptyState } from '@/components/ui/States';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/hooks/useAuth';
import { useOrders } from '@/hooks/useOrders';
import { colors, radii } from '@/theme';
import type { OrderStatus } from '@/types';

const FILTERS: Array<{ id: 'all' | OrderStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

export default function OrdersScreen() {
  const { user } = useAuth();
  const { orders, loading } = useOrders(user?.uid);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['id']>('all');
  const rows = useMemo(
    () => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter],
  );

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>History</Text>
      <Text variant="title">Your orders</Text>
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
      {!loading && !rows.length ? (
        <EmptyState
          title="No orders yet"
          body="Purchase a reading and it will appear here the moment payment clears."
          actionLabel="Browse readings"
          action={() => router.push('/(client)/(tabs)/services')}
        />
      ) : (
        <View style={styles.list}>
          {rows.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onPress={() => router.push(`/(client)/order/${order.id}`)}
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
  list: { gap: 12, paddingBottom: 24 },
});
