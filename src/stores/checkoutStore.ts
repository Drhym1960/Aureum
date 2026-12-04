import { create } from 'zustand';

import type { CheckoutDraft } from '@/types';

type CheckoutState = {
  draft: CheckoutDraft | null;
  setDraft: (draft: CheckoutDraft) => void;
  clear: () => void;
};

export const useCheckoutStore = create<CheckoutState>((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
  clear: () => set({ draft: null }),
}));
