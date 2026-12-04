import { StyleSheet, View } from 'react-native';

import { formatMinutes } from '@/lib/format';
import { colors, radii } from '@/theme';
import type { LiveSession } from '@/types';
import { Text } from './ui/Text';

export function LiveTimer({
  remaining,
  status,
}: {
  remaining: number;
  status: LiveSession['status'] | undefined;
}) {
  if (!status || status === 'ended') return null;
  return (
    <View style={styles.bar}>
      <Text variant="label">{status === 'waiting' ? 'Waiting for advisor' : 'Live session'}</Text>
      <Text variant="price">{formatMinutes(remaining)}</Text>
      <Text variant="caption">
        {status === 'waiting' ? 'Minutes begin when the session opens' : 'Minutes counting in real time'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 14,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.card,
    alignItems: 'center',
    gap: 2,
  },
});
