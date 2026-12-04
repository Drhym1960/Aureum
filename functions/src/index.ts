import * as admin from 'firebase-admin';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import type { CallableRequest } from 'firebase-functions/v2/https';
import type { Request } from 'firebase-functions/v2/https';
import type { Response } from 'express';
import Stripe from 'stripe';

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

function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new HttpsError('failed-precondition', 'Stripe is not configured.');
  return new Stripe(key);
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

export const createCheckoutSession = onCall({ cors: true }, async (req: CallableRequest) => {
  const user = await requireUser(req.auth?.uid);
  const kind = req.data?.kind as 'reading' | 'minutes' | 'credit';
  const stripe = stripeClient();
  let amount = 999;
  let name = 'Aureum';
  if (kind === 'credit') {
    amount = 999;
    name = 'Question Credit';
  } else if (kind === 'minutes') {
    const pkg = PACKAGES[req.data?.packageId as string];
    if (!pkg) throw new HttpsError('invalid-argument', 'Unknown package.');
    amount = pkg.priceCents;
    name = `${pkg.name} live chat`;
  } else {
    const service = SERVICES[req.data?.serviceId as string];
    if (!service) throw new HttpsError('invalid-argument', 'Unknown service.');
    amount = service.priceCents;
    name = service.name;
  }

  const pending = await db.collection('pendingCheckouts').add({
    uid: user.uid,
    kind,
    serviceId: req.data?.serviceId ?? null,
    packageId: req.data?.packageId ?? null,
    question: req.data?.question ?? null,
    imageUrls: req.data?.imageUrls ?? [],
    createdAt: Date.now(),
    status: 'open',
  });

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: String(user.email ?? ''),
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: amount,
          product_data: { name: `Aureum · ${name}` },
        },
      },
    ],
    success_url: req.data?.successUrl ?? 'aureum://checkout/success',
    cancel_url: req.data?.cancelUrl ?? 'aureum://checkout/cancel',
    metadata: {
      uid: user.uid,
      pendingId: pending.id,
      kind,
    },
  });

  await pending.update({ sessionId: session.id });
  return { url: session.url, sessionId: session.id };
});

export const stripeWebhook = onRequest({ cors: true }, async (req: Request, res: Response) => {
  const stripe = stripeClient();
  const sig = req.headers['stripe-signature'];
  if (!sig || typeof sig !== 'string') {
    res.status(400).send('Missing signature');
    return;
  }
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET ?? '',
    );
  } catch (err) {
    res.status(400).send(`Webhook error: ${err instanceof Error ? err.message : 'invalid'}`);
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const pendingId = session.metadata?.pendingId;
    if (pendingId) {
      await fulfillPending(pendingId, session.id);
    }
  }
  res.json({ received: true });
});

async function fulfillPending(pendingId: string, paymentId: string) {
  const pendingRef = db.doc(`pendingCheckouts/${pendingId}`);
  const pending = await pendingRef.get();
  if (!pending.exists) return;
  if (pending.get('status') === 'fulfilled') return;
  const data = pending.data() as Record<string, unknown>;
  const uid = String(data.uid);
  const userSnap = await db.doc(`users/${uid}`).get();
  const user = userSnap.data() as Record<string, unknown>;
  const kind = data.kind as string;

  if (kind === 'credit') {
    await db.doc(`users/${uid}`).update({
      questionCredits: admin.firestore.FieldValue.increment(1),
    });
  } else if (kind === 'minutes') {
    const pkg = PACKAGES[String(data.packageId)];
    if (pkg) {
      const seconds = (pkg.minutes + pkg.bonus) * 60;
      await db.doc(`users/${uid}`).update({
        liveSeconds: admin.firestore.FieldValue.increment(seconds),
      });
    }
  } else {
    await createOrder({
      uid,
      displayName: String(user.displayName ?? 'Client'),
      email: String(user.email ?? ''),
      serviceId: String(data.serviceId),
      question: String(data.question ?? ''),
      imageUrls: Array.isArray(data.imageUrls) ? (data.imageUrls as string[]) : [],
      usedCredit: false,
      paymentId,
    });
  }

  await pendingRef.update({ status: 'fulfilled', paymentId });
}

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
  const user = await requireUser(req.auth?.uid);
  const kind = req.data?.kind as string;
  if (kind === 'credit') {
    await db.doc(`users/${user.uid}`).update({
      questionCredits: admin.firestore.FieldValue.increment(1),
    });
  }
  if (kind === 'minutes') {
    const pkg = PACKAGES[String(req.data?.packageId)];
    if (!pkg) throw new HttpsError('invalid-argument', 'Unknown package.');
    await db.doc(`users/${user.uid}`).update({
      liveSeconds: admin.firestore.FieldValue.increment((pkg.minutes + pkg.bonus) * 60),
    });
  }
  return { ok: true };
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
