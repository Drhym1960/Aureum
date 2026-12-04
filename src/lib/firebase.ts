import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  type Auth,
  // @ts-expect-error React Native persistence is exported from firebase/auth
  getReactNativePersistence,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getFunctions, type Functions } from 'firebase/functions';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { Platform } from 'react-native';

import { firebaseOptions, isFirebaseConfigured } from './config';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;

export function getFirebase() {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  if (!app) {
    app = getApps()[0] ?? initializeApp(firebaseOptions);
    try {
      auth =
        Platform.OS === 'web'
          ? getAuth(app)
          : initializeAuth(app, {
              persistence: getReactNativePersistence(AsyncStorage),
            });
    } catch {
      auth = getAuth(app);
    }
    db = getFirestore(app);
    storage = getStorage(app);
    functions = getFunctions(app);
  }
  return { app, auth: auth!, db: db!, storage: storage!, functions: functions! };
}
