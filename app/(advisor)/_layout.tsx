import { Redirect, Stack } from 'expo-router';

import { Screen } from '@/components/ui/Screen';
import { LoadingState } from '@/components/ui/States';
import { useAuth } from '@/hooks/useAuth';
import { colors } from '@/theme';

export default function AdvisorLayout() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }
  if (!user) return <Redirect href="/(auth)/welcome" />;
  if (user.role !== 'advisor') return <Redirect href="/(client)/(tabs)" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    />
  );
}
