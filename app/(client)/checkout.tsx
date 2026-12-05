import { Href, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { ImageGrid } from '@/components/ImageGrid';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { CREDIT_PRICE_CENTS, getPackage, getService, totalMinutes } from '@/constants/catalog';
import { useAuth } from '@/hooks/useAuth';
import { money } from '@/lib/format';
import { goBackOr } from '@/lib/nav';
import { finishGooglePlayPurchase, purchaseWithGooglePlay } from '@/lib/payments';
import { api } from '@/services/backend';
import { useCheckoutStore } from '@/stores/checkoutStore';
import { colors } from '@/theme';
import type { CheckoutDraft } from '@/types';

function goToClient(path: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(path);
}

export default function CheckoutScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const stored = useCheckoutStore((s) => s.draft);
  const clear = useCheckoutStore((s) => s.clear);
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [useCredit, setUseCredit] = useState(true);

  const draft: CheckoutDraft | null = stored ?? (params.kind === 'credit' ? { kind: 'credit' } : null);
  const service = draft?.serviceId ? getService(draft.serviceId) : undefined;
  const pkg = draft?.packageId ? getPackage(draft.packageId) : undefined;

  const summary = useMemo(() => {
    if (!draft) return null;
    if (draft.kind === 'credit') {
      return { title: 'Question credit', detail: 'One prepaid reading credit', amount: CREDIT_PRICE_CENTS };
    }
    if (draft.kind === 'minutes' && pkg) {
      return {
        title: pkg.name,
        detail: `${pkg.minutes} min${pkg.bonusMinutes ? ` + ${pkg.bonusMinutes} free` : ''} · ${totalMinutes(pkg)} min total`,
        amount: pkg.priceCents,
      };
    }
    if (service) {
      return { title: service.name, detail: 'Written reading within 3 hours', amount: service.priceCents };
    }
    return null;
  }, [draft, pkg, service]);

  const canUseCredit =
    draft?.kind === 'reading' && (user?.questionCredits ?? 0) > 0 && useCredit;

  async function pay() {
    if (!draft || !user || !summary) return;
    setLoading(true);
    try {
      if (canUseCredit) {
        const result = await api.completeCheckout(draft, user);
        clear();
        goToClient(result.order ? `/(client)/order/${result.order.id}` : '/(client)/(tabs)/orders');
        return;
      }
      const play = await purchaseWithGooglePlay(draft);
      const result = await api.completeCheckout(
        draft,
        user,
        play.demo ? 'demo' : play.purchaseToken,
      );
      if (!play.demo) await finishGooglePlayPurchase(play.nativePurchase);
      clear();
      if (draft.kind === 'minutes') {
        goToClient('/(client)/(tabs)');
      } else if (draft.kind === 'credit') {
        goToClient('/(client)/(tabs)');
      } else {
        goToClient(result.order ? `/(client)/order/${result.order.id}` : '/(client)/(tabs)/orders');
      }
    } catch (e) {
      Alert.alert('Checkout', e instanceof Error ? e.message : 'Payment could not be completed.');
    } finally {
      setLoading(false);
    }
  }

  if (!draft || !summary) {
    return (
      <Screen>
        <Text variant="title">Nothing to check out</Text>
        <Button title="Browse readings" onPress={() => router.replace('/(client)/(tabs)/services')} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text variant="label" style={styles.kicker}>Checkout</Text>
      <Text variant="title">Confirm & pay</Text>
      <Card style={styles.card}>
        <Text variant="label">Item</Text>
        <Text variant="section">{summary.title}</Text>
        <Text variant="muted">{summary.detail}</Text>
        {draft.kind === 'reading' ? (
          <>
            <Text variant="caption" style={styles.q}>{draft.question}</Text>
            <ImageGrid uris={draft.localImageUris ?? []} />
          </>
        ) : null}
        <View style={styles.priceRow}>
          <Text variant="caption">Total</Text>
          <Text variant="price">{canUseCredit ? '1 credit' : money(summary.amount)}</Text>
        </View>
      </Card>

      {draft.kind === 'reading' && (user?.questionCredits ?? 0) > 0 ? (
        <Button
          title={useCredit ? 'Using 1 question credit' : 'Pay instead of using a credit'}
          variant="outline"
          onPress={() => setUseCredit((v) => !v)}
        />
      ) : null}

      <Text variant="caption" style={styles.note}>
        Readings are for entertainment and guidance only. Payments are billed through Google Play. Pictures remain private to you and the advisor.
      </Text>
      <Button
        title={
          canUseCredit
            ? 'Place order with credit'
            : `Pay ${money(summary.amount)} with Google Play`
        }
        onPress={() => void pay()}
        loading={loading}
      />
      <Button title="Cancel" variant="ghost" onPress={() => goBackOr('/(client)/(tabs)')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { marginTop: 8, marginBottom: 8 },
  card: { gap: 8, marginVertical: 20 },
  q: { marginTop: 8, color: colors.cream },
  priceRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  note: { marginBottom: 16, marginTop: 8 },
});
