import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { SERVICES } from '@/constants/catalog';
import { money } from '@/lib/format';

export default function ServicesScreen() {
  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>The desk</Text>
      <Text variant="title">Readings</Text>
      <Text variant="muted" style={styles.sub}>
        Each sitting is $9.99 and is delivered in your private thread within three hours.
      </Text>
      <View style={styles.list}>
        {SERVICES.map((service) => (
          <Card key={service.id} style={styles.card}>
            <Text variant="label">{money(service.priceCents)} · 3 hour delivery</Text>
            <Text variant="section">{service.name}</Text>
            <Text variant="muted">{service.description}</Text>
            <Button
              title="Begin this reading"
              onPress={() => router.push(`/(client)/service/${service.id}`)}
              style={styles.btn}
            />
          </Card>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  sub: { marginTop: 8, marginBottom: 22 },
  list: { gap: 14 },
  card: { gap: 10 },
  btn: { marginTop: 6 },
});
