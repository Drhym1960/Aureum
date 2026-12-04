import { StyleSheet, View } from 'react-native';

import { colors, fonts, radii } from '@/theme';
import { Text } from './Text';

export function Badge({
  label,
  tone = 'gold',
}: {
  label: string;
  tone?: 'gold' | 'cream' | 'muted';
}) {
  return (
    <View style={[styles.base, styles[tone]]}>
      <Text style={[styles.text, tone === 'muted' ? { color: colors.textSecondary } : null]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  gold: {
    backgroundColor: colors.goldSoft,
    borderColor: colors.goldBorder,
  },
  cream: {
    backgroundColor: 'rgba(248,245,240,0.08)',
    borderColor: 'rgba(248,245,240,0.28)',
  },
  muted: {
    backgroundColor: colors.bgElevated,
    borderColor: colors.line,
  },
  text: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.gold,
  },
});
