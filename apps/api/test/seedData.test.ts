import { PARKING_STATUSES } from '@cargovibe/shared';
import { describe, expect, it } from 'vitest';

import { createSeedRequests } from '../src/repositories/seedData';

// The seed data is what a reviewer sees first, so it must obey the same
// rules the API enforces for real requests.
describe('seed data', () => {
  const requests = createSeedRequests(new Date('2026-12-01T10:30:00.000Z'));

  it('has unique ids', () => {
    const ids = requests.map((request) => request.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('shows every status at least once', () => {
    const statuses = new Set(requests.map((request) => request.status));
    expect([...statuses].sort()).toEqual([...PARKING_STATUSES].sort());
  });

  it('always ends a stay after it starts', () => {
    for (const request of requests) {
      expect(Date.parse(request.requestedUntil), request.id).toBeGreaterThan(
        Date.parse(request.requestedFrom),
      );
    }
  });

  it('has a parking spot exactly for the requests that were approved at some point', () => {
    for (const request of requests) {
      const wasApproved = ['approved', 'checked_in', 'checked_out'].includes(request.status);
      expect(request.parkingSpotId !== undefined, request.id).toBe(wasApproved);
    }
  });
});
