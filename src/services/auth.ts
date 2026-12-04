import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { DEMO_ADVISOR_EMAIL } from '@/constants/catalog';
import { env, isDemoMode } from '@/lib/config';
import { getFirebase } from '@/lib/firebase';
import { demoAuth, hydrateDemo } from '@/demo/store';
import { api } from '@/services/backend';
import { useAuthStore } from '@/stores/authStore';
import type { Unsubscribe, UserProfile } from '@/types';

WebBrowser.maybeCompleteAuthSession();

const SESSION_KEY = 'aureum.session.uid';

async function persistUid(uid: string | null) {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  if (uid) await AsyncStorage.setItem(SESSION_KEY, uid);
  else await AsyncStorage.removeItem(SESSION_KEY);
}

async function readPersistedUid() {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  return AsyncStorage.getItem(SESSION_KEY);
}

function advisorRole(email: string, uid?: string): UserProfile['role'] {
  if (email.toLowerCase() === env.advisorEmail.toLowerCase()) return 'advisor';
  if (email.toLowerCase() === DEMO_ADVISOR_EMAIL) return 'advisor';
  if (uid && env.advisorEmail && uid === env.advisorEmail) return 'advisor';
  return 'client';
}

export async function bootstrapAuth() {
  const { setUser, setInitializing } = useAuthStore.getState();
  if (isDemoMode) {
    await hydrateDemo();
    const uid = await readPersistedUid();
    if (uid) {
      const unsub = api.listenProfile(uid, (profile) => {
        setUser(profile);
        setInitializing(false);
      });
      return unsub;
    }
    setUser(null);
    setInitializing(false);
    return () => undefined;
  }

  const { auth, db } = getFirebase();
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      setUser(null);
      setInitializing(false);
      return;
    }
    const ref = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(ref);
    const role = advisorRole(fbUser.email ?? '', fbUser.uid);
    if (!snap.exists()) {
      const profile: UserProfile = {
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        displayName: fbUser.displayName ?? fbUser.email?.split('@')[0] ?? 'Guest',
        photoURL: fbUser.photoURL ?? undefined,
        role,
        questionCredits: 0,
        liveSeconds: 0,
        createdAt: Date.now(),
        notificationsEnabled: true,
      };
      await setDoc(ref, { ...profile, createdAt: Date.now() });
      setUser(profile);
    } else {
      const data = snap.data() as UserProfile;
      setUser({ ...data, uid: fbUser.uid, role: data.role ?? role });
    }
    setInitializing(false);
  }) as Unsubscribe;
}

export async function signIn(email: string, password: string) {
  if (isDemoMode) {
    const user = await demoAuth.signIn(email, password);
    await persistUid(user.uid);
    useAuthStore.getState().setUser(user);
    return user;
  }
  const { auth } = getFirebase();
  await signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function signUp(email: string, password: string, displayName: string) {
  if (isDemoMode) {
    const user = await demoAuth.signUp(email, password, displayName);
    await persistUid(user.uid);
    useAuthStore.getState().setUser(user);
    return user;
  }
  const { auth, db } = getFirebase();
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName) await updateProfile(cred.user, { displayName });
  const role = advisorRole(email);
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid,
    email: email.trim().toLowerCase(),
    displayName: displayName.trim() || email.split('@')[0],
    role,
    questionCredits: 0,
    liveSeconds: 0,
    createdAt: Date.now(),
    notificationsEnabled: true,
  });
}

export async function resetPassword(email: string) {
  if (isDemoMode) {
    await demoAuth.sendPasswordReset(email);
    return;
  }
  const { auth } = getFirebase();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOut() {
  if (isDemoMode) {
    await persistUid(null);
    useAuthStore.getState().setUser(null);
    return;
  }
  const { auth } = getFirebase();
  await fbSignOut(auth);
  useAuthStore.getState().setUser(null);
}

const PLACEHOLDER_GOOGLE_CLIENT = '000000000000-aureumdemo.apps.googleusercontent.com';

export function useGoogleAuthRequest() {
  return Google.useIdTokenAuthRequest({
    clientId: env.googleWebClientId || PLACEHOLDER_GOOGLE_CLIENT,
    webClientId: env.googleWebClientId || PLACEHOLDER_GOOGLE_CLIENT,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || undefined,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || undefined,
  });
}

export const googleSignInConfigured = Boolean(env.googleWebClientId);

export async function finishGoogleSignIn(idToken: string) {
  if (isDemoMode) {
    const user = await demoAuth.googleSignIn();
    await persistUid(user.uid);
    useAuthStore.getState().setUser(user);
    return user;
  }
  const { auth } = getFirebase();
  const credential = GoogleAuthProvider.credential(idToken);
  await signInWithCredential(auth, credential);
}

export async function demoGoogle() {
  const user = await demoAuth.googleSignIn('Google Guest');
  await persistUid(user.uid);
  useAuthStore.getState().setUser(user);
  return user;
}
