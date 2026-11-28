import { canTransition, isFinalStatus, PARKING_STATUSES } from '@cargovibe/shared';
import { describe, expect, it } from 'vitest';

import { getStatusActions } from '../src/statusActions';

describe('getStatusActions', () => {
  it('offers to approve or reject a pending request', () => {
    expect(getStatusActions('pending')).toEqual([
      { target: 'approved', label: 'Approve', variant: 'primary', requires: 'parkingSpot' },
      { target: 'rejected', label: 'Reject', variant: 'danger', requires: 'confirmation' },
    ]);
  });

  it('offers to check in an approved request, without asking anything', () => {
    expect(getStatusActions('approved')).toEqual([
      { target: 'checked_in', label: 'Check in', variant: 'primary', requires: 'nothing' },
    ]);
  });

  it('offers to check out a checked-in request, after a confirmation', () => {
    expect(getStatusActions('checked_in')).toEqual([
      { target: 'checked_out', label: 'Check out', variant: 'primary', requires: 'confirmation' },
    ]);
  });

  it.each(['rejected', 'checked_out'] as const)(
    'offers nothing for %s, a final status',
    (status) => {
      expect(getStatusActions(status)).toEqual([]);
    },
  );

  // The two rules below hold for every status, whatever the transition map says.
  it('only offers changes the API would accept', () => {
    for (const status of PARKING_STATUSES) {
      for (const action of getStatusActions(status)) {
        expect(canTransition(status, action.target)).toBe(true);
      }
    }
  });

  it('never sends a change to a final status straight away', () => {
    for (const status of PARKING_STATUSES) {
      for (const action of getStatusActions(status)) {
        if (isFinalStatus(action.target)) {
          expect(action.requires).toBe('confirmation');
        }
      }
    }
  });
});
