import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fontSize, radius, spacing } from '@/theme';

interface ToastContent {
  kind: 'success' | 'error';
  text: string;
}

type ShowToast = (toast: ToastContent) => void;

const TOAST_DURATION_MS = 5000;

const ToastContext = createContext<ShowToast>(() => {});

/** Returns the function that shows a short message at the bottom of the screen. */
export function useToast(): ShowToast {
  return useContext(ToastContext);
}

// A toast is the brief message that confirms an action or reports its failure.
// The provider sits in the root layout, so any screen can show one and it
// stays visible while the app moves from one screen to another.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastContent | null>(null);
  const insets = useSafeAreaInsets();

  // Hides the toast after a while. A new toast restarts the countdown.
  useEffect(() => {
    if (toast === null) return;
    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={setToast}>
      <View style={styles.root}>
        {children}
        {toast !== null && (
          // box-none: the empty area around the toast does not block touches.
          <View
            style={[styles.container, { bottom: insets.bottom + spacing.lg }]}
            pointerEvents="box-none"
          >
            <Pressable
              // "alert" makes screen readers announce the message when it appears.
              accessibilityRole="alert"
              onPress={() => setToast(null)}
              style={[styles.toast, toast.kind === 'error' ? styles.error : styles.success]}
            >
              <Text style={styles.text}>{toast.text}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    alignItems: 'center',
  },
  toast: {
    maxWidth: 480,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  success: {
    backgroundColor: colors.success,
  },
  error: {
    backgroundColor: colors.danger,
  },
  text: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.onColor,
  },
});
