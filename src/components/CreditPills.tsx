import { StyleSheet, View } from 'react-native';

import { formatMinutesLabel } from '@/lib/format';
import { colors, fonts, radii } from '@/theme';
import { Card } from './ui/Card';
import { Text } from './ui/Text';

export function CreditPills({
  questionCredits,
  liveSeconds,
}: {
  questionCredits: number;
  liveSeconds: number;
}) {
  return (
    <View style={styles.row}>
      <Card style={styles.pill} glow>
        <Text variant="label">Question credits</Text>
        <Text style={styles.num}>{questionCredits}</Text>
        <Text variant="caption">One credit · one reading</Text>
      </Card>
      <Card style={styles.pill} glow>
        <Text variant="label">Live minutes</Text>
        <Text style={styles.num}>{formatMinutesLabel(liveSeconds)}</Text>
        <Text variant="caption">Unused minutes roll over</Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  pill: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    gap: 6,
  },
  num: {
    fontFamily: fonts.sansSemi,
    fontSize: 28,
    lineHeight: 34,
    color: colors.gold,
  },
});
