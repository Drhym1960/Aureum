import * as Haptics from 'expo-haptics';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type ViewStyle,
} from 'react-native';

import { colors, fonts, radii } from '@/theme';
import { Text } from './Text';

type Variant = 'gold' | 'outline' | 'ghost' | 'cream';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({
  title,
  onPress,
  variant = 'gold',
  loading,
  disabled,
  style,
}: Props) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        if (isDisabled) return;
        void Haptics.selectionAsync();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'gold' || variant === 'cream' ? colors.bg : colors.gold} />
      ) : (
        <Text
          style={[
            styles.label,
            variant === 'gold' || variant === 'cream' ? styles.labelDark : styles.labelGold,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  gold: {
    backgroundColor: colors.gold,
  },
  cream: {
    backgroundColor: colors.cream,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.goldBorder,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: fonts.sansSemi,
    fontSize: 15,
    letterSpacing: 0.4,
  },
  labelDark: {
    color: colors.bg,
  },
  labelGold: {
    color: colors.gold,
  },
});
