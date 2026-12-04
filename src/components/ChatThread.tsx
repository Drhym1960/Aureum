import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { formatDate } from '@/lib/format';
import { colors, fonts, radii } from '@/theme';
import type { ChatMessage, UserRole } from '@/types';
import { ImageGrid } from './ImageGrid';
import { Text } from './ui/Text';

export function ChatThread({
  messages,
  selfRole,
  onEndReached,
}: {
  messages: ChatMessage[];
  selfRole: UserRole;
  onEndReached?: () => void;
}) {
  const list = useRef<FlatList<ChatMessage>>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (messages.length) {
      setTimeout(() => list.current?.scrollToEnd({ animated: true }), 80);
    }
  }, [messages.length]);

  return (
    <>
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        onEndReached={onEndReached}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            mine={item.senderRole === selfRole}
            onOpenImage={setOpen}
          />
        )}
      />
      <Modal visible={!!open} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        <Pressable style={styles.lightbox} onPress={() => setOpen(null)}>
          {open ? <Image source={{ uri: open }} style={styles.full} contentFit="contain" /> : null}
        </Pressable>
      </Modal>
    </>
  );
}

function MessageBubble({
  message,
  mine,
  onOpenImage,
}: {
  message: ChatMessage;
  mine: boolean;
  onOpenImage: (uri: string) => void;
}) {
  if (message.type === 'system') {
    return (
      <View style={styles.system}>
        <Text variant="caption" style={styles.systemText}>{message.text}</Text>
      </View>
    );
  }

  if (message.type === 'order') {
    return (
      <View style={styles.order}>
        <Text variant="label">New reading request</Text>
        <Text variant="bodyMedium" style={styles.orderQ}>{message.text}</Text>
        {message.imageUrls?.length ? (
          <ImageGrid uris={message.imageUrls} onOpen={onOpenImage} />
        ) : null}
        <Text variant="caption">{formatDate(message.createdAt)}</Text>
      </View>
    );
  }

  if (message.type === 'reading') {
    return (
      <View style={styles.reading}>
        <Text variant="label">Reading delivered</Text>
        <Text variant="body">{message.text}</Text>
        <Text variant="caption">{formatDate(message.createdAt)}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.bubbleWrap, mine ? styles.right : styles.left]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        {message.imageUrls?.length ? (
          <ImageGrid uris={message.imageUrls} onOpen={onOpenImage} />
        ) : null}
        {message.text ? <Text style={mine ? styles.mineText : undefined}>{message.text}</Text> : null}
        <Text variant="caption" style={mine ? styles.mineMeta : undefined}>
          {formatDate(message.createdAt)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    flexGrow: 1,
  },
  system: {
    alignSelf: 'center',
    maxWidth: '86%',
    paddingVertical: 8,
  },
  systemText: {
    textAlign: 'center',
    fontFamily: fonts.serifItalic,
    color: colors.cream,
  },
  order: {
    alignSelf: 'stretch',
    gap: 8,
    padding: 16,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.card,
  },
  orderQ: {
    color: colors.cream,
  },
  reading: {
    alignSelf: 'stretch',
    gap: 8,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  bubbleWrap: {
    maxWidth: '84%',
  },
  left: {
    alignSelf: 'flex-start',
  },
  right: {
    alignSelf: 'flex-end',
  },
  bubble: {
    padding: 12,
    borderRadius: radii.md,
    gap: 6,
  },
  mine: {
    backgroundColor: colors.gold,
  },
  theirs: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  mineText: {
    color: colors.bg,
    fontFamily: fonts.sans,
  },
  mineMeta: {
    color: 'rgba(10,10,10,0.62)',
  },
  lightbox: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  full: {
    width: '100%',
    height: '80%',
  },
});
