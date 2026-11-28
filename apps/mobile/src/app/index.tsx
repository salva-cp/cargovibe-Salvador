import { PARKING_STATUSES } from '@cargovibe/shared';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { API_BASE_URL } from '@/api/config';

type ConnectionState =
  { kind: 'loading' } | { kind: 'ok'; requestCount: number } | { kind: 'error'; message: string };

// Placeholder screen: proves that the app runs on web and native, resolves
// the shared package and reaches the local API. The real request list
// replaces it once the API is complete.
export default function ConnectionCheckScreen() {
  const [state, setState] = useState<ConnectionState>({ kind: 'loading' });

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE_URL}/parking-requests`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const body = (await response.json()) as { data: unknown[] };
        if (!cancelled) setState({ kind: 'ok', requestCount: body.data.length });
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        if (!cancelled) setState({ kind: 'error', message });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    // On iOS the header is translucent and content is laid out underneath it.
    // A ScrollView with this prop lets the system add the right top inset.
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Stack.Screen options={{ title: 'Parking requests' }} />

      <Text style={styles.label}>API</Text>
      <Text>{API_BASE_URL}</Text>
      {state.kind === 'loading' && <Text>Connecting…</Text>}
      {state.kind === 'ok' && (
        <Text style={styles.ok}>Connected: {state.requestCount} parking requests</Text>
      )}
      {state.kind === 'error' && (
        <Text style={styles.error}>Could not reach the API: {state.message}</Text>
      )}

      <Text style={styles.label}>Statuses from @cargovibe/shared</Text>
      <Text>{PARKING_STATUSES.join(' · ')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    padding: 24,
    gap: 8,
  },
  label: {
    marginTop: 16,
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
  },
  ok: {
    color: '#15803d',
    fontWeight: '600',
  },
  error: {
    color: '#b91c1c',
    fontWeight: '600',
  },
});
