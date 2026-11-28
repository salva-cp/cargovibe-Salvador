import type { ParkingStatus } from './parkingStatus';

/**
 * Which status changes are allowed: for each status, the statuses a request
 * may move to next.
 *
 * This map is the single source of truth for the rule. The API enforces it,
 * and the app reads it to decide which actions to offer. The `Record` type
 * makes the compiler reject a missing status or a misspelled one.
 */
export const STATUS_TRANSITIONS: Record<ParkingStatus, readonly ParkingStatus[]> = {
  pending: ['approved', 'rejected'],
  approved: ['checked_in'],
  checked_in: ['checked_out'],
  rejected: [],
  checked_out: [],
};

/** The statuses a request in `status` may move to. */
export function getAllowedTransitions(status: ParkingStatus): readonly ParkingStatus[] {
  return STATUS_TRANSITIONS[status];
}

/** Whether a request in status `from` may change to status `to`. */
export function canTransition(from: ParkingStatus, to: ParkingStatus): boolean {
  return getAllowedTransitions(from).includes(to);
}

/**
 * A final status is one with no way out: the request is closed.
 * It is derived from the map instead of being listed separately, so the two
 * can never disagree.
 */
export function isFinalStatus(status: ParkingStatus): boolean {
  return getAllowedTransitions(status).length === 0;
}
