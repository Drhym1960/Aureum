import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { EmptyState, LoadingState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { useClients, useThreads } from '@/hooks/useThread';
import { formatMinutesLabel, initials } from '@/lib/format';
import { colors, radii } from '@/theme';

export default function ClientListScreen() {
  const { clients, loading } = useClients();
  const { threads } = useThreads();
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return clients.filter(
      (c) =>
        !needle ||
        c.displayName.toLowerCase().includes(needle) ||
        c.email.toLowerCase().includes(needle),
    );
  }, [clients, q]);

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Book</Text>
      <Text variant="title">Clients</Text>
      <Input placeholder="Search name or email" value={q} onChangeText={setQ} style={styles.search} />
      {loading ? (
        <LoadingState />
      ) : !rows.length ? (
        <EmptyState title="No clients yet" body="The first purchase opens a private thread for that person." />
      ) : (
        <View style={styles.list}>
          {rows.map((client) => {
            const thread = threads.find((t) => t.clientId === client.uid);
            return (
              <Card key={client.uid} onPress={() => router.push(`/(advisor)/client/${client.uid}`)}>
                <View style={styles.row}>
                  <View style={styles.avatar}>
                    <Text variant="gold">{initials(client.displayName)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyMedium">{client.displayName}</Text>
                    <Text variant="caption">{client.email}</Text>
                    <Text variant="caption">
                      {client.questionCredits} credits · {formatMinutesLabel(client.liveSeconds)}
                      {thread?.liveSessionActive ? ' · Live' : ''}
                    </Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  search: { marginVertical: 16 },
  list: { gap: 10 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgElevated,
  },
});
