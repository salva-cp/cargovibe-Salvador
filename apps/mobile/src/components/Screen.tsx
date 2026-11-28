import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/theme';

interface ScreenProps {
  children: ReactNode;
}

// The background every screen shares. With a phone held sideways, the side
// insets keep the content clear of the camera cut-out and the rounded corners.
// Top and bottom are left to the scrolling view inside, see `Screen`.
export function ScreenFrame({ children }: ScreenProps) {
  return (
    <SafeAreaView edges={['left', 'right']} style={screenStyles.screen}>
      {children}
    </SafeAreaView>
  );
}

// A screen whose content scrolls as a whole.
//
// It is a ScrollView on purpose. On iOS the navigation header is translucent
// and the screen is laid out underneath it; `contentInsetAdjustmentBehavior`
// lets the system push the content below the header and above the home bar.
export function Screen({ children }: ScreenProps) {
  return (
    <ScreenFrame>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={screenStyles.content}
      >
        {children}
      </ScrollView>
    </ScreenFrame>
  );
}

// Exported for the request list, which scrolls with a FlatList instead of a
// ScrollView and must look the same.
export const screenStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    // Full width on a phone; capped and centred on a wide screen.
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
});
