import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';

import { queryClient } from '@/api/queryClient';
import { colors } from '@/theme';

// Opening a request directly (a shared link, or reloading the page in a
// browser) still puts the list underneath it, so there is a way back.
export const unstable_settings = {
  initialRouteName: 'index',
};

// Root layout: wraps every screen. Each file in src/app is a screen, and the
// Stack gives it a header and a back button. The provider makes the shared
// query cache available to all of them.
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" options={{ title: 'Parking requests' }} />
        <Stack.Screen name="requests/[id]" options={{ title: 'Parking request' }} />
      </Stack>
    </QueryClientProvider>
  );
}
