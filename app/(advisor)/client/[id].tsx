import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatThread } from '@/components/ChatThread';
import { Composer } from '@/components/Composer';
import { LiveTimer } from '@/components/LiveTimer';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/hooks/useAuth';
import { useLiveTimer } from '@/hooks/useLiveTimer';
import { useLiveSession, useProfile, useThread } from '@/hooks/useThread';
import { formatMinutesLabel } from '@/lib/format';
import { api } from '@/services/backend';
import { colors } from '@/theme';

export default function AdvisorClientThread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const client = useProfile(id);
  const { messages, loading } = useThread(id);
  const session = useLiveSession(id);
  const { remaining } = useLiveTimer(session);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (id) void api.markThreadRead(id, 'advisor');
  }, [id, messages.length]);

  async function join() {
    if (!session) return;
    setBusy(true);
    try {
      await api.joinLiveSession(session.id);
    } catch (e) {
      Alert.alert('Live chat', e instanceof Error ? e.message : 'Could not join.');
    } finally {
      setBusy(false);
    }
  }

  async function end() {
    if (!session) return;
    await api.endLiveSession(session.id);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.head}>
        <Text variant="label">Client thread</Text>
        <Text variant="section">{client?.displayName ?? 'Client'}</Text>
        <Text variant="caption">
          {client?.email} · {client ? formatMinutesLabel(client.liveSeconds) : ''}
        </Text>
      </View>
      <LiveTimer remaining={remaining} status={session?.status} />
      <View style={styles.actions}>
        {session?.status === 'waiting' ? (
          <Button title="Join live session" onPress={() => void join()} loading={busy} />
        ) : null}
        {session?.status === 'active' ? (
          <Button title="End live session" variant="outline" onPress={() => void end()} />
        ) : null}
        <Button title="Back to desk" variant="ghost" onPress={() => router.replace('/(advisor)/(tabs)')} />
      </View>
      {!loading ? <ChatThread messages={messages} selfRole="advisor" /> : null}
      <Composer
        onSend={(text) =>
          api.sendMessage({
            clientId: id,
            senderId: user?.uid ?? 'advisor',
            senderRole: 'advisor',
            text,
          })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 20, paddingTop: 8, gap: 4 },
  actions: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
});
