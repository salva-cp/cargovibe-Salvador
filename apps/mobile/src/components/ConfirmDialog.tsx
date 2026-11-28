import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

import { Button } from './Button';

interface ConfirmDialogProps {
  title: string;
  message?: string;
  /** Extra content between the message and the buttons, such as a text field. */
  children?: ReactNode;
  confirmLabel: string;
  confirmVariant?: 'primary' | 'danger';
  /** Keeps the confirm button disabled, for example while a field is empty. */
  confirmDisabled?: boolean;
  /** The confirmed operation is running: shows progress and blocks closing. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// A question the operator must answer before the app goes on. It is shown for
// as long as it is rendered: the parent removes it to close it.
//
// React Native's own `Alert` is not used because it does nothing in a browser.
// A Modal behaves the same on the web, iOS and Android.
export function ConfirmDialog({
  title,
  message,
  children,
  confirmLabel,
  confirmVariant = 'primary',
  confirmDisabled = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  function cancelUnlessBusy() {
    if (!busy) onCancel();
  }

  return (
    // onRequestClose is the Escape key in a browser and the back button on Android.
    <Modal transparent animationType="fade" onRequestClose={cancelUnlessBusy}>
      {/* Moves the dialog up when the on-screen keyboard would cover it. */}
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          {message !== undefined && <Text style={styles.message}>{message}</Text>}
          {children}
          <View style={styles.buttons}>
            <Button label="Cancel" variant="secondary" onPress={onCancel} disabled={busy} />
            <Button
              label={confirmLabel}
              variant={confirmVariant}
              onPress={onConfirm}
              disabled={confirmDisabled}
              loading={busy}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
  },
  message: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
