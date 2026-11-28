import { HttpRequest, InvocationContext } from '@azure/functions';
import type { ParkingRequest } from '@cargovibe/shared';
import { describe, expect, it } from 'vitest';

import { createParkingRequestHandlers } from '../src/http/parkingRequestHandlers';
import { InMemoryParkingRequestRepository } from '../src/repositories/inMemoryParkingRequestRepository';
import { ParkingRequestService } from '../src/services/parkingRequestService';
import { aParkingRequest } from './fixtures';

// The handlers are called directly, without starting the Functions host:
// each test gets its own service and its own data.
function createHandlers(requests: ParkingRequest[] = []) {
  const service = new ParkingRequestService(new InMemoryParkingRequestRepository(requests));
  return createParkingRequestHandlers(service);
}

describe('GET /parking-requests', () => {
  it('responds 200 with the requests inside the data envelope', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1' })]);

    const response = await handlers.list(
      new HttpRequest({ method: 'GET', url: 'http://localhost/api/parking-requests' }),
      new InvocationContext(),
    );

    expect(response).toMatchObject({
      status: 200,
      jsonBody: { data: [{ id: 'parking_1' }] },
    });
  });
});
