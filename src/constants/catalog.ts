import type { MinutePackage, ReadingService } from '@/types';

export const APP_NAME = 'Aureum';
export const APP_TAGLINE = 'Private Psychic Readings';
export const ADVISOR_NAME = 'Aureum';
export const SLA_HOURS = 3;
export const READING_PRICE_CENTS = 999;
export const CREDIT_PRICE_CENTS = 999;

export const DEMO_ADVISOR_EMAIL = 'advisor@aureum.app';
export const DEMO_ADVISOR_PASSWORD = 'Owner123!';
export const DEMO_ADVISOR_UID = 'advisor-owner';

export const SERVICES: ReadingService[] = [
  {
    id: 'psychic',
    slug: 'psychic-reading',
    name: 'Psychic Reading',
    tagline: 'Clarity across love, path, and timing',
    description:
      'A private, written psychic reading attuned to your question. Your advisor sits with what you share — words, photos, and the feeling beneath them — and returns a considered reading within three hours.',
    details: [
      'One focused question or a cluster of related questions',
      'Optional photos of yourself, objects, places, or people',
      'Written delivery in your private thread',
      'Completed within 3 hours',
    ],
    priceCents: READING_PRICE_CENTS,
    slaHours: SLA_HOURS,
  },
  {
    id: 'clairvoyant',
    slug: 'clairvoyant-reading',
    name: 'Clairvoyant Reading',
    tagline: 'Images, symbols, and unseen detail',
    description:
      'A clairvoyant sitting that works with visual impression — the rooms, faces, and symbols that gather around your question. Attach photos if you wish; they become part of the seeing.',
    details: [
      'Vision-led insight into the situation you describe',
      'Photos welcome: people, spaces, objects, or maps',
      'Delivered as a written reading in your thread',
      'Completed within 3 hours',
    ],
    priceCents: READING_PRICE_CENTS,
    slaHours: SLA_HOURS,
  },
  {
    id: 'tarot',
    slug: 'tarot-reading',
    name: 'Tarot Reading',
    tagline: 'A spread drawn for this moment',
    description:
      'A tarot reading pulled specifically for your question. The spread is read in full, with the cards held against your words and any pictures you choose to include.',
    details: [
      'A dedicated spread for your question',
      'Card-by-card interpretation plus synthesis',
      'Optional photographs attached to the order',
      'Completed within 3 hours',
    ],
    priceCents: READING_PRICE_CENTS,
    slaHours: SLA_HOURS,
  },
  {
    id: 'telepathy',
    slug: 'telepathy-mind-reading',
    name: 'Telepathy / Mind Reading',
    tagline: 'What is felt but not yet spoken',
    description:
      'A telepathic sitting focused on the inner weather of a person or situation — motives, unspoken feeling, and the current running under events. Photos help the connection; they are never shared.',
    details: [
      'Name and context of the person or situation',
      'Photos strongly recommended',
      'Written impressions delivered privately',
      'Completed within 3 hours',
    ],
    priceCents: READING_PRICE_CENTS,
    slaHours: SLA_HOURS,
  },
];

export const MINUTE_PACKAGES: MinutePackage[] = [
  {
    id: 'min-2',
    name: '2 Minutes',
    minutes: 2,
    bonusMinutes: 0,
    priceCents: 499,
  },
  {
    id: 'min-5',
    name: '5 Minutes',
    minutes: 5,
    bonusMinutes: 3,
    priceCents: 999,
    badge: 'special',
  },
  {
    id: 'min-10',
    name: '10 Minutes',
    minutes: 10,
    bonusMinutes: 3,
    priceCents: 1799,
  },
  {
    id: 'min-15',
    name: '15 Minutes',
    minutes: 15,
    bonusMinutes: 3,
    priceCents: 2499,
  },
  {
    id: 'min-20',
    name: '20 Minutes',
    minutes: 20,
    bonusMinutes: 3,
    priceCents: 2999,
    badge: 'popular',
  },
  {
    id: 'min-25',
    name: '25 Minutes',
    minutes: 25,
    bonusMinutes: 3,
    priceCents: 3499,
    badge: 'best_value',
  },
];

export function getService(id: string) {
  return SERVICES.find((s) => s.id === id);
}

export function getPackage(id: string) {
  return MINUTE_PACKAGES.find((p) => p.id === id);
}

export function totalMinutes(pkg: MinutePackage) {
  return pkg.minutes + pkg.bonusMinutes;
}
