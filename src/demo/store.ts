import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEMO_ADVISOR_EMAIL,
  DEMO_ADVISOR_UID,
  getPackage,
  getService,
  SLA_HOURS,
  totalMinutes,
} from '@/constants/catalog';
import type { DataApi } from '@/services/api';
import type {
  ChatMessage,
  CheckoutDraft,
  LiveSession,
  Order,
  OrderStatus,
  Thread,
  UserProfile,
} from '@/types';

const STORAGE_KEY = 'aureum.demo.v1';

type DemoState = {
  users: Record<string, UserProfile>;
  passwords: Record<string, string>;
  orders: Record<string, Order>;
  threads: Record<string, Thread>;
  messages: Record<string, ChatMessage[]>;
  sessions: Record<string, LiveSession>;
};

const listeners = new Set<() => void>();

function seed(): DemoState {
  const advisor: UserProfile = {
    uid: DEMO_ADVISOR_UID,
    email: DEMO_ADVISOR_EMAIL,
    displayName: 'Aureum Advisor',
    role: 'advisor',
    questionCredits: 0,
    liveSeconds: 0,
    createdAt: Date.now() - 86400000 * 40,
    notificationsEnabled: true,
  };
  return {
    users: { [advisor.uid]: advisor },
    passwords: { [DEMO_ADVISOR_EMAIL.toLowerCase()]: 'Owner123!' },
    orders: {},
    threads: {},
    messages: {},
    sessions: {},
  };
}

let state: DemoState = seed();
let hydrated = false;
let hydratePromise: Promise<void> | null = null;

function notify() {
  listeners.forEach((l) => l());
  void persist();
}

async function persist() {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function hydrateDemo() {
  if (hydrated) return Promise.resolve();
  if (hydratePromise) return hydratePromise;
  hydratePromise = (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        state = { ...seed(), ...parsed, users: { ...seed().users, ...parsed.users } };
      }
    } catch {
      state = seed();
    } finally {
      hydrated = true;
      notify();
    }
  })();
  return hydratePromise;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

async function toDataUrl(uri: string) {
  if (!uri || uri.startsWith('data:')) return uri;
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result ?? uri));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return uri;
  }
}

function ensureThread(client: Pick<UserProfile, 'uid' | 'displayName' | 'email'>): Thread {
  const existing = state.threads[client.uid];
  if (existing) return existing;
  const thread: Thread = {
    clientId: client.uid,
    clientName: client.displayName,
    clientEmail: client.email,
    lastMessageAt: Date.now(),
    unreadByAdvisor: 0,
    unreadByClient: 0,
    liveSessionActive: false,
  };
  state.threads[client.uid] = thread;
  state.messages[client.uid] = state.messages[client.uid] ?? [];
  return thread;
}

function pushMessage(msg: ChatMessage, incrementUnreadFor: 'advisor' | 'client' | 'none') {
  const list = state.messages[msg.clientId] ?? [];
  list.push(msg);
  state.messages[msg.clientId] = list;
  const thread = state.threads[msg.clientId];
  if (thread) {
    thread.lastMessage = msg.text ?? (msg.imageUrls?.length ? 'Photo attached' : 'New message');
    thread.lastMessageAt = msg.createdAt;
    if (incrementUnreadFor === 'advisor') thread.unreadByAdvisor += 1;
    if (incrementUnreadFor === 'client') thread.unreadByClient += 1;
  }
}

export const demoAuth = {
  async signUp(email: string, password: string, displayName: string) {
    await hydrateDemo();
    const key = email.trim().toLowerCase();
    if (Object.values(state.users).some((u) => u.email.toLowerCase() === key)) {
      throw new Error('An account with this email already exists.');
    }
    if (key === DEMO_ADVISOR_EMAIL) {
      throw new Error('This address is reserved for the advisor.');
    }
    const profile: UserProfile = {
      uid: uid('user'),
      email: key,
      displayName: displayName.trim() || key.split('@')[0],
      role: 'client',
      questionCredits: 0,
      liveSeconds: 0,
      createdAt: Date.now(),
      notificationsEnabled: true,
    };
    state.users[profile.uid] = profile;
    state.passwords[key] = password;
    ensureThread(profile);
    notify();
    return profile;
  },

  async signIn(email: string, password: string) {
    await hydrateDemo();
    const key = email.trim().toLowerCase();
    const user = Object.values(state.users).find((u) => u.email.toLowerCase() === key);
    if (!user || state.passwords[key] !== password) {
      throw new Error('Invalid email or password.');
    }
    return user;
  },

  async googleSignIn(displayName?: string, email?: string) {
    await hydrateDemo();
    const key = (email ?? `guest${Date.now()}@aureum.demo`).toLowerCase();
    const existing = Object.values(state.users).find((u) => u.email.toLowerCase() === key);
    if (existing) return existing;
    return demoAuth.signUp(key, uid('pw'), displayName ?? 'Google Guest');
  },

  async sendPasswordReset(email: string) {
    await hydrateDemo();
    const key = email.trim().toLowerCase();
    if (!Object.values(state.users).some((u) => u.email.toLowerCase() === key)) {
      throw new Error('No account found for that email.');
    }
  },
};

export const demoApi: DataApi = {
  listenProfile(userId, cb) {
    const emit = () => cb(state.users[userId] ?? null);
    emit();
    return subscribe(emit);
  },

  async updateProfile(userId, patch) {
    const user = state.users[userId];
    if (!user) return;
    state.users[userId] = { ...user, ...patch, uid: user.uid, role: user.role };
    notify();
  },

  listenOrders({ clientId, cb }) {
    const emit = () => {
      const all = Object.values(state.orders).sort((a, b) => b.createdAt - a.createdAt);
      cb(clientId ? all.filter((o) => o.clientId === clientId) : all);
    };
    emit();
    return subscribe(emit);
  },

  async getOrder(id) {
    return state.orders[id] ?? null;
  },

  async placeReadingOrder({ client, serviceId, question, imageUrls, usedCredit, paymentId }) {
    const service = getService(serviceId);
    if (!service) throw new Error('Unknown service.');
    const user = state.users[client.uid];
    if (!user) throw new Error('Account not found.');
    if (usedCredit) {
      if (user.questionCredits < 1) throw new Error('You do not have a question credit.');
      user.questionCredits -= 1;
    }
    ensureThread(user);
    const now = Date.now();
    const order: Order = {
      id: uid('ord'),
      clientId: user.uid,
      clientName: user.displayName,
      clientEmail: user.email,
      serviceId: service.id,
      serviceName: service.name,
      question: question.trim(),
      imageUrls,
      status: 'pending',
      amountCents: usedCredit ? 0 : service.priceCents,
      createdAt: now,
      dueAt: now + SLA_HOURS * 60 * 60 * 1000,
      paymentId,
      usedCredit,
    };
    state.orders[order.id] = order;
    pushMessage(
      {
        id: uid('msg'),
        clientId: user.uid,
        senderId: user.uid,
        senderRole: 'client',
        type: 'order',
        text: question.trim(),
        imageUrls,
        orderId: order.id,
        createdAt: now,
      },
      'advisor',
    );
    notify();
    return order;
  },

  async updateOrderStatus(orderId, status: OrderStatus, deliveryText) {
    const order = state.orders[orderId];
    if (!order) throw new Error('Order not found.');
    order.status = status;
    if (status === 'completed') {
      order.completedAt = Date.now();
      order.deliveryText = deliveryText?.trim();
      pushMessage(
        {
          id: uid('msg'),
          clientId: order.clientId,
          senderId: DEMO_ADVISOR_UID,
          senderRole: 'advisor',
          type: 'reading',
          text: deliveryText?.trim() || `Your ${order.serviceName} is complete.`,
          orderId: order.id,
          createdAt: Date.now(),
        },
        'client',
      );
      pushMessage(
        {
          id: uid('msg'),
          clientId: order.clientId,
          senderId: 'system',
          senderRole: 'system',
          type: 'system',
          text: `${order.serviceName} marked completed.`,
          orderId: order.id,
          createdAt: Date.now() + 1,
        },
        'none',
      );
    }
    notify();
  },

  listenThread(clientId, cb) {
    const emit = () => cb(state.threads[clientId] ?? null);
    emit();
    return subscribe(emit);
  },

  listenThreads(cb) {
    const emit = () =>
      cb(Object.values(state.threads).sort((a, b) => b.lastMessageAt - a.lastMessageAt));
    emit();
    return subscribe(emit);
  },

  listenMessages(clientId, cb) {
    const emit = () =>
      cb([...(state.messages[clientId] ?? [])].sort((a, b) => a.createdAt - b.createdAt));
    emit();
    return subscribe(emit);
  },

  async sendMessage({ clientId, senderId, senderRole, text, imageUrls, type }) {
    const client = state.users[clientId];
    if (client) ensureThread(client);
    pushMessage(
      {
        id: uid('msg'),
        clientId,
        senderId,
        senderRole,
        type: type ?? (imageUrls?.length ? 'image' : 'text'),
        text,
        imageUrls,
        createdAt: Date.now(),
      },
      senderRole === 'advisor' ? 'client' : 'advisor',
    );
    notify();
  },

  async markThreadRead(clientId, role) {
    const thread = state.threads[clientId];
    if (!thread) return;
    if (role === 'advisor') thread.unreadByAdvisor = 0;
    else thread.unreadByClient = 0;
    notify();
  },

  listenClients(cb) {
    const emit = () =>
      cb(
        Object.values(state.users)
          .filter((u) => u.role === 'client')
          .sort((a, b) => b.createdAt - a.createdAt),
      );
    emit();
    return subscribe(emit);
  },

  listenLiveSession(clientId, cb) {
    const emit = () => {
      const session =
        Object.values(state.sessions)
          .filter((s) => s.clientId === clientId && s.status !== 'ended')
          .sort((a, b) => b.requestedAt - a.requestedAt)[0] ?? null;
      cb(session);
    };
    emit();
    return subscribe(emit);
  },

  async requestLiveSession(client) {
    const user = state.users[client.uid];
    if (!user) throw new Error('Account not found.');
    if (user.liveSeconds < 5) throw new Error('You need live minutes to start a session.');
    const open = Object.values(state.sessions).find(
      (s) => s.clientId === client.uid && s.status !== 'ended',
    );
    if (open) return open;
    ensureThread(user);
    const session: LiveSession = {
      id: uid('live'),
      clientId: user.uid,
      status: 'waiting',
      secondsAtStart: user.liveSeconds,
      secondsConsumed: 0,
      requestedAt: Date.now(),
    };
    state.sessions[session.id] = session;
    const thread = state.threads[user.uid];
    if (thread) thread.liveSessionId = session.id;
    pushMessage(
      {
        id: uid('msg'),
        clientId: user.uid,
        senderId: user.uid,
        senderRole: 'system',
        type: 'system',
        text: 'Live chat requested. Minutes begin when the advisor joins.',
        createdAt: Date.now(),
      },
      'advisor',
    );
    notify();
    return session;
  },

  async joinLiveSession(sessionId) {
    const session = state.sessions[sessionId];
    if (!session) throw new Error('Session not found.');
    if (session.status === 'ended') throw new Error('Session already ended.');
    const user = state.users[session.clientId];
    session.status = 'active';
    session.startedAt = Date.now();
    session.secondsAtStart = user?.liveSeconds ?? session.secondsAtStart;
    const thread = state.threads[session.clientId];
    if (thread) {
      thread.liveSessionActive = true;
      thread.liveSessionId = session.id;
    }
    pushMessage(
      {
        id: uid('msg'),
        clientId: session.clientId,
        senderId: DEMO_ADVISOR_UID,
        senderRole: 'system',
        type: 'system',
        text: 'Live chat is now in session. Minutes are counting.',
        createdAt: Date.now(),
      },
      'client',
    );
    notify();
  },

  async tickLiveSession(sessionId, consumedSeconds) {
    const session = state.sessions[sessionId];
    if (!session || session.status !== 'active') return;
    const user = state.users[session.clientId];
    const consumed = Math.max(session.secondsConsumed, consumedSeconds);
    session.secondsConsumed = consumed;
    if (user) {
      user.liveSeconds = Math.max(0, session.secondsAtStart - consumed);
      if (user.liveSeconds <= 0) {
        await demoApi.endLiveSession(sessionId);
        return;
      }
    }
    notify();
  },

  async endLiveSession(sessionId) {
    const session = state.sessions[sessionId];
    if (!session || session.status === 'ended') return;
    session.status = 'ended';
    session.endedAt = Date.now();
    const user = state.users[session.clientId];
    if (user) {
      user.liveSeconds = Math.max(0, session.secondsAtStart - session.secondsConsumed);
    }
    const thread = state.threads[session.clientId];
    if (thread) {
      thread.liveSessionActive = false;
      thread.liveSessionId = undefined;
    }
    pushMessage(
      {
        id: uid('msg'),
        clientId: session.clientId,
        senderId: 'system',
        senderRole: 'system',
        type: 'system',
        text: 'Live session ended. Unused minutes remain on the account.',
        createdAt: Date.now(),
      },
      'none',
    );
    notify();
  },

  async addQuestionCredits(userId, count) {
    const user = state.users[userId];
    if (!user) throw new Error('Account not found.');
    user.questionCredits += count;
    notify();
  },

  async addLiveSeconds(userId, seconds) {
    const user = state.users[userId];
    if (!user) throw new Error('Account not found.');
    user.liveSeconds += seconds;
    notify();
  },

  async uploadImages(_uid, localUris) {
    const persisted: string[] = [];
    for (const uri of localUris) {
      persisted.push(await toDataUrl(uri));
    }
    return persisted;
  },

  async completeCheckout(draft: CheckoutDraft, client: UserProfile, paymentId?: string) {
    if (draft.kind === 'credit') {
      await demoApi.addQuestionCredits(client.uid, 1);
      return { credits: 1 };
    }
    if (draft.kind === 'minutes') {
      const pkg = getPackage(draft.packageId ?? '');
      if (!pkg) throw new Error('Unknown package.');
      const seconds = totalMinutes(pkg) * 60;
      await demoApi.addLiveSeconds(client.uid, seconds);
      return { liveSeconds: seconds };
    }
    if (!draft.serviceId || !draft.question?.trim()) {
      throw new Error('Please add your question before paying.');
    }
    const imageUrls = await demoApi.uploadImages(
      client.uid,
      draft.localImageUris ?? [],
      'orders',
    );
    const usedCredit = (state.users[client.uid]?.questionCredits ?? 0) > 0 && !paymentId;
    const order = await demoApi.placeReadingOrder({
      client: state.users[client.uid] ?? client,
      serviceId: draft.serviceId,
      question: draft.question,
      imageUrls,
      usedCredit,
      paymentId,
    });
    return { order };
  },
};

export function getDemoUser(uid: string) {
  return state.users[uid] ?? null;
}
