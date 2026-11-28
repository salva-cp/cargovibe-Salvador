import type { ParkingRequest } from '@cargovibe/shared';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text } from 'react-native';

import { apiRequest } from '@/api/client';
import { API_BASE_URL } from '@/api/config';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { colors, fontSize } from '@/theme';

// Placeholder screen: proves that the base pieces work together (API client,
// query cache, shared components). The request list replaces it next.
export default function ConnectionCheckScreen() {
  const { data, error, isPending, isSuccess, isError, isFetching, refetch } = useQuery({
    queryKey: ['parking-requests'],
    queryFn: () => apiRequest<ParkingRequest[]>('/parking-requests'),
  });

  return (
    <Screen>
      <Text style={styles.label}>API</Text>
      <Text style={styles.text}>{API_BASE_URL}</Text>

      {isPending && <Text style={styles.text}>Connecting…</Text>}
      {isSuccess && (
        <Text style={[styles.text, styles.ok]}>Connected: {data.length} parking requests</Text>
      )}
      {isError && <Text style={[styles.text, styles.error]}>{error.message}</Text>}

      <Button label="Check again" onPress={() => refetch()} loading={isFetching} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  text: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  ok: {
    color: colors.success,
    fontWeight: '600',
  },
  error: {
    color: colors.danger,
    fontWeight: '600',
  },
});
