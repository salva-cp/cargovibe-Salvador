import type { ParkingRequest } from '@cargovibe/shared';
import { StyleSheet, Text, View } from 'react-native';

import { formatTimeWindow, TRUCK_TYPE_LABELS } from '@/format';
import { colors, fontSize, radius, spacing } from '@/theme';

import { StatusBadge } from './StatusBadge';

interface RequestCardProps {
  request: ParkingRequest;
}

// One request in the list: what an operator needs to recognise it at a glance.
export function RequestCard({ request }: RequestCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.driver} numberOfLines={1}>
          {request.driverName}
        </Text>
        <StatusBadge status={request.status} />
      </View>
      <Text style={styles.detail}>
        {request.licensePlate} · {TRUCK_TYPE_LABELS[request.truckType]}
      </Text>
      <Text style={styles.detail}>
        {formatTimeWindow(request.requestedFrom, request.requestedUntil)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  driver: {
    // A long name shrinks and ends in "…" instead of pushing the badge out.
    flexShrink: 1,
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
  },
  detail: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
});
