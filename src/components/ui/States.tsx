import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

export function LoadingState({ label = 'A moment…' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.gold} size="large" />
      <Text variant="caption" style={styles.gap}>{label}</Text>
    </View>
  );
}

export function EmptyState({
  title,
  body,
  action,
  actionLabel,
}: {
  title: string;
  body: string;
  action?: () => void;
  actionLabel?: string;
}) {
  return (
    <View style={styles.center}>
      <Text variant="label">Aureum</Text>
      <Text variant="section" style={styles.title}>{title}</Text>
      <Text variant="muted" style={styles.body}>{body}</Text>
      {action && actionLabel ? (
        <Button title={actionLabel} onPress={action} style={styles.btn} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.center}>
      <Text variant="label">Something paused</Text>
      <Text variant="section" style={styles.title}>We could not load this</Text>
      <Text variant="muted" style={styles.body}>{message}</Text>
      {onRetry ? <Button title="Try again" onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 10,
  },
  gap: {
    marginTop: 12,
  },
  title: {
    textAlign: 'center',
    marginTop: 6,
  },
  body: {
    textAlign: 'center',
    maxWidth: 320,
  },
  btn: {
    marginTop: 12,
    minWidth: 180,
  },
});
