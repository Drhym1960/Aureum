import { create } from 'zustand';

import type { UserProfile } from '@/types';

type AuthState = {
  user: UserProfile | null;
  initializing: boolean;
  setUser: (user: UserProfile | null) => void;
  setInitializing: (value: boolean) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initializing: true,
  setUser: (user) => set({ user }),
  setInitializing: (initializing) => set({ initializing }),
}));
