import { describe, expect, it } from 'vitest';

import {
  PARKING_STATUSES,
  canTransition,
  getAllowedTransitions,
  isFinalStatus,
  type ParkingStatus,
} from '../src';

// The transitions the case study allows, written out by hand on purpose:
// a test must not derive its expectations from the code it is checking.
const ALLOWED: ReadonlyArray<readonly [from: ParkingStatus, to: ParkingStatus]> = [
  ['pending', 'approved'],
  ['pending', 'rejected'],
  ['approved', 'checked_in'],
  ['checked_in', 'checked_out'],
];

const isAllowed = (from: ParkingStatus, to: ParkingStatus) =>
  ALLOWED.some(([allowedFrom, allowedTo]) => allowedFrom === from && allowedTo === to);

// Every combination of two statuses: 5 × 5 = 25 cases.
const ALL_PAIRS = PARKING_STATUSES.flatMap((from) =>
  PARKING_STATUSES.map((to) => ({ from, to, allowed: isAllowed(from, to) })),
);

describe('canTransition', () => {
  it.each(ALL_PAIRS)('$from → $to: allowed = $allowed', ({ from, to, allowed }) => {
    expect(canTransition(from, to)).toBe(allowed);
  });
});

describe('isFinalStatus', () => {
  it('treats rejected and checked_out as the only final statuses', () => {
    expect(PARKING_STATUSES.filter(isFinalStatus)).toEqual(['rejected', 'checked_out']);
  });
});

describe('getAllowedTransitions', () => {
  it('offers approve and reject for a pending request', () => {
    expect(getAllowedTransitions('pending')).toEqual(['approved', 'rejected']);
  });

  it('offers nothing once a request is in a final status', () => {
    expect(getAllowedTransitions('rejected')).toEqual([]);
    expect(getAllowedTransitions('checked_out')).toEqual([]);
  });
});
