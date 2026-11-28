import type { ParkingRequest, UpdateParkingRequestStatusInput } from '@cargovibe/shared';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { STATUS_LABELS } from '@/format';
import { useUpdateStatus } from '@/hooks/useUpdateStatus';
import { getStatusActions, type StatusAction } from '@/statusActions';
import { colors, fontSize, spacing } from '@/theme';

import { ApproveDialog } from './ApproveDialog';
import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { useToast } from './Toast';

interface StatusActionsProps {
  request: ParkingRequest;
}

// The buttons that change the status of a request, and what happens between
// pressing one and the API answering: a dialog when the action needs it, the
// request itself, and a message with the result.
export function StatusActions({ request }: StatusActionsProps) {
  const actions = getStatusActions(request.status);
  const updateStatus = useUpdateStatus(request.id);
  const showToast = useToast();
  // The action whose dialog is open, if any.
  const [dialogAction, setDialogAction] = useState<StatusAction | null>(null);

  function send(input: UpdateParkingRequestStatusInput) {
    updateStatus.mutate(input, {
      onSuccess: (updatedRequest) => {
        showToast({
          kind: 'success',
          text: `Status changed to ${STATUS_LABELS[updatedRequest.status]}.`,
        });
      },
      onError: (error) => {
        showToast({ kind: 'error', text: `The status was not changed. ${error.message}` });
      },
      // The dialog closes either way, so the message is not hidden behind it.
      onSettled: () => setDialogAction(null),
    });
  }

  function handlePress(action: StatusAction) {
    if (action.requires === 'nothing') {
      send({ status: action.target });
    } else {
      setDialogAction(action);
    }
  }

  if (actions.length === 0) {
    return (
      <Text style={styles.finalNote}>
        This is a final status: the request can no longer change.
      </Text>
    );
  }

  return (
    <View style={styles.actions}>
      {actions.map((action) => (
        <Button
          key={action.target}
          label={action.label}
          variant={action.variant}
          onPress={() => handlePress(action)}
          disabled={updateStatus.isPending}
          loading={updateStatus.isPending && updateStatus.variables.status === action.target}
        />
      ))}

      {dialogAction?.requires === 'parkingSpot' && (
        <ApproveDialog
          busy={updateStatus.isPending}
          onConfirm={(parkingSpotId) => send({ status: 'approved', parkingSpotId })}
          onCancel={() => setDialogAction(null)}
        />
      )}

      {dialogAction?.requires === 'confirmation' && (
        <ConfirmDialog
          title={`${dialogAction.label} this request?`}
          message={`"${STATUS_LABELS[dialogAction.target]}" is a final status. This cannot be undone.`}
          confirmLabel={dialogAction.label}
          confirmVariant={dialogAction.variant}
          busy={updateStatus.isPending}
          onConfirm={() => send({ status: dialogAction.target })}
          onCancel={() => setDialogAction(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  finalNote: {
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
});
