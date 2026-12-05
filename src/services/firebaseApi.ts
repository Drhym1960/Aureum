import { httpsCallable } from 'firebase/functions';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

import { getService, getPackage, SLA_HOURS, totalMinutes } from '@/constants/catalog';
import { skuFromDraft } from '@/constants/play';
import { env } from '@/lib/config';
import { getFirebase } from '@/lib/firebase';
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

function ts(value: Timestamp | number | undefined) {
  if (!value) return Date.now();
  if (typeof value === 'number') return value;
  return value.toMillis();
}

function asOrder(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    clientId: String(data.clientId ?? ''),
    clientName: String(data.clientName ?? ''),
    clientEmail: String(data.clientEmail ?? ''),
    serviceId: String(data.serviceId ?? ''),
    serviceName: String(data.serviceName ?? ''),
    question: String(data.question ?? ''),
    imageUrls: Array.isArray(data.imageUrls) ? (data.imageUrls as string[]) : [],
    status: (data.status as OrderStatus) ?? 'pending',
    amountCents: Number(data.amountCents ?? 0),
    createdAt: ts(data.createdAt as Timestamp),
    dueAt: ts(data.dueAt as Timestamp),
    completedAt: data.completedAt ? ts(data.completedAt as Timestamp) : undefined,
    deliveryText: data.deliveryText ? String(data.deliveryText) : undefined,
    paymentId: data.paymentId ? String(data.paymentId) : undefined,
    usedCredit: Boolean(data.usedCredit),
  };
}

function asProfile(id: string, data: Record<string, unknown>): UserProfile {
  return {
    uid: id,
    email: String(data.email ?? ''),
    displayName: String(data.displayName ?? 'Guest'),
    photoURL: data.photoURL ? String(data.photoURL) : undefined,
    role: data.role === 'advisor' ? 'advisor' : 'client',
    questionCredits: Number(data.questionCredits ?? 0),
    liveSeconds: Number(data.liveSeconds ?? 0),
    createdAt: ts(data.createdAt as Timestamp),
    pushToken: data.pushToken ? String(data.pushToken) : undefined,
    notificationsEnabled: data.notificationsEnabled !== false,
  };
}

function asThread(id: string, data: Record<string, unknown>): Thread {
  return {
    clientId: id,
    clientName: String(data.clientName ?? ''),
    clientEmail: String(data.clientEmail ?? ''),
    lastMessage: data.lastMessage ? String(data.lastMessage) : undefined,
    lastMessageAt: ts(data.lastMessageAt as Timestamp),
    unreadByAdvisor: Number(data.unreadByAdvisor ?? 0),
    unreadByClient: Number(data.unreadByClient ?? 0),
    liveSessionActive: Boolean(data.liveSessionActive),
    liveSessionId: data.liveSessionId ? String(data.liveSessionId) : undefined,
  };
}

function asMessage(id: string, data: Record<string, unknown>): ChatMessage {
  return {
    id,
    clientId: String(data.clientId ?? ''),
    senderId: String(data.senderId ?? ''),
    senderRole: (data.senderRole as ChatMessage['senderRole']) ?? 'client',
    type: (data.type as ChatMessage['type']) ?? 'text',
    text: data.text ? String(data.text) : undefined,
    imageUrls: Array.isArray(data.imageUrls) ? (data.imageUrls as string[]) : undefined,
    orderId: data.orderId ? String(data.orderId) : undefined,
    createdAt: ts(data.createdAt as Timestamp),
  };
}

function asSession(id: string, data: Record<string, unknown>): LiveSession {
  return {
    id,
    clientId: String(data.clientId ?? ''),
    status: (data.status as LiveSession['status']) ?? 'waiting',
    startedAt: data.startedAt ? ts(data.startedAt as Timestamp) : undefined,
    endedAt: data.endedAt ? ts(data.endedAt as Timestamp) : undefined,
    secondsAtStart: Number(data.secondsAtStart ?? 0),
    secondsConsumed: Number(data.secondsConsumed ?? 0),
    requestedAt: ts(data.requestedAt as Timestamp),
  };
}

async function ensureThreadDoc(client: UserProfile) {
  const { db } = getFirebase();
  const refDoc = doc(db, 'threads', client.uid);
  const snap = await getDoc(refDoc);
  if (!snap.exists()) {
    await setDoc(refDoc, {
      clientId: client.uid,
      clientName: client.displayName,
      clientEmail: client.email,
      lastMessageAt: serverTimestamp(),
      unreadByAdvisor: 0,
      unreadByClient: 0,
      liveSessionActive: false,
    });
  }
}

export const firebaseApi: DataApi = {
  listenProfile(uid, cb) {
    const { db } = getFirebase();
    return onSnapshot(doc(db, 'users', uid), (snap) => {
      cb(snap.exists() ? asProfile(snap.id, snap.data() as Record<string, unknown>) : null);
    });
  },

  async updateProfile(uid, patch) {
    const { db } = getFirebase();
    await setDoc(doc(db, 'users', uid), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
  },

  listenOrders({ clientId, cb }) {
    const { db } = getFirebase();
    const base = collection(db, 'orders');
    const q = clientId
      ? query(base, where('clientId', '==', clientId), orderBy('createdAt', 'desc'))
      : query(base, orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => asOrder(d.id, d.data() as Record<string, unknown>)));
    });
  },

  async getOrder(id) {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, 'orders', id));
    return snap.exists() ? asOrder(snap.id, snap.data() as Record<string, unknown>) : null;
  },

  async placeReadingOrder({ client, serviceId, question, imageUrls, usedCredit, paymentId }) {
    const service = getService(serviceId);
    if (!service) throw new Error('Unknown service.');
    const { db, functions } = getFirebase();
    try {
      const call = httpsCallable(functions, 'placeReadingOrder');
      const result = await call({
        serviceId,
        question,
        imageUrls,
        usedCredit,
        paymentId,
      });
      const id = (result.data as { orderId?: string }).orderId;
      if (id) {
        const order = await firebaseApi.getOrder(id);
        if (order) return order;
      }
    } catch {
      // Direct write is allowed for credit orders / local emulator fallback.
    }
    await ensureThreadDoc(client);
    const now = Date.now();
    const payload = {
      clientId: client.uid,
      clientName: client.displayName,
      clientEmail: client.email,
      serviceId: service.id,
      serviceName: service.name,
      question: question.trim(),
      imageUrls,
      status: 'pending' as const,
      amountCents: usedCredit ? 0 : service.priceCents,
      createdAt: now,
      dueAt: now + SLA_HOURS * 60 * 60 * 1000,
      paymentId: paymentId ?? null,
      usedCredit,
    };
    const refDoc = await addDoc(collection(db, 'orders'), payload);
    await addDoc(collection(db, 'threads', client.uid, 'messages'), {
      clientId: client.uid,
      senderId: client.uid,
      senderRole: 'client',
      type: 'order',
      text: question.trim(),
      imageUrls,
      orderId: refDoc.id,
      createdAt: now,
    });
    await setDoc(
      doc(db, 'threads', client.uid),
      {
        lastMessage: question.trim(),
        lastMessageAt: now,
        unreadByAdvisor: 1,
        clientName: client.displayName,
        clientEmail: client.email,
      },
      { merge: true },
    );
    if (usedCredit) {
      await setDoc(
        doc(db, 'users', client.uid),
        { questionCredits: Math.max(0, client.questionCredits - 1) },
        { merge: true },
      );
    }
    return asOrder(refDoc.id, payload);
  },

  async updateOrderStatus(orderId, status, deliveryText) {
    const { db, functions } = getFirebase();
    try {
      const call = httpsCallable(functions, 'completeOrder');
      if (status === 'completed') {
        await call({ orderId, deliveryText });
        return;
      }
    } catch {
      // fall through to direct write
    }
    const orderRef = doc(db, 'orders', orderId);
    const snap = await getDoc(orderRef);
    if (!snap.exists()) throw new Error('Order not found.');
    const order = asOrder(snap.id, snap.data() as Record<string, unknown>);
    await updateDoc(orderRef, {
      status,
      deliveryText: deliveryText ?? null,
      completedAt: status === 'completed' ? Date.now() : null,
    });
    if (status === 'completed') {
      await addDoc(collection(db, 'threads', order.clientId, 'messages'), {
        clientId: order.clientId,
        senderId: 'advisor',
        senderRole: 'advisor',
        type: 'reading',
        text: deliveryText?.trim() || `Your ${order.serviceName} is complete.`,
        orderId,
        createdAt: Date.now(),
      });
      await setDoc(
        doc(db, 'threads', order.clientId),
        {
          lastMessage: 'Reading delivered',
          lastMessageAt: Date.now(),
          unreadByClient: 1,
        },
        { merge: true },
      );
    }
  },

  listenThread(clientId, cb) {
    const { db } = getFirebase();
    return onSnapshot(doc(db, 'threads', clientId), (snap) => {
      cb(snap.exists() ? asThread(snap.id, snap.data() as Record<string, unknown>) : null);
    });
  },

  listenThreads(cb) {
    const { db } = getFirebase();
    const q = query(collection(db, 'threads'), orderBy('lastMessageAt', 'desc'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => asThread(d.id, d.data() as Record<string, unknown>)));
    });
  },

  listenMessages(clientId, cb) {
    const { db } = getFirebase();
    const q = query(
      collection(db, 'threads', clientId, 'messages'),
      orderBy('createdAt', 'asc'),
    );
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => asMessage(d.id, d.data() as Record<string, unknown>)));
    });
  },

  async sendMessage({ clientId, senderId, senderRole, text, imageUrls, type }) {
    const { db } = getFirebase();
    const now = Date.now();
    await addDoc(collection(db, 'threads', clientId, 'messages'), {
      clientId,
      senderId,
      senderRole,
      type: type ?? (imageUrls?.length ? 'image' : 'text'),
      text: text ?? null,
      imageUrls: imageUrls ?? [],
      createdAt: now,
    });
    await setDoc(
      doc(db, 'threads', clientId),
      {
        lastMessage: text ?? 'Photo attached',
        lastMessageAt: now,
        ...(senderRole === 'client' ? { unreadByAdvisor: 1 } : { unreadByClient: 1 }),
      },
      { merge: true },
    );
  },

  async markThreadRead(clientId, role) {
    const { db } = getFirebase();
    await setDoc(
      doc(db, 'threads', clientId),
      role === 'advisor' ? { unreadByAdvisor: 0 } : { unreadByClient: 0 },
      { merge: true },
    );
  },

  listenClients(cb) {
    const { db } = getFirebase();
    const q = query(collection(db, 'users'), where('role', '==', 'client'));
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => asProfile(d.id, d.data() as Record<string, unknown>)));
    });
  },

  listenLiveSession(clientId, cb) {
    const { db } = getFirebase();
    const q = query(
      collection(db, 'liveSessions'),
      where('clientId', '==', clientId),
      where('status', 'in', ['waiting', 'active']),
    );
    return onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => asSession(d.id, d.data() as Record<string, unknown>));
      cb(rows.sort((a, b) => b.requestedAt - a.requestedAt)[0] ?? null);
    });
  },

  async requestLiveSession(client) {
    const { db } = getFirebase();
    if (client.liveSeconds < 5) throw new Error('You need live minutes to start a session.');
    await ensureThreadDoc(client);
    const payload = {
      clientId: client.uid,
      status: 'waiting',
      secondsAtStart: client.liveSeconds,
      secondsConsumed: 0,
      requestedAt: Date.now(),
    };
    const refDoc = await addDoc(collection(db, 'liveSessions'), payload);
    await setDoc(
      doc(db, 'threads', client.uid),
      { liveSessionId: refDoc.id, liveSessionActive: false },
      { merge: true },
    );
    await addDoc(collection(db, 'threads', client.uid, 'messages'), {
      clientId: client.uid,
      senderId: client.uid,
      senderRole: 'system',
      type: 'system',
      text: 'Live chat requested. Minutes begin when the advisor joins.',
      createdAt: Date.now(),
    });
    return asSession(refDoc.id, payload);
  },

  async joinLiveSession(sessionId) {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, 'liveSessions', sessionId));
    if (!snap.exists()) throw new Error('Session not found.');
    const session = asSession(snap.id, snap.data() as Record<string, unknown>);
    await updateDoc(doc(db, 'liveSessions', sessionId), {
      status: 'active',
      startedAt: Date.now(),
    });
    await setDoc(
      doc(db, 'threads', session.clientId),
      { liveSessionActive: true, liveSessionId: sessionId },
      { merge: true },
    );
    await addDoc(collection(db, 'threads', session.clientId, 'messages'), {
      clientId: session.clientId,
      senderId: 'advisor',
      senderRole: 'system',
      type: 'system',
      text: 'Live chat is now in session. Minutes are counting.',
      createdAt: Date.now(),
    });
  },

  async tickLiveSession(sessionId, consumedSeconds) {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, 'liveSessions', sessionId));
    if (!snap.exists()) return;
    const session = asSession(snap.id, snap.data() as Record<string, unknown>);
    if (session.status !== 'active') return;
    const remaining = Math.max(0, session.secondsAtStart - consumedSeconds);
    await updateDoc(doc(db, 'liveSessions', sessionId), { secondsConsumed: consumedSeconds });
    await setDoc(doc(db, 'users', session.clientId), { liveSeconds: remaining }, { merge: true });
    if (remaining <= 0) await firebaseApi.endLiveSession(sessionId);
  },

  async endLiveSession(sessionId) {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, 'liveSessions', sessionId));
    if (!snap.exists()) return;
    const session = asSession(snap.id, snap.data() as Record<string, unknown>);
    if (session.status === 'ended') return;
    const remaining = Math.max(0, session.secondsAtStart - session.secondsConsumed);
    await updateDoc(doc(db, 'liveSessions', sessionId), {
      status: 'ended',
      endedAt: Date.now(),
    });
    await setDoc(doc(db, 'users', session.clientId), { liveSeconds: remaining }, { merge: true });
    await setDoc(
      doc(db, 'threads', session.clientId),
      { liveSessionActive: false, liveSessionId: null },
      { merge: true },
    );
    await addDoc(collection(db, 'threads', session.clientId, 'messages'), {
      clientId: session.clientId,
      senderId: 'system',
      senderRole: 'system',
      type: 'system',
      text: 'Live session ended. Unused minutes remain on the account.',
      createdAt: Date.now(),
    });
  },

  async addQuestionCredits(uid, count) {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, 'users', uid));
    const current = snap.exists() ? Number(snap.data().questionCredits ?? 0) : 0;
    await setDoc(doc(db, 'users', uid), { questionCredits: current + count }, { merge: true });
  },

  async addLiveSeconds(uid, seconds) {
    const { db } = getFirebase();
    const snap = await getDoc(doc(db, 'users', uid));
    const current = snap.exists() ? Number(snap.data().liveSeconds ?? 0) : 0;
    await setDoc(doc(db, 'users', uid), { liveSeconds: current + seconds }, { merge: true });
  },

  async uploadImages(uid, localUris, folder) {
    if (!localUris.length) return [];
    const { storage } = getFirebase();
    const urls: string[] = [];
    for (const uri of localUris) {
      const response = await fetch(uri);
      const blob = await response.blob();
      const path = `clients/${uid}/${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
      urls.push(await getDownloadURL(storageRef));
    }
    return urls;
  },

  async completeCheckout(draft: CheckoutDraft, client: UserProfile, paymentId?: string) {
    if (!paymentId && draft.kind === 'reading') {
      const imageUrls = await firebaseApi.uploadImages(
        client.uid,
        draft.localImageUris ?? [],
        'orders',
      );
      const order = await firebaseApi.placeReadingOrder({
        client,
        serviceId: draft.serviceId!,
        question: draft.question ?? '',
        imageUrls,
        usedCredit: true,
      });
      return { order };
    }

    const imageUrls =
      draft.kind === 'reading'
        ? await firebaseApi.uploadImages(client.uid, draft.localImageUris ?? [], 'orders')
        : [];

    if (paymentId && paymentId !== 'demo') {
      const verified = await verifyGooglePlayPurchase({
        productId: skuFromDraft(draft),
        purchaseToken: paymentId,
        kind: draft.kind,
        serviceId: draft.serviceId,
        packageId: draft.packageId,
        question: draft.question,
        imageUrls,
      });
      if (verified.orderId) {
        const order = await firebaseApi.getOrder(verified.orderId);
        return { order: order ?? undefined, credits: verified.credits, liveSeconds: verified.liveSeconds };
      }
      return verified;
    }

    if (draft.kind === 'credit') {
      await firebaseApi.addQuestionCredits(client.uid, 1);
      return { credits: 1 };
    }
    if (draft.kind === 'minutes') {
      const pkg = getPackage(draft.packageId ?? '');
      if (!pkg) throw new Error('Unknown package.');
      const seconds = totalMinutes(pkg) * 60;
      await firebaseApi.addLiveSeconds(client.uid, seconds);
      return { liveSeconds: seconds };
    }
    const order = await firebaseApi.placeReadingOrder({
      client,
      serviceId: draft.serviceId!,
      question: draft.question ?? '',
      imageUrls,
      usedCredit: false,
      paymentId,
    });
    return { order };
  },
};

export async function verifyGooglePlayPurchase(params: {
  productId: string;
  purchaseToken: string;
  kind: CheckoutDraft['kind'];
  serviceId?: string;
  packageId?: string;
  question?: string;
  imageUrls?: string[];
}) {
  const { functions } = getFirebase();
  const call = httpsCallable(functions, 'verifyGooglePlayPurchase');
  const result = await call(params);
  return result.data as { orderId?: string; credits?: number; liveSeconds?: number };
}

export { env };
