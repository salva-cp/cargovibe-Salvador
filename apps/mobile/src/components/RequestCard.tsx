import type { ParkingRequest } from '@cargovibe/shared';
import type { Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { formatTimeWindow, TRUCK_TYPE_LABELS } from '@/format';
import { colors, fontSize, spacing } from '@/theme';

import { Card } from './Card';
import { StatusBadge } from './StatusBadge';

interface RequestCardProps {
  request: ParkingRequest;
  /** Where pressing the card leads. The screen decides; the card only draws. */
  href: Href;
}

// One request in the list: what an operator needs to recognise it at a glance.
export function RequestCard({ request, href }: RequestCardProps) {
  return (
    <Card href={href}>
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
    </Card>
  );
}

const styles = StyleSheet.create({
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
