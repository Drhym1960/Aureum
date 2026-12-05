import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { colors, fonts, radii } from '@/theme';
import { Text } from './ui/Text';

export function Composer({
  onSend,
  placeholder = 'Write a message',
  disabled,
}: {
  onSend: (text: string) => Promise<void> | void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  async function send() {
    const value = text.trim();
    if (!value || sending || disabled) return;
    setSending(true);
    try {
      await onSend(value);
      setText('');
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={styles.row}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.input}
        editable={!disabled}
        onSubmitEditing={() => void send()}
      />
      <Pressable onPress={() => void send()} style={[styles.send, disabled && { opacity: 0.4 }]}>
        <Text style={styles.sendLabel}>{sending ? '…' : 'Send'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.bg,
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.goldBorder,
    backgroundColor: colors.card,
    color: colors.text,
    fontFamily: fonts.sans,
    paddingHorizontal: 14,
  },
  send: {
    minWidth: 72,
    borderRadius: radii.md,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  sendLabel: {
    color: colors.bg,
    fontFamily: fonts.sansSemi,
  },
});
