import { Text as RNText, type TextProps as RNTextProps, StyleSheet } from 'react-native';

import { colors, fonts, type } from '@/theme';

type Variant = keyof typeof type | 'gold' | 'muted';

type Props = RNTextProps & {
  variant?: Variant;
  color?: string;
};

export function Text({ variant = 'body', color, style, ...rest }: Props) {
  const preset =
    variant === 'gold'
      ? [styles.body, { color: colors.gold }]
      : variant === 'muted'
        ? [styles.body, { color: colors.textSecondary }]
        : styles[variant] ?? styles.body;
  return <RNText style={[preset, color ? { color } : null, style]} {...rest} />;
}

const styles = StyleSheet.create({
  hero: { ...type.hero, color: colors.text },
  title: { ...type.title, color: colors.text },
  subtitle: { ...type.subtitle, color: colors.cream },
  section: { ...type.section, color: colors.text },
  body: { ...type.body, color: colors.text },
  bodyMedium: { ...type.bodyMedium, color: colors.text },
  caption: { ...type.caption, color: colors.textSecondary },
  label: { ...type.label, color: colors.gold },
  price: { ...type.price, color: colors.gold },
  gold: { ...type.body, color: colors.gold, fontFamily: fonts.sansMedium },
  muted: { ...type.body, color: colors.textSecondary },
});
