import type { ParkingStatus } from '@cargovibe/shared';
import { StyleSheet, Text, View } from 'react-native';

import { STATUS_LABELS } from '@/format';
import { fontSize, radius, spacing, statusColors } from '@/theme';

interface StatusBadgeProps {
  status: ParkingStatus;
}

// The status as a coloured pill. The colour helps to scan a list, but the
// meaning is always in the text, so it does not depend on telling colours apart.
export function StatusBadge({ status }: StatusBadgeProps) {
  const palette = statusColors[status];

  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <Text style={[styles.label, { color: palette.text }]}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});
