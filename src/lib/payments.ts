import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { isDemoMode, isFirebaseConfigured } from '@/lib/config';
import { createStripeCheckout } from '@/services/firebaseApi';
import type { CheckoutDraft } from '@/types';

export async function startStripeCheckout(draft: CheckoutDraft) {
  if (isDemoMode || !isFirebaseConfigured) {
    return { demo: true as const };
  }
  const successUrl = Linking.createURL('checkout/success');
  const cancelUrl = Linking.createURL('checkout/cancel');
  const session = await createStripeCheckout({
    kind: draft.kind,
    serviceId: draft.serviceId,
    packageId: draft.packageId,
    question: draft.question,
    successUrl,
    cancelUrl,
  });
  await WebBrowser.openBrowserAsync(session.url);
  return { demo: false as const, sessionId: session.sessionId };
}
