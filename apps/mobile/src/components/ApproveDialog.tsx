import { PARKING_SPOT_ID_MAX_LENGTH } from '@cargovibe/shared';
import { useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';

import { ConfirmDialog } from './ConfirmDialog';

interface ApproveDialogProps {
  /** The approval is being sent. */
  busy: boolean;
  onConfirm: (parkingSpotId: string) => void;
  onCancel: () => void;
}

// Approving is the one status change that needs extra data: the parking spot.
// The API refuses an approval without it, so the app asks before sending.
export function ApproveDialog({ busy, onConfirm, onCancel }: ApproveDialogProps) {
  const [text, setText] = useState('');
  const parkingSpotId = text.trim();
  const isValid = parkingSpotId.length > 0;

  function confirm() {
    if (isValid && !busy) onConfirm(parkingSpotId);
  }

  return (
    <ConfirmDialog
      title="Approve this request?"
      message="Approving assigns a parking spot to the truck."
      confirmLabel="Approve"
      confirmDisabled={!isValid}
      busy={busy}
      onConfirm={confirm}
      onCancel={onCancel}
    >
      <Text style={styles.label}>Parking spot</Text>
      <TextInput
        accessibilityLabel="Parking spot"
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="For example A-12"
        placeholderTextColor={colors.textMuted}
        // Same limit as the API, taken from the shared package.
        maxLength={PARKING_SPOT_ID_MAX_LENGTH}
        autoFocus
        autoCapitalize="characters"
        autoCorrect={false}
        editable={!busy}
        returnKeyType="done"
        onSubmitEditing={confirm}
      />
    </ConfirmDialog>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textMuted,
  },
  input: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    fontSize: fontSize.md,
    color: colors.text,
    backgroundColor: colors.surface,
  },
});
