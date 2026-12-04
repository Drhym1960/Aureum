import { StyleSheet, View } from 'react-native';

import { colors, fonts, radii } from '@/theme';
import { Text } from './ui/Text';

export function Logo({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  const box = size === 'lg' ? 72 : 44;
  const letter = size === 'lg' ? 34 : 22;
  return (
    <View style={styles.wrap}>
      <View style={[styles.mark, { width: box, height: box, borderRadius: radii.md }]}>
        <Text style={[styles.letter, { fontSize: letter }]}>A</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  mark: {
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  letter: {
    fontFamily: fonts.serifSemi,
    color: colors.gold,
    marginTop: 2,
  },
});
