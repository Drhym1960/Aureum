import { StyleSheet, View } from 'react-native';

import { formatDate, formatDue, money, statusColor, statusLabel } from '@/lib/format';
import { colors } from '@/theme';
import type { Order } from '@/types';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';
import { Text } from './ui/Text';

export function OrderCard({
  order,
  onPress,
  showClient,
}: {
  order: Order;
  onPress?: () => void;
  showClient?: boolean;
}) {
  const overdue = order.status !== 'completed' && order.dueAt < Date.now();
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.top}>
        <Badge
          label={overdue && order.status !== 'completed' ? 'Overdue' : statusLabel(order.status)}
          tone={order.status === 'completed' ? 'cream' : overdue ? 'gold' : 'muted'}
        />
        <Text variant="caption">{formatDate(order.createdAt)}</Text>
      </View>
      <Text variant="section">{order.serviceName}</Text>
      {showClient ? <Text variant="caption">{order.clientName}</Text> : null}
      <Text variant="muted" numberOfLines={2} style={styles.q}>
        {order.question}
      </Text>
      <View style={styles.bottom}>
        <Text variant="gold">{order.usedCredit ? '1 credit' : money(order.amountCents)}</Text>
        {order.status !== 'completed' ? (
          <Text style={{ color: statusColor(order.status) }}>{formatDue(order.dueAt)}</Text>
        ) : (
          <Text variant="caption">Delivered</Text>
        )}
        {order.imageUrls.length ? (
          <Text variant="caption">{order.imageUrls.length} photo{order.imageUrls.length > 1 ? 's' : ''}</Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  q: {
    marginTop: 2,
  },
  bottom: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
  },
});
