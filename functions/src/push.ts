import * as admin from 'firebase-admin';

export async function sendExpoPush(token: string | undefined, title: string, body: string, data?: Record<string, string>) {
  if (!token) return;
  if (token.startsWith('ExponentPushToken') || token.startsWith('ExpoPushToken')) {
    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ to: token, title, body, sound: 'default', data }),
    });
    return;
  }
  await admin.messaging().send({
    token,
    notification: { title, body },
    data,
  });
}

export async function notifyUser(uid: string, title: string, body: string, data?: Record<string, string>) {
  const snap = await admin.firestore().doc(`users/${uid}`).get();
  const token = snap.get('pushToken') as string | undefined;
  const enabled = snap.get('notificationsEnabled') !== false;
  if (!enabled) return;
  await sendExpoPush(token, title, body, data);
}
