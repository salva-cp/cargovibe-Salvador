import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ApiError } from '@/api/client';
import { Card } from '@/components/Card';
import { DetailRow } from '@/components/DetailRow';
import { Screen } from '@/components/Screen';
import { ScreenMessage } from '@/components/ScreenMessage';
import { StatusActions } from '@/components/StatusActions';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDateTime, TRUCK_TYPE_LABELS } from '@/format';
import { useIsWideScreen } from '@/hooks/useIsWideScreen';
import { useParkingRequest } from '@/hooks/useParkingRequest';
import { colors, fontSize, spacing } from '@/theme';

export default function ParkingRequestDetailScreen() {
  // The file is named [id].tsx, so the last part of the address is the id.
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const isWide = useIsWideScreen();
  const { data: request, error, isPending, isError, isFetching, refetch } = useParkingRequest(id);

  // Nothing to show yet: the first load, or a new attempt after a failure.
  if (isPending || (isError && isFetching)) {
    return (
      <Screen>
        <ScreenMessage loading title="Loading request…" />
      </Screen>
    );
  }

  if (isError) {
    // Retrying cannot bring back a request that does not exist, so this case
    // gets its own message and a way out instead of a "Retry" button.
    const notFound = error instanceof ApiError && error.code === 'NOT_FOUND';

    return (
      <Screen>
        {notFound ? (
          <ScreenMessage
            title="Request not found"
            message="It may have been deleted."
            action={{ label: 'Back to the list', onPress: () => router.dismissTo('/') }}
          />
        ) : (
          <ScreenMessage
            title="Could not load the request"
            message={error.message}
            action={{ label: 'Retry', onPress: () => refetch() }}
          />
        )}
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.driver}>{request.driverName}</Text>

      {/* Stacked on a phone; side by side when the window is wide enough. */}
      <View style={isWide ? styles.columns : styles.stack}>
        <View style={isWide && styles.column}>
          <Card>
            <Text style={styles.sectionLabel}>Status</Text>
            <StatusBadge status={request.status} size="large" />
            <StatusActions request={request} />
          </Card>
        </View>

        <View style={isWide && styles.column}>
          <Card>
            <DetailRow label="License plate" value={request.licensePlate} />
            <DetailRow label="Truck type" value={TRUCK_TYPE_LABELS[request.truckType]} />
            <DetailRow label="Requested from" value={formatDateTime(request.requestedFrom)} />
            <DetailRow label="Requested until" value={formatDateTime(request.requestedUntil)} />
            <DetailRow label="Parking spot" value={request.parkingSpotId ?? 'Not assigned'} />
            <DetailRow label="Request ID" value={request.id} />
          </Card>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  columns: {
    flexDirection: 'row',
    // Each card keeps its own height instead of stretching to the taller one.
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  column: {
    flex: 1,
  },
  driver: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
  },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
});
