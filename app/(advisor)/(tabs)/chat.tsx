import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { EmptyState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useThreads } from '@/hooks/useThread';
import { formatDate } from '@/lib/format';
import { colors } from '@/theme';

export default function AdvisorLiveScreen() {
  const { threads } = useThreads();
  const live = threads.filter((t) => t.liveSessionActive || t.liveSessionId);
  const recent = threads.filter((t) => !live.includes(t)).slice(0, 12);

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Live</Text>
      <Text variant="title">Sessions</Text>
      <Text variant="muted" style={styles.sub}>Minute timers run only while a session is open.</Text>

      <Text variant="section" style={styles.heading}>Waiting or live</Text>
      {!live.length ? (
        <EmptyState title="No live requests" body="When a client spends minutes, they appear here instantly." />
      ) : (
        live.map((thread) => (
          <Card
            key={thread.clientId}
            onPress={() => router.push(`/(advisor)/client/${thread.clientId}`)}
            style={styles.live}
          >
            <Text variant="label">{thread.liveSessionActive ? 'In session' : 'Requested'}</Text>
            <Text variant="section">{thread.clientName}</Text>
            <Text variant="caption">{thread.lastMessage}</Text>
          </Card>
        ))
      )}

      <Text variant="section" style={styles.heading}>Recent threads</Text>
      {recent.map((thread) => (
        <Card key={thread.clientId} onPress={() => router.push(`/(advisor)/client/${thread.clientId}`)} style={styles.item}>
          <Text variant="bodyMedium">{thread.clientName}</Text>
          <Text variant="caption" numberOfLines={1}>{thread.lastMessage}</Text>
          <Text variant="caption">{formatDate(thread.lastMessageAt)}</Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  sub: { marginTop: 8, marginBottom: 8 },
  heading: { marginTop: 20, marginBottom: 12 },
  live: { marginBottom: 10, gap: 6, borderColor: colors.gold },
  item: { marginBottom: 10, gap: 4 },
});
