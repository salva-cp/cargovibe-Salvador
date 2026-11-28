import type { ParkingStatus } from '@cargovibe/shared';
import { StyleSheet, Text, View } from 'react-native';

import { STATUS_LABELS } from '@/format';
import { fontSize, radius, spacing, statusColors } from '@/theme';

interface StatusBadgeProps {
  status: ParkingStatus;
  /** `large` for the detail screen, where the status is the headline. */
  size?: 'small' | 'large';
}

// The status as a coloured pill. The colour helps to scan a list, but the
// meaning is always in the text, so it does not depend on telling colours apart.
export function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  const palette = statusColors[status];
  const isLarge = size === 'large';

  return (
    <View
      style={[styles.badge, isLarge && styles.badgeLarge, { backgroundColor: palette.background }]}
    >
      <Text style={[styles.label, isLarge && styles.labelLarge, { color: palette.text }]}>
        {STATUS_LABELS[status]}
      </Text>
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
  badgeLarge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  labelLarge: {
    fontSize: fontSize.lg,
  },
});
