# Aureum

**Private Psychic Readings**

A dual-portal Expo app for a single advisor. Clients buy fixed $9.99 readings or live-chat minutes. Every purchase lands on the advisor desk immediately. Orders, photographs, and live chat share one private thread per client.

- **Client portal** — auth, credits, readings, photo attachments, Google Play Billing, order history, live minutes, unified thread, policies
- **Advisor portal** — role-gated to the owner account: inbox, client threads with pictures, live sessions with a minute timer, complete-and-notify

Without Firebase keys the app runs in **demo mode** so you can walk the full product locally. Sign in as the owner with `advisor@aureum.app` / `Owner123!`, or create a client account from the register screen.

## Stack

| Layer | Choice |
| --- | --- |
| App | React Native, Expo SDK 58, TypeScript, Expo Router |
| State | Zustand (session + checkout draft), TanStack Query |
| Backend | Firebase Auth, Firestore, Cloud Functions, Cloud Messaging, Storage |
| Payments | Google Play Billing (verified in Cloud Functions) |
| Email | Resend from Cloud Functions |
| Push | Expo Notifications + FCM |
| Images | Expo Image Picker → Firebase Storage |

Design is premium dark luxury: charcoal (`#0A0A0A` / `#111111`), champagne gold (`#D4AF37`), cream (`#F8F5F0`). Playfair Display for titles, Inter for body. No purple.

## App map

```
app/
  (auth)        Welcome, sign in, register, reset
  (client)      Home, readings, order form + photos, minutes, checkout,
                history, unified thread / live chat, profile, policies
  (advisor)     Desk, inbox, client list, live sessions, thread with pictures,
                complete order, settings
src/            Theme, UI, stores, Firebase + demo backends, hooks
functions/      Google Play verification, Resend, push, order triggers, advisor seed
```

## Business rules

- One advisor. Seed writes `config/app.advisorUid` and `users/{uid}.role = "advisor"`. Clients cannot be promoted.
- Standard readings are $9.99. Client writes a question, may attach photos, pays (or spends a question credit). The order appears on the advisor desk at once. Delivery window is **3 hours**.
- Completing an order posts the reading into the client thread, sets status to Completed, and fires push + email.
- Live chat is sold in minute packages. Unused minutes roll over. The timer runs only while a session is active and deducts in real time.
- Photographs live under `clients/{uid}/...` and are readable only by that client and the advisor.

### Live minute packages

| Package | Price |
| --- | --- |
| 2 minutes | $4.99 |
| 5 min + 3 free (Special) | $9.99 |
| 10 min + 3 free | $17.99 |
| 15 min + 3 free | $24.99 |
| 20 min + 3 free (Most Popular) | $29.99 |
| 25 min + 3 free (Best Value) | $34.99 |

## Run locally

```bash
npm install
npx expo start
```

Expo Go works for UI, auth demo, orders, photos, and chat. Google Play Billing and some push behavior need a [dev client](https://docs.expo.dev/develop/development-builds/introduction/) or a Play-signed build (`eas build --profile development`).

```bash
npx expo start --web     # desktop preview
npx expo start --ios
npx expo start --android
```

Copy `.env.example` to `.env` when you connect Firebase.

## Firebase

1. Create a Firebase project. Enable **Authentication** (Email/Password + Google), **Firestore**, **Storage**, **Functions**, and **Cloud Messaging**.
2. Add iOS (`app.aureum.readings`) and Android apps. Place `GoogleService-Info.plist` / `google-services.json` as described by Expo’s [Firebase guide](https://docs.expo.dev/guides/using-firebase/).
3. Add the Firebase keys in Cursor **Secrets** (or `.env`). Names: `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`.
4. Deploy rules and indexes:

```bash
npm i -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes,storage
```

5. Install and deploy functions:

```bash
cd functions
npm install
cp .env.example .env     # then edit
firebase functions:secrets:set GOOGLE_PLAY_SERVICE_ACCOUNT_JSON GOOGLE_PLAY_PACKAGE_NAME RESEND_API_KEY
firebase deploy --only functions
```

Set function env / secrets:

- `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` (Play Console service account JSON)
- `GOOGLE_PLAY_PACKAGE_NAME` (`app.aureum.readings`)
- `RESEND_API_KEY`
- `RESEND_FROM` (verified domain in Resend)
- `ADVISOR_EMAIL` / `ADVISOR_PASSWORD` (seed only)

### Seed the owner as the only advisor

From `functions/`, with a service account that can use Admin Auth:

```bash
export GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
export ADVISOR_EMAIL=you@yourdomain.com
export ADVISOR_PASSWORD='a-strong-password'
npm run seed
```

This creates/updates the Auth user, sets `role: advisor`, and writes `config/app.advisorUid`. Firestore rules treat that UID as the only advisor.

You can also invoke the callable `seedAdvisor` once after deploy (protect or disable it in production after first use).

## Google Play Billing

Purchases are one-time **managed products** (not subscriptions). Create these SKUs in Play Console → Monetize → In-app products, prices matching the catalog:

| SKU | Item | Price |
| --- | --- | --- |
| `aureum_credit` | Question credit | $9.99 |
| `aureum_reading_psychic` | Psychic Reading | $9.99 |
| `aureum_reading_clairvoyant` | Clairvoyant Reading | $9.99 |
| `aureum_reading_tarot` | Tarot Reading | $9.99 |
| `aureum_reading_telepathy` | Telepathy / Mind Reading | $9.99 |
| `aureum_minutes_2` | 2 minutes | $4.99 |
| `aureum_minutes_5` | 5 min + 3 free | $9.99 |
| `aureum_minutes_10` | 10 min + 3 free | $17.99 |
| `aureum_minutes_15` | 15 min + 3 free | $24.99 |
| `aureum_minutes_20` | 20 min + 3 free | $29.99 |
| `aureum_minutes_25` | 25 min + 3 free | $34.99 |

1. Link a Google Cloud **service account** to Play Console (Users and permissions) with financial access.
2. Paste the service account JSON into the `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` secret.
3. Set `GOOGLE_PLAY_PACKAGE_NAME` to `app.aureum.readings`.
4. Optional: Play license key → `GOOGLE_PLAY_LICENSE_KEY`.
5. Ship an Android build (`eas build`) — Expo Go cannot talk to Play Billing.

The app requests the purchase on device. Cloud Function `verifyGooglePlayPurchase` checks the token with the Play Developer API, acknowledges it, then credits minutes, a question credit, or creates the reading order.

In demo mode (no Firebase keys), Pay completes locally with no Play call.

## Secrets

Add every value in Cursor Secrets (the boxes on the dashboard / publish dialog). Do not paste keys into chat. The app reads:

Firebase, Google Sign-In, Google Play, advisor seed, and Resend. See `.env.example` for the full name list.

## Email (Resend)

1. Create a Resend account and verify `aureum.app` (or your domain).
2. Set `RESEND_API_KEY` and `RESEND_FROM`.
3. Functions send mail when an order is created (advisor) and when it is completed (client), and when live chat is requested.

## Push notifications

- The app stores an Expo push token on `users/{uid}.pushToken`.
- Functions send via the Expo push API, and via FCM if a native FCM token is present.
- For iOS, upload an APNs key in Firebase Cloud Messaging and enable the push entitlement in EAS.
- Android: add `google-services.json` and set `android.googleServicesFile` in `app.config.js`.

## Google Sign-In

Create OAuth client IDs (Web, iOS, Android) in Google Cloud, enable the Google provider in Firebase Auth, and set:

```
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=
```

## EAS production builds

```bash
npx eas-cli login
npx eas-cli build --platform ios --profile production
npx eas-cli build --platform android --profile production
```

Update `extra.eas.projectId` in `app.json` after `eas init`.

## Data model (Firestore)

- `users/{uid}` — profile, role, questionCredits, liveSeconds, pushToken
- `config/app` — advisorUid, advisorEmail, slaHours
- `orders/{id}` — question, imageUrls, status, dueAt (createdAt + 3h)
- `threads/{clientId}` — one thread per client
- `threads/{clientId}/messages/{id}` — order cards, photos, live chat, delivered readings
- `liveSessions/{id}` — waiting | active | ended, seconds consumed
- `purchases/{id}` — Google Play purchase tokens (idempotency)

## Security

- Clients read/write only their user doc, orders, thread, and images.
- Clients cannot raise credits or minutes; only Cloud Functions / the advisor can add them. Minutes may decrease as a session ticks.
- Advisor identity is `config/app.advisorUid`, not a client-editable field.
- Storage: `clients/{uid}/**` is readable by that uid and the advisor, writable only by the owner of the folder, images only, 8 MB cap.

## Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Advisor (owner) | advisor@aureum.app | Owner123! |
| Client | register a new account | 8+ characters |

Create a client, buy a reading with photos, then sign in as the advisor to complete it — the client thread and order status update in real time.
