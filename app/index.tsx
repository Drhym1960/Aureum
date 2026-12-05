import { Redirect } from 'expo-router';

import { LoadingState } from '@/components/ui/States';
import { useAuth } from '@/hooks/useAuth';
import { Screen } from '@/components/ui/Screen';

export default function Index() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <Screen>
        <LoadingState label="Opening Aureum…" />
      </Screen>
    );
  }

  if (!user) return <Redirect href="/(auth)/welcome" />;
  if (user.role === 'advisor') return <Redirect href="/(advisor)/(tabs)" />;
  return <Redirect href="/(client)/(tabs)" />;
}
