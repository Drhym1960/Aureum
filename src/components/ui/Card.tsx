import { Pressable, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';

import { colors, radii } from '@/theme';

type Props = ViewProps & {
  onPress?: () => void;
  padded?: boolean;
  glow?: boolean;
};

export function Card({ onPress, padded = true, glow, style, children, ...rest }: Props) {
  const body = (
    <View
      style={[styles.card, padded && styles.padded, glow && styles.glow, style as ViewStyle]}
      {...rest}
    >
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.88 }}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  padded: {
    padding: 18,
  },
  glow: {
    shadowColor: colors.gold,
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
});
