import type { ParkingRequest } from '@cargovibe/shared';
import { describe, expect, it } from 'vitest';

import { createParkingRequestHandlers } from '../src/http/parkingRequestHandlers';
import { InMemoryParkingRequestRepository } from '../src/repositories/inMemoryParkingRequestRepository';
import { ParkingRequestService } from '../src/services/parkingRequestService';
import { aParkingRequest } from './fixtures';
import { testContext, testRequest } from './httpTestUtils';

// The handlers are called directly, without starting the Functions host:
// each test gets its own service and its own data.
function createHandlers(requests: ParkingRequest[] = []) {
  const service = new ParkingRequestService(new InMemoryParkingRequestRepository(requests));
  return createParkingRequestHandlers(service);
}

describe('GET /parking-requests', () => {
  it('responds 200 with the requests inside the data envelope', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1' })]);

    const response = await handlers.list(testRequest({ method: 'GET' }), testContext());

    expect(response).toMatchObject({
      status: 200,
      jsonBody: { data: [{ id: 'parking_1' }] },
    });
  });
});

describe('GET /parking-requests/{id}', () => {
  it('responds 200 with the request', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', driverName: 'Ada' })]);

    const response = await handlers.get(
      testRequest({ method: 'GET', params: { id: 'parking_1' } }),
      testContext(),
    );

    expect(response).toMatchObject({
      status: 200,
      jsonBody: { data: { id: 'parking_1', driverName: 'Ada' } },
    });
  });

  it('responds 404 in the shared error shape when the id is unknown', async () => {
    const handlers = createHandlers();

    const response = await handlers.get(
      testRequest({ method: 'GET', params: { id: 'parking_missing' } }),
      testContext(),
    );

    expect(response).toEqual({
      status: 404,
      jsonBody: {
        error: {
          code: 'NOT_FOUND',
          message: "Parking request 'parking_missing' was not found",
        },
      },
    });
  });
});

describe('DELETE /parking-requests/{id}', () => {
  it('responds 204, and the request is gone afterwards', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1' })]);

    const deleted = await handlers.remove(
      testRequest({ method: 'DELETE', params: { id: 'parking_1' } }),
      testContext(),
    );
    const afterwards = await handlers.get(
      testRequest({ method: 'GET', params: { id: 'parking_1' } }),
      testContext(),
    );

    expect(deleted).toEqual({ status: 204 });
    expect(afterwards).toMatchObject({ status: 404 });
  });

  it('responds 404 when the id is unknown', async () => {
    const handlers = createHandlers();

    const response = await handlers.remove(
      testRequest({ method: 'DELETE', params: { id: 'parking_missing' } }),
      testContext(),
    );

    expect(response).toMatchObject({
      status: 404,
      jsonBody: { error: { code: 'NOT_FOUND' } },
    });
  });
});
