import { useEffect, useState } from 'react';

import { api } from '@/services/backend';
import type { ChatMessage, LiveSession, Thread, UserProfile } from '@/types';

export function useThread(clientId?: string) {
  const [thread, setThread] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clientId) {
      setThread(null);
      setMessages([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const a = api.listenThread(clientId, setThread);
    const b = api.listenMessages(clientId, (rows) => {
      setMessages(rows);
      setLoading(false);
    });
    return () => {
      a();
      b();
    };
  }, [clientId]);

  return { thread, messages, loading };
}

export function useThreads() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => api.listenThreads((rows) => {
    setThreads(rows);
    setLoading(false);
  }), []);
  return { threads, loading };
}

export function useClients() {
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => api.listenClients((rows) => {
    setClients(rows);
    setLoading(false);
  }), []);
  return { clients, loading };
}

export function useLiveSession(clientId?: string) {
  const [session, setSession] = useState<LiveSession | null>(null);
  useEffect(() => {
    if (!clientId) {
      setSession(null);
      return;
    }
    return api.listenLiveSession(clientId, setSession);
  }, [clientId]);
  return session;
}

export function useProfile(uid?: string) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  useEffect(() => {
    if (!uid) {
      setProfile(null);
      return;
    }
    return api.listenProfile(uid, setProfile);
  }, [uid]);
  return profile;
}
