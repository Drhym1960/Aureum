import { Redirect, Stack } from 'expo-router';

import { LoadingState } from '@/components/ui/States';
import { Screen } from '@/components/ui/Screen';
import { useAuth } from '@/hooks/useAuth';
import { colors } from '@/theme';

export default function ClientLayout() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (!user) return <Redirect href="/(auth)/welcome" />;
  if (user.role === 'advisor') return <Redirect href="/(advisor)/(tabs)" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    />
  );
}
