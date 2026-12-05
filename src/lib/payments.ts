import { Platform } from 'react-native';

import { skuFromDraft } from '@/constants/play';
import { isDemoMode, isFirebaseConfigured } from '@/lib/config';
import type { CheckoutDraft } from '@/types';

type PlayPurchase = {
  demo: boolean;
  productId: string;
  purchaseToken?: string;
  nativePurchase?: unknown;
};

export async function purchaseWithGooglePlay(draft: CheckoutDraft): Promise<PlayPurchase> {
  const productId = skuFromDraft(draft);

  if (isDemoMode || !isFirebaseConfigured) {
    return { demo: true, productId };
  }

  if (Platform.OS !== 'android') {
    throw new Error('Google Play Billing runs on Android. Use a Play-signed build to purchase.');
  }

  const RNIap = await import('react-native-iap');
  try {
    const connected = await RNIap.initConnection();
    if (!connected) {
      throw new Error('Could not connect to Google Play Billing.');
    }

    const products = await RNIap.fetchProducts({ skus: [productId], type: 'in-app' });
    if (!products?.length) {
      throw new Error(
        `Create the in-app product "${productId}" in Google Play Console before charging.`,
      );
    }

    const nativePurchase = await new Promise<Record<string, unknown>>((resolve, reject) => {
      const success = RNIap.purchaseUpdatedListener((purchase) => {
        success.remove();
        fail.remove();
        resolve(purchase as unknown as Record<string, unknown>);
      });
      const fail = RNIap.purchaseErrorListener((error) => {
        success.remove();
        fail.remove();
        reject(new Error(error.message || 'Google Play purchase was cancelled.'));
      });
      void RNIap.requestPurchase({
        type: 'in-app',
        request: { google: { skus: [productId] } },
      }).catch((error: unknown) => {
        success.remove();
        fail.remove();
        reject(error instanceof Error ? error : new Error(String(error)));
      });
    });

    const purchaseToken = String(nativePurchase.purchaseToken ?? '');
    if (!purchaseToken) {
      throw new Error('Google Play did not return a purchase token.');
    }
    return { demo: false, productId, purchaseToken, nativePurchase };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('Cannot find module') || message.toLowerCase().includes('rniap')) {
      throw new Error('Google Play Billing needs a development or Play Store build (not Expo Go).');
    }
    throw error instanceof Error ? error : new Error(message);
  }
}

export async function finishGooglePlayPurchase(nativePurchase: unknown) {
  if (!nativePurchase) return;
  try {
    const RNIap = await import('react-native-iap');
    await RNIap.finishTransaction({
      purchase: nativePurchase as never,
      isConsumable: true,
    });
  } catch {
    // Demo / Expo Go has nothing to finish.
  }
}
