import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '@/theme';

interface DetailRowProps {
  label: string;
  value: string;
}

// One field of a request: its name on the left and its value on the right.
export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {/* Selectable, so a licence plate or an id can be copied. */}
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  label: {
    // The label keeps its width; when space is short it is the value that wraps.
    flexShrink: 0,
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  value: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.text,
  },
});
