import { PARKING_STATUSES, type ParkingStatus } from '@cargovibe/shared';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { STATUS_LABELS } from '@/format';
import { colors, fontSize, radius, spacing } from '@/theme';

/** One status, or `all` for no filter. */
export type StatusFilterValue = ParkingStatus | 'all';

interface StatusFilterProps {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
}

// The statuses come from the shared package, so a new one appears here by itself.
const OPTIONS: StatusFilterValue[] = ['all', ...PARKING_STATUSES];

// A row of chips to show only the requests in one status. Exactly one chip is
// selected at a time, which is what the "radio" role tells a screen reader.
export function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Filter by status" style={styles.chips}>
      {OPTIONS.map((option) => {
        const selected = option === value;

        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            aria-checked={selected}
            onPress={() => onChange(option)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>
              {option === 'all' ? 'All' : STATUS_LABELS[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    // On a narrow screen the chips wrap onto a second line.
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.text,
  },
  labelSelected: {
    color: colors.onColor,
  },
});
