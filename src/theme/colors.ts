export const colors = {
  bg: '#0A0A0A',
  bgElevated: '#111111',
  card: '#161616',
  cardHover: '#1C1C1C',
  gold: '#D4AF37',
  goldSoft: 'rgba(212, 175, 55, 0.16)',
  goldBorder: 'rgba(212, 175, 55, 0.38)',
  goldMuted: '#B8962E',
  cream: '#F8F5F0',
  text: '#F5F5F5',
  textSecondary: '#A0A0A0',
  textMuted: '#6E6E6E',
  line: 'rgba(212, 175, 55, 0.18)',
  overlay: 'rgba(10, 10, 10, 0.72)',
  danger: '#C4A574',
  success: '#C9B896',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorToken = keyof typeof colors;
