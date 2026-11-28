import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

interface CardProps {
  children: ReactNode;
  /** Makes the whole card a link to another screen. */
  href?: Href;
}

// The white box that groups related content. With `href` it can be pressed.
export function Card({ children, href }: CardProps) {
  if (href === undefined) {
    return <View style={styles.card}>{children}</View>;
  }

  return (
    // `asChild` turns the Pressable into the link itself: a touchable area on
    // a phone and a real <a> in a browser, which can be opened in a new tab.
    <Link href={href} asChild>
      <Pressable>
        {({ pressed }) => <View style={[styles.card, pressed && styles.pressed]}>{children}</View>}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
});
