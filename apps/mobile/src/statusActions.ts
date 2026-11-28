import { getAllowedTransitions, isFinalStatus, type ParkingStatus } from '@cargovibe/shared';

interface ActionAppearance {
  /** Button text, for example "Check in". */
  label: string;
  variant: 'primary' | 'danger';
}

/**
 * A status change the operator can start from the detail screen.
 *
 * `requires` says what must happen between pressing the button and sending
 * the change:
 * - `parkingSpot`: approving assigns a parking spot, so the app asks for it.
 * - `confirmation`: the target is a final status and cannot be undone.
 * - `nothing`: the change is sent straight away.
 *
 * The two shapes mirror the body the API expects: only an approval carries a
 * parking spot, and TypeScript knows which of the two an action is.
 */
export type StatusAction =
  | (ActionAppearance & { target: 'approved'; requires: 'parkingSpot' })
  | (ActionAppearance & {
      target: Exclude<ParkingStatus, 'approved'>;
      requires: 'confirmation' | 'nothing';
    });

/** The verb for moving a request to each status. */
const ACTION_LABELS: Record<ParkingStatus, string> = {
  // No transition leads back to `pending` today; the entry keeps the map complete.
  pending: 'Move to pending',
  approved: 'Approve',
  rejected: 'Reject',
  checked_in: 'Check in',
  checked_out: 'Check out',
};

/**
 * The actions to offer for a request in the given status.
 *
 * Which changes exist is not decided here: it comes from the transition map
 * in the shared package, the same one the API enforces. This function only
 * adds what the screen needs to know to draw and handle each one.
 */
export function getStatusActions(status: ParkingStatus): StatusAction[] {
  return getAllowedTransitions(status).map((target): StatusAction => {
    const appearance: ActionAppearance = {
      label: ACTION_LABELS[target],
      variant: target === 'rejected' ? 'danger' : 'primary',
    };

    if (target === 'approved') {
      return { ...appearance, target, requires: 'parkingSpot' };
    }
    return { ...appearance, target, requires: isFinalStatus(target) ? 'confirmation' : 'nothing' };
  });
}
