import type { CheckoutDraft } from '@/types';

export const PLAY_PACKAGE_NAME = 'app.aureum.readings';

export const PLAY_SKUS = {
  credit: 'aureum_credit',
  readings: {
    psychic: 'aureum_reading_psychic',
    clairvoyant: 'aureum_reading_clairvoyant',
    tarot: 'aureum_reading_tarot',
    telepathy: 'aureum_reading_telepathy',
  },
  minutes: {
    'min-2': 'aureum_minutes_2',
    'min-5': 'aureum_minutes_5',
    'min-10': 'aureum_minutes_10',
    'min-15': 'aureum_minutes_15',
    'min-20': 'aureum_minutes_20',
    'min-25': 'aureum_minutes_25',
  },
} as const;

export const ALL_PLAY_SKUS = [
  PLAY_SKUS.credit,
  ...Object.values(PLAY_SKUS.readings),
  ...Object.values(PLAY_SKUS.minutes),
];

export function skuFromDraft(draft: CheckoutDraft) {
  if (draft.kind === 'credit') return PLAY_SKUS.credit;
  if (draft.kind === 'minutes' && draft.packageId) {
    return PLAY_SKUS.minutes[draft.packageId as keyof typeof PLAY_SKUS.minutes];
  }
  if (draft.serviceId) {
    return PLAY_SKUS.readings[draft.serviceId as keyof typeof PLAY_SKUS.readings];
  }
  throw new Error('Unknown Google Play product.');
}

export function productFromSku(sku: string) {
  if (sku === PLAY_SKUS.credit) return { kind: 'credit' as const };
  const reading = (Object.entries(PLAY_SKUS.readings) as [string, string][]).find(([, id]) => id === sku);
  if (reading) return { kind: 'reading' as const, serviceId: reading[0] };
  const minutes = (Object.entries(PLAY_SKUS.minutes) as [string, string][]).find(([, id]) => id === sku);
  if (minutes) return { kind: 'minutes' as const, packageId: minutes[0] };
  throw new Error(`Unknown SKU ${sku}`);
}
