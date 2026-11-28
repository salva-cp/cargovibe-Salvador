/**
 * Every state a parking request can be in.
 *
 * The list is a runtime value (used to validate input and to render filters);
 * the `ParkingStatus` type is derived from it, so the two can never drift apart.
 */
export const PARKING_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'checked_in',
  'checked_out',
] as const;

export type ParkingStatus = (typeof PARKING_STATUSES)[number];
