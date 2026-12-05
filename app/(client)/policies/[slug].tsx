import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { POLICIES, type PolicySlug } from '@/constants/policies';
import { goBackOr } from '@/lib/nav';

export default function PolicyScreen() {
  const { slug } = useLocalSearchParams<{ slug: PolicySlug }>();
  const policy = slug && slug in POLICIES ? POLICIES[slug] : null;

  if (!policy) {
    return (
      <Screen>
        <Text variant="title">Page not found</Text>
        <Button title="Back" onPress={() => goBackOr('/(client)/(tabs)/profile')} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Updated {policy.updated}</Text>
      <Text variant="title">{policy.title}</Text>
      {policy.sections.map((section) => (
        <View key={section.heading} style={styles.section}>
          <Text variant="section">{section.heading}</Text>
          <Text variant="muted">{section.body}</Text>
        </View>
      ))}
      <Button title="Back" variant="ghost" onPress={() => goBackOr('/(client)/(tabs)/profile')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  section: { marginTop: 22, gap: 8 },
});
