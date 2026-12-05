import Constants from 'expo-constants';

type Extra = {
  firebaseApiKey?: string;
  firebaseAuthDomain?: string;
  firebaseProjectId?: string;
  firebaseStorageBucket?: string;
  firebaseMessagingSenderId?: string;
  firebaseAppId?: string;
  googleWebClientId?: string;
  googleIosClientId?: string;
  googleAndroidClientId?: string;
  googlePlayPackageName?: string;
  functionsUrl?: string;
  advisorEmail?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

function first(...vals: Array<string | undefined>) {
  return vals.find((v) => typeof v === 'string' && v.trim().length > 0)?.trim() ?? '';
}

export const env = {
  firebaseApiKey: first(
    process.env.FIREBASE_API_KEY,
    process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
    extra.firebaseApiKey,
  ),
  firebaseAuthDomain: first(
    process.env.FIREBASE_AUTH_DOMAIN,
    process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
    extra.firebaseAuthDomain,
  ),
  firebaseProjectId: first(
    process.env.FIREBASE_PROJECT_ID,
    process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
    extra.firebaseProjectId,
  ),
  firebaseStorageBucket: first(
    process.env.FIREBASE_STORAGE_BUCKET,
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
    extra.firebaseStorageBucket,
  ),
  firebaseMessagingSenderId: first(
    process.env.FIREBASE_MESSAGING_SENDER_ID,
    process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    extra.firebaseMessagingSenderId,
  ),
  firebaseAppId: first(
    process.env.FIREBASE_APP_ID,
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
    extra.firebaseAppId,
  ),
  googleWebClientId: first(
    process.env.GOOGLE_WEB_CLIENT_ID,
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    extra.googleWebClientId,
  ),
  googleIosClientId: first(
    process.env.GOOGLE_IOS_CLIENT_ID,
    process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    extra.googleIosClientId,
  ),
  googleAndroidClientId: first(
    process.env.GOOGLE_ANDROID_CLIENT_ID,
    process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    extra.googleAndroidClientId,
  ),
  googlePlayPackageName: first(
    process.env.GOOGLE_PLAY_PACKAGE_NAME,
    extra.googlePlayPackageName,
    'app.aureum.readings',
  ),
  functionsUrl: first(process.env.FUNCTIONS_URL, process.env.EXPO_PUBLIC_FUNCTIONS_URL, extra.functionsUrl),
  advisorEmail: first(
    process.env.ADVISOR_EMAIL,
    process.env.EXPO_PUBLIC_ADVISOR_EMAIL,
    extra.advisorEmail,
    'advisor@aureum.app',
  ),
};

export const firebaseOptions = {
  apiKey: env.firebaseApiKey,
  authDomain: env.firebaseAuthDomain,
  projectId: env.firebaseProjectId,
  storageBucket: env.firebaseStorageBucket,
  messagingSenderId: env.firebaseMessagingSenderId,
  appId: env.firebaseAppId,
};

export const isFirebaseConfigured = Boolean(
  env.firebaseApiKey && env.firebaseProjectId && env.firebaseAppId,
);

export const isDemoMode = !isFirebaseConfigured;
