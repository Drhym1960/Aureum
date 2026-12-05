import { useEffect, useState } from 'react';

import { api } from '@/services/backend';
import type { LiveSession } from '@/types';

export function useLiveTimer(session: LiveSession | null) {
  const [consumed, setConsumed] = useState(session?.secondsConsumed ?? 0);

  useEffect(() => {
    setConsumed(session?.secondsConsumed ?? 0);
    if (!session || session.status !== 'active' || !session.startedAt) return undefined;
    const startedAt = session.startedAt;
    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setConsumed(elapsed);
      if (elapsed > 0 && elapsed % 5 === 0) {
        void api.tickLiveSession(session.id, elapsed);
      }
      if (elapsed >= session.secondsAtStart) {
        void api.endLiveSession(session.id);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session?.id, session?.status, session?.startedAt, session?.secondsAtStart]);

  const remaining = Math.max(0, (session?.secondsAtStart ?? 0) - consumed);
  return { consumed, remaining };
}
