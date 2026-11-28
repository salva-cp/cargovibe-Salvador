import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { colors, spacing } from '@/theme';

interface ScreenProps {
  children: ReactNode;
}

// The frame every scrollable screen shares: background, padding and scrolling.
//
// It is a ScrollView on purpose. On iOS the navigation header is translucent
// and the screen is laid out underneath it; `contentInsetAdjustmentBehavior`
// lets the system push the content below the header and above the home bar.
export function Screen({ children }: ScreenProps) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
});
