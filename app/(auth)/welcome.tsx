import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { APP_NAME, APP_TAGLINE } from '@/constants/catalog';
import { isDemoMode } from '@/lib/config';
import { colors } from '@/theme';

export default function WelcomeScreen() {
  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Logo />
        <Text variant="hero" style={styles.name}>{APP_NAME}</Text>
        <Text variant="subtitle">{APP_TAGLINE}</Text>
        <View style={styles.rule} />
        <Text variant="muted" style={styles.copy}>
          One advisor. Private written readings within three hours. Live minutes that stay on your account until you use them.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button title="Sign in" onPress={() => router.push('/(auth)/login')} />
        <Button title="Create an account" variant="outline" onPress={() => router.push('/(auth)/register')} />
        {isDemoMode ? (
          <Text variant="caption" style={styles.demo}>
            Demo mode is on. Advisor: advisor@aureum.app · Owner123!
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: 48,
    gap: 12,
  },
  name: {
    marginTop: 12,
  },
  rule: {
    width: 48,
    height: 1,
    backgroundColor: colors.gold,
    marginVertical: 8,
  },
  copy: {
    textAlign: 'center',
    maxWidth: 320,
  },
  actions: {
    marginTop: 48,
    gap: 12,
  },
  demo: {
    textAlign: 'center',
    marginTop: 8,
  },
});
