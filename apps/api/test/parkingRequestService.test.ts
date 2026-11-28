import type { ParkingRequest } from '@cargovibe/shared';
import { describe, expect, it } from 'vitest';

import { InMemoryParkingRequestRepository } from '../src/repositories/inMemoryParkingRequestRepository';
import { ParkingRequestService } from '../src/services/parkingRequestService';
import { aParkingRequest } from './fixtures';

function createService(requests: ParkingRequest[] = []) {
  return new ParkingRequestService(new InMemoryParkingRequestRepository(requests));
}

describe('ParkingRequestService.list', () => {
  it('orders the requests by requested check-in time, earliest first', async () => {
    const service = createService([
      aParkingRequest({ id: 'parking_late', requestedFrom: '2026-12-03T08:00:00.000Z' }),
      aParkingRequest({ id: 'parking_early', requestedFrom: '2026-12-01T08:00:00.000Z' }),
      aParkingRequest({ id: 'parking_middle', requestedFrom: '2026-12-02T08:00:00.000Z' }),
    ]);

    const requests = await service.list();

    expect(requests.map((request) => request.id)).toEqual([
      'parking_early',
      'parking_middle',
      'parking_late',
    ]);
  });

  it('returns an empty list when there are no requests', async () => {
    expect(await createService().list()).toEqual([]);
  });
});
