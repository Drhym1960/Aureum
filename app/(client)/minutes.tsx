import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { MINUTE_PACKAGES, totalMinutes } from '@/constants/catalog';
import { useAuth } from '@/hooks/useAuth';
import { badgeLabel, formatMinutesLabel, money } from '@/lib/format';
import { goBackOr } from '@/lib/nav';
import { useCheckoutStore } from '@/stores/checkoutStore';

export default function MinutesScreen() {
  const { user } = useAuth();
  const setDraft = useCheckoutStore((s) => s.setDraft);

  function buy(id: string) {
    setDraft({ kind: 'minutes', packageId: id });
    router.push('/(client)/checkout');
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Live chat</Text>
      <Text variant="title">Minute packages</Text>
      <Text variant="muted" style={styles.sub}>
        Unused minutes roll over. You currently hold {formatMinutesLabel(user?.liveSeconds ?? 0)}.
      </Text>
      <View style={styles.list}>
        {MINUTE_PACKAGES.map((pkg) => (
          <Card key={pkg.id} glow={pkg.badge === 'popular'} style={styles.card}>
            <View style={styles.top}>
              <Text variant="section">{pkg.name}</Text>
              {pkg.badge ? <Badge label={badgeLabel(pkg.badge) ?? ''} /> : null}
            </View>
            <Text variant="price">{money(pkg.priceCents)}</Text>
            <Text variant="caption">
              {pkg.minutes} minutes{pkg.bonusMinutes ? ` + ${pkg.bonusMinutes} free` : ''} · {totalMinutes(pkg)} min total
            </Text>
            <Button title="Add to account" onPress={() => buy(pkg.id)} style={styles.btn} />
          </Card>
        ))}
      </View>
      <Button title="Back" variant="ghost" onPress={() => goBackOr('/(client)/(tabs)')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  sub: { marginTop: 8, marginBottom: 20 },
  list: { gap: 12 },
  card: { gap: 8 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  btn: { marginTop: 8 },
});
