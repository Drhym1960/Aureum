import { useEffect } from 'react';
import type { ReactNode } from 'react';

import { registerPushToken } from '@/lib/notifications';
import { api } from '@/services/backend';
import { bootstrapAuth } from '@/services/auth';
import { useAuthStore } from '@/stores/authStore';

export function AuthBootstrap({ children }: { children: ReactNode }) {
  const uid = useAuthStore((s) => s.user?.uid);
  const setUser = useAuthStore((s) => s.setUser);

  useEffect(() => {
    let stop: (() => void) | undefined;
    void bootstrapAuth().then((unsub) => {
      stop = unsub;
    });
    return () => stop?.();
  }, []);

  useEffect(() => {
    if (!uid) return;
    const unsub = api.listenProfile(uid, setUser);
    void registerPushToken(uid);
    return unsub;
  }, [uid, setUser]);

  return children;
}
