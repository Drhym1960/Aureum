import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { ChatThread } from '@/components/ChatThread';
import { Composer } from '@/components/Composer';
import { LiveTimer } from '@/components/LiveTimer';
import { Button } from '@/components/ui/Button';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/hooks/useAuth';
import { useLiveTimer } from '@/hooks/useLiveTimer';
import { useLiveSession, useThread } from '@/hooks/useThread';
import { formatMinutesLabel } from '@/lib/format';
import { api } from '@/services/backend';
import { colors } from '@/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ClientChatScreen() {
  const { user } = useAuth();
  const { messages, loading } = useThread(user?.uid);
  const session = useLiveSession(user?.uid);
  const { remaining } = useLiveTimer(session);

  async function requestLive() {
    if (!user) return;
    try {
      await api.requestLiveSession(user);
    } catch (e) {
      Alert.alert('Live chat', e instanceof Error ? e.message : 'Could not start a session.');
    }
  }

  async function endLive() {
    if (!session) return;
    await api.endLiveSession(session.id);
  }

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.head}>
        <Text variant="label">Private thread</Text>
        <Text variant="section">With Aureum</Text>
        <Text variant="caption">{formatMinutesLabel(user.liveSeconds)} remaining</Text>
      </View>
      <LiveTimer remaining={remaining} status={session?.status} />
      <View style={styles.actions}>
        {!session ? (
          <Button title="Request live minutes" variant="outline" onPress={() => void requestLive()} />
        ) : session.status === 'active' ? (
          <Button title="End live session" variant="outline" onPress={() => void endLive()} />
        ) : null}
        {(user.liveSeconds ?? 0) < 60 ? (
          <Button title="Buy minutes" variant="ghost" onPress={() => router.push('/(client)/minutes')} />
        ) : null}
      </View>
      {loading ? (
        <LoadingState />
      ) : !messages.length ? (
        <EmptyState
          title="Your thread is waiting"
          body="Orders, photographs, and live chat all live here — one conversation with your advisor."
        />
      ) : (
        <ChatThread messages={messages} selfRole="client" />
      )}
      <Composer
        onSend={(text) =>
          api.sendMessage({
            clientId: user.uid,
            senderId: user.uid,
            senderRole: 'client',
            text,
          })
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  head: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 4 },
  actions: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
});
