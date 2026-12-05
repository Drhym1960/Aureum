import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

export function GoldSwitch({
  value,
  onValueChange,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={[styles.track, value ? styles.on : styles.off]}
    >
      <View style={[styles.thumb, value ? styles.thumbOn : styles.thumbOff]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 52,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  on: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  off: {
    backgroundColor: colors.bgElevated,
    borderColor: colors.goldBorder,
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  thumbOn: {
    alignSelf: 'flex-end',
    backgroundColor: colors.bg,
  },
  thumbOff: {
    alignSelf: 'flex-start',
    backgroundColor: colors.cream,
  },
});
