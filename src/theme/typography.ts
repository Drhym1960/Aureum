export const fonts = {
  serif: 'PlayfairDisplay_400Regular',
  serifMedium: 'PlayfairDisplay_500Medium',
  serifSemi: 'PlayfairDisplay_600SemiBold',
  serifBold: 'PlayfairDisplay_700Bold',
  serifItalic: 'PlayfairDisplay_400Regular_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemi: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
} as const;

export const type = {
  hero: {
    fontFamily: fonts.serifBold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: 0.4,
  },
  title: {
    fontFamily: fonts.serifSemi,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 16,
    lineHeight: 24,
  },
  section: {
    fontFamily: fonts.serifMedium,
    fontSize: 20,
    lineHeight: 26,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
  },
  bodyMedium: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
  },
  price: {
    fontFamily: fonts.serifSemi,
    fontSize: 24,
    lineHeight: 30,
  },
};
