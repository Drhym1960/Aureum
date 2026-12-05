import * as admin from 'firebase-admin';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import type { CallableRequest } from 'firebase-functions/v2/https';
import { google } from 'googleapis';

import { sendCompletedEmail, sendLiveRequestEmail, sendNewOrderEmail } from './mail';
import { notifyUser } from './push';
import { seedAdvisorAccount } from './seed';

admin.initializeApp();
const db = admin.firestore();

const SERVICES: Record<string, { name: string; priceCents: number }> = {
  psychic: { name: 'Psychic Reading', priceCents: 999 },
  clairvoyant: { name: 'Clairvoyant Reading', priceCents: 999 },
  tarot: { name: 'Tarot Reading', priceCents: 999 },
  telepathy: { name: 'Telepathy / Mind Reading', priceCents: 999 },
};

const PACKAGES: Record<string, { minutes: number; bonus: number; priceCents: number; name: string }> = {
  'min-2': { minutes: 2, bonus: 0, priceCents: 499, name: '2 Minutes' },
  'min-5': { minutes: 5, bonus: 3, priceCents: 999, name: '5 Minutes' },
  'min-10': { minutes: 10, bonus: 3, priceCents: 1799, name: '10 Minutes' },
  'min-15': { minutes: 15, bonus: 3, priceCents: 2499, name: '15 Minutes' },
  'min-20': { minutes: 20, bonus: 3, priceCents: 2999, name: '20 Minutes' },
  'min-25': { minutes: 25, bonus: 3, priceCents: 3499, name: '25 Minutes' },
};

const PLAY_SKUS: Record<string, { kind: 'credit' | 'reading' | 'minutes'; serviceId?: string; packageId?: string }> = {
  aureum_credit: { kind: 'credit' },
  aureum_reading_psychic: { kind: 'reading', serviceId: 'psychic' },
  aureum_reading_clairvoyant: { kind: 'reading', serviceId: 'clairvoyant' },
  aureum_reading_tarot: { kind: 'reading', serviceId: 'tarot' },
  aureum_reading_telepathy: { kind: 'reading', serviceId: 'telepathy' },
  aureum_minutes_2: { kind: 'minutes', packageId: 'min-2' },
  aureum_minutes_5: { kind: 'minutes', packageId: 'min-5' },
  aureum_minutes_10: { kind: 'minutes', packageId: 'min-10' },
  aureum_minutes_15: { kind: 'minutes', packageId: 'min-15' },
  aureum_minutes_20: { kind: 'minutes', packageId: 'min-20' },
  aureum_minutes_25: { kind: 'minutes', packageId: 'min-25' },
};

function playPublisher() {
  const raw = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    throw new HttpsError('failed-precondition', 'GOOGLE_PLAY_SERVICE_ACCOUNT_JSON is not set.');
  }
  const credentials = JSON.parse(raw) as Record<string, unknown>;
  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ['https://www.googleapis.com/auth/androidpublisher'],
  });
  return google.androidpublisher({ version: 'v3', auth });
}

type AuthedUser = {
  uid: string;
  email?: string;
  displayName?: string;
  role?: string;
  questionCredits?: number;
  liveSeconds?: number;
};

async function requireUser(uid?: string): Promise<AuthedUser> {
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in required.');
  const snap = await db.doc(`users/${uid}`).get();
  if (!snap.exists) throw new HttpsError('not-found', 'Profile missing.');
  return { uid, ...(snap.data() as Omit<AuthedUser, 'uid'>) };
}

async function requireAdvisor(uid?: string) {
  const user = await requireUser(uid);
  const config = await db.doc('config/app').get();
  const advisorUid = (config.get('advisorUid') as string | undefined) ?? process.env.ADVISOR_UID;
  if (user.uid !== advisorUid && user.role !== 'advisor') {
    throw new HttpsError('permission-denied', 'Advisor only.');
  }
  return user;
}

async function advisorEmail() {
  const config = await db.doc('config/app').get();
  return (
    (config.get('advisorEmail') as string | undefined) ??
    process.env.ADVISOR_EMAIL ??
    'advisor@aureum.app'
  );
}

export const seedAdvisor = onCall({ cors: true }, async (req: CallableRequest) => {
  const email = (req.data?.email as string | undefined) ?? process.env.ADVISOR_EMAIL ?? 'advisor@aureum.app';
  const password = (req.data?.password as string | undefined) ?? process.env.ADVISOR_PASSWORD ?? 'Owner123!';
  const displayName = (req.data?.displayName as string | undefined) ?? 'Aureum Advisor';
  const result = await seedAdvisorAccount({ email, password, displayName });
  return result;
});

export const verifyGooglePlayPurchase = onCall({ cors: true }, async (req: CallableRequest) => {
  const user = await requireUser(req.auth?.uid);
  const productId = String(req.data?.productId ?? '');
  const purchaseToken = String(req.data?.purchaseToken ?? '');
  if (!productId || !purchaseToken) {
    throw new HttpsError('invalid-argument', 'productId and purchaseToken are required.');
  }
  const mapped = PLAY_SKUS[productId];
  if (!mapped) throw new HttpsError('invalid-argument', 'Unknown Google Play product.');

  const already = await db.collection('purchases').where('purchaseToken', '==', purchaseToken).limit(1).get();
  if (!already.empty) {
    throw new HttpsError('already-exists', 'This purchase was already applied.');
  }

  const packageName = process.env.GOOGLE_PLAY_PACKAGE_NAME ?? 'app.aureum.readings';
  const publisher = playPublisher();
  const receipt = await publisher.purchases.products.get({
    packageName,
    productId,
    token: purchaseToken,
  });
  if (receipt.data.purchaseState !== 0) {
    throw new HttpsError('failed-precondition', 'Google Play purchase is not completed.');
  }

  if (receipt.data.acknowledgementState === 0) {
    await publisher.purchases.products.acknowledge({
      packageName,
      productId,
      token: purchaseToken,
      requestBody: {},
    });
  }

  await db.collection('purchases').add({
    uid: user.uid,
    productId,
    purchaseToken,
    orderId: receipt.data.orderId ?? null,
    createdAt: Date.now(),
  });

  const kind = (req.data?.kind as string | undefined) ?? mapped.kind;
  const serviceId = String(req.data?.serviceId ?? mapped.serviceId ?? '');
  const packageId = String(req.data?.packageId ?? mapped.packageId ?? '');

  if (kind === 'credit') {
    await db.doc(`users/${user.uid}`).update({
      questionCredits: admin.firestore.FieldValue.increment(1),
    });
    return { credits: 1 };
  }
  if (kind === 'minutes') {
    const pkg = PACKAGES[packageId];
    if (!pkg) throw new HttpsError('invalid-argument', 'Unknown package.');
    const seconds = (pkg.minutes + pkg.bonus) * 60;
    await db.doc(`users/${user.uid}`).update({
      liveSeconds: admin.firestore.FieldValue.increment(seconds),
    });
    return { liveSeconds: seconds };
  }

  const orderId = await createOrder({
    uid: user.uid,
    displayName: String(user.displayName ?? 'Client'),
    email: String(user.email ?? ''),
    serviceId,
    question: String(req.data?.question ?? ''),
    imageUrls: Array.isArray(req.data?.imageUrls) ? (req.data.imageUrls as string[]) : [],
    usedCredit: false,
    paymentId: purchaseToken,
  });
  return { orderId };
});

export const placeReadingOrder = onCall({ cors: true }, async (req: CallableRequest) => {
  const user = await requireUser(req.auth?.uid);
  const usedCredit = Boolean(req.data?.usedCredit);
  if (usedCredit) {
    const credits = Number(user.questionCredits ?? 0);
    if (credits < 1) throw new HttpsError('failed-precondition', 'No question credits.');
    await db.doc(`users/${user.uid}`).update({
      questionCredits: admin.firestore.FieldValue.increment(-1),
    });
  } else if (!req.data?.paymentId) {
    throw new HttpsError('failed-precondition', 'Payment required.');
  }
  const orderId = await createOrder({
    uid: user.uid,
    displayName: String(user.displayName ?? 'Client'),
    email: String(user.email ?? ''),
    serviceId: String(req.data?.serviceId),
    question: String(req.data?.question ?? ''),
    imageUrls: Array.isArray(req.data?.imageUrls) ? (req.data.imageUrls as string[]) : [],
    usedCredit,
    paymentId: req.data?.paymentId as string | undefined,
  });
  return { orderId };
});

export const completeOrder = onCall({ cors: true }, async (req: CallableRequest) => {
  await requireAdvisor(req.auth?.uid);
  const orderId = String(req.data?.orderId ?? '');
  const deliveryText = String(req.data?.deliveryText ?? '');
  const orderRef = db.doc(`orders/${orderId}`);
  const snap = await orderRef.get();
  if (!snap.exists) throw new HttpsError('not-found', 'Order not found.');
  const order = snap.data() as Record<string, unknown>;
  await orderRef.update({
    status: 'completed',
    deliveryText,
    completedAt: Date.now(),
  });
  await db.collection(`threads/${order.clientId}/messages`).add({
    clientId: order.clientId,
    senderId: req.auth?.uid,
    senderRole: 'advisor',
    type: 'reading',
    text: deliveryText || `Your ${order.serviceName} is complete.`,
    orderId,
    createdAt: Date.now(),
  });
  await db.doc(`threads/${order.clientId}`).set(
    {
      lastMessage: 'Reading delivered',
      lastMessageAt: Date.now(),
      unreadByClient: admin.firestore.FieldValue.increment(1),
    },
    { merge: true },
  );
  return { ok: true };
});

export const fulfillPurchase = onCall({ cors: true }, async (req: CallableRequest) => {
  throw new HttpsError(
    'failed-precondition',
    'Purchases must be verified with verifyGooglePlayPurchase.',
  );
});

async function createOrder(input: {
  uid: string;
  displayName: string;
  email: string;
  serviceId: string;
  question: string;
  imageUrls: string[];
  usedCredit: boolean;
  paymentId?: string;
}) {
  const service = SERVICES[input.serviceId];
  if (!service) throw new HttpsError('invalid-argument', 'Unknown service.');
  const now = Date.now();
  const orderRef = db.collection('orders').doc();
  await orderRef.set({
    clientId: input.uid,
    clientName: input.displayName,
    clientEmail: input.email,
    serviceId: input.serviceId,
    serviceName: service.name,
    question: input.question,
    imageUrls: input.imageUrls,
    status: 'pending',
    amountCents: input.usedCredit ? 0 : service.priceCents,
    createdAt: now,
    dueAt: now + 3 * 60 * 60 * 1000,
    usedCredit: input.usedCredit,
    paymentId: input.paymentId ?? null,
  });
  const threadRef = db.doc(`threads/${input.uid}`);
  await threadRef.set(
    {
      clientId: input.uid,
      clientName: input.displayName,
      clientEmail: input.email,
      lastMessage: input.question,
      lastMessageAt: now,
      unreadByAdvisor: admin.firestore.FieldValue.increment(1),
      unreadByClient: 0,
    },
    { merge: true },
  );
  await db.collection(`threads/${input.uid}/messages`).add({
    clientId: input.uid,
    senderId: input.uid,
    senderRole: 'client',
    type: 'order',
    text: input.question,
    imageUrls: input.imageUrls,
    orderId: orderRef.id,
    createdAt: now,
  });
  return orderRef.id;
}

export const onOrderCreated = onDocumentCreated('orders/{orderId}', async (event: { data?: { data: () => Record<string, unknown> | undefined }; params: { orderId: string } }) => {
  const data = event.data?.data();
  if (!data) return;
  const email = await advisorEmail();
  const config = await db.doc('config/app').get();
  const advisorUid = config.get('advisorUid') as string | undefined;
  await sendNewOrderEmail({
    advisorEmail: email,
    clientName: String(data.clientName),
    serviceName: String(data.serviceName),
    question: String(data.question),
  });
  if (advisorUid) {
    await notifyUser(
      advisorUid,
      'New reading',
      `${data.clientName} purchased a ${data.serviceName}.`,
      { orderId: event.params.orderId },
    );
  }
});

export const onOrderCompleted = onDocumentUpdated('orders/{orderId}', async (event: { data?: { before: { data: () => Record<string, unknown> | undefined }; after: { data: () => Record<string, unknown> | undefined } }; params: { orderId: string } }) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after) return;
  if (before.status === 'completed' || after.status !== 'completed') return;
  await sendCompletedEmail({
    clientEmail: String(after.clientEmail),
    serviceName: String(after.serviceName),
    deliveryText: String(after.deliveryText ?? 'Your reading is waiting in your thread.'),
  });
  await notifyUser(
    String(after.clientId),
    'Your reading is ready',
    `${after.serviceName} has been delivered.`,
    { orderId: event.params.orderId },
  );
});

export const onLiveSessionCreated = onDocumentCreated('liveSessions/{id}', async (event: { data?: { data: () => Record<string, unknown> | undefined } }) => {
  const data = event.data?.data();
  if (!data) return;
  const email = await advisorEmail();
  const user = await db.doc(`users/${data.clientId}`).get();
  await sendLiveRequestEmail({
    advisorEmail: email,
    clientName: String(user.get('displayName') ?? 'A client'),
  });
  const config = await db.doc('config/app').get();
  const advisorUid = config.get('advisorUid') as string | undefined;
  if (advisorUid) {
    await notifyUser(advisorUid, 'Live chat requested', 'A client is waiting to open minutes.');
  }
});
