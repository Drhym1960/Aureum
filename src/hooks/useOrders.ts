import { useEffect, useState } from 'react';

import { api } from '@/services/backend';
import type { Order } from '@/types';

export function useOrders(clientId?: string) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const unsub = api.listenOrders({
      clientId,
      cb: (rows) => {
        setOrders(rows);
        setLoading(false);
        setError(null);
      },
    });
    return unsub;
  }, [clientId]);

  return { orders, loading, error };
}

export function useOrder(id?: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setOrder(null);
      setLoading(false);
      return;
    }
    let alive = true;
    api
      .getOrder(id)
      .then((row) => {
        if (alive) {
          setOrder(row);
          setLoading(false);
        }
      })
      .catch(() => alive && setLoading(false));
    const unsub = api.listenOrders({
      cb: (rows) => {
        const found = rows.find((o) => o.id === id) ?? null;
        if (found) setOrder(found);
      },
    });
    return () => {
      alive = false;
      unsub();
    };
  }, [id]);

  return { order, loading };
}
