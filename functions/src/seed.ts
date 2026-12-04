import * as admin from 'firebase-admin';

export async function seedAdvisorAccount(input: {
  email: string;
  password: string;
  displayName: string;
}) {
  if (!admin.apps.length) {
    admin.initializeApp();
  }
  const auth = admin.auth();
  const db = admin.firestore();
  let user;
  try {
    user = await auth.getUserByEmail(input.email);
    await auth.updateUser(user.uid, {
      password: input.password,
      displayName: input.displayName,
    });
  } catch {
    user = await auth.createUser({
      email: input.email,
      password: input.password,
      displayName: input.displayName,
      emailVerified: true,
    });
  }

  await db.doc(`users/${user.uid}`).set(
    {
      uid: user.uid,
      email: input.email.toLowerCase(),
      displayName: input.displayName,
      role: 'advisor',
      questionCredits: 0,
      liveSeconds: 0,
      createdAt: Date.now(),
      notificationsEnabled: true,
    },
    { merge: true },
  );

  await db.doc('config/app').set(
    {
      advisorUid: user.uid,
      advisorEmail: input.email.toLowerCase(),
      slaHours: 3,
      seededAt: Date.now(),
    },
    { merge: true },
  );

  return { advisorUid: user.uid, advisorEmail: input.email.toLowerCase() };
}
