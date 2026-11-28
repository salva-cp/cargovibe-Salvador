import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, spacing } from '@/theme';

import { Button } from './Button';

interface ScreenMessageProps {
  title: string;
  message?: string;
  /** Shows a spinner above the title. */
  loading?: boolean;
  /** A button under the message, for example "Retry". */
  action?: { label: string; onPress: () => void };
}

// What a screen shows when it has no content to show: it is still loading,
// loading failed, or there is nothing yet.
export function ScreenMessage({ title, message, loading = false, action }: ScreenMessageProps) {
  return (
    <View style={styles.container}>
      {loading && <ActivityIndicator size="large" color={colors.primary} />}
      <Text style={styles.title}>{title}</Text>
      {message !== undefined && <Text style={styles.message}>{message}</Text>}
      {action && <Button label={action.label} onPress={action.onPress} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    fontSize: fontSize.md,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
