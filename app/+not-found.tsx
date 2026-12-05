import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { colors } from '@/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Aureum' }} />
      <View style={styles.container}>
        <Text variant="label">Aureum</Text>
        <Text variant="title">This page is not here</Text>
        <Link href="/" style={styles.link}>
          <Text variant="gold">Return home</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  link: {
    marginTop: 8,
  },
});
