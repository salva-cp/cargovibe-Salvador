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

describe('POST /parking-requests', () => {
  const validBody = {
    driverName: 'Ada Lovelace',
    licensePlate: 'AB 123 CD',
    truckType: 'semi',
    requestedFrom: '2026-12-01T18:00:00Z',
    requestedUntil: '2026-12-02T06:00:00Z',
  };

  it('responds 201 with the new pending request and where to find it', async () => {
    const handlers = createHandlers();

    const response = await handlers.create(
      testRequest({ method: 'POST', body: validBody }),
      testContext(),
    );

    expect(response).toMatchObject({
      status: 201,
      jsonBody: {
        data: {
          id: expect.stringMatching(/^parking_[0-9a-f-]{36}$/),
          driverName: 'Ada Lovelace',
          status: 'pending',
        },
      },
      headers: {
        Location: expect.stringMatching(
          /^http:\/\/localhost\/api\/parking-requests\/parking_[0-9a-f-]{36}$/,
        ),
      },
    });
  });

  it('stores the request, so it can be listed afterwards', async () => {
    const handlers = createHandlers();

    await handlers.create(testRequest({ method: 'POST', body: validBody }), testContext());
    const list = await handlers.list(testRequest({ method: 'GET' }), testContext());

    expect(list).toMatchObject({ jsonBody: { data: [{ driverName: 'Ada Lovelace' }] } });
  });

  it('responds 400 naming every field that is wrong', async () => {
    const handlers = createHandlers();
    const { driverName: _omitted, ...withoutDriver } = validBody;

    const response = await handlers.create(
      testRequest({ method: 'POST', body: { ...withoutDriver, truckType: 'bus' } }),
      testContext(),
    );

    expect(response).toEqual({
      status: 400,
      jsonBody: {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'The request body is not valid',
          details: [
            { field: 'driverName', message: 'is required' },
            { field: 'truckType', message: 'must be one of: solo, semi, tanker' },
          ],
        },
      },
    });
  });

  it('responds 400 when the client tries to set fields the server owns', async () => {
    const handlers = createHandlers();

    const response = await handlers.create(
      testRequest({ method: 'POST', body: { ...validBody, status: 'approved' } }),
      testContext(),
    );

    expect(response).toMatchObject({
      status: 400,
      jsonBody: {
        error: { details: [{ field: 'status', message: 'is not an accepted field' }] },
      },
    });
  });

  it('responds 400 when the body is not valid JSON', async () => {
    const handlers = createHandlers();

    const response = await handlers.create(
      testRequest({ method: 'POST', rawBody: '{ "driverName": ' }),
      testContext(),
    );

    expect(response).toMatchObject({
      status: 400,
      jsonBody: {
        error: { code: 'VALIDATION_ERROR', message: 'The request body must be valid JSON' },
      },
    });
  });
});

describe('PATCH /parking-requests/{id}/status', () => {
  function patchStatus(
    handlers: ReturnType<typeof createHandlers>,
    id: string,
    body: Record<string, unknown>,
  ) {
    return handlers.updateStatus(
      testRequest({ method: 'PATCH', params: { id }, body }),
      testContext(),
    );
  }

  it('responds 200 with the updated request when the change is allowed', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', status: 'pending' })]);

    const response = await patchStatus(handlers, 'parking_1', {
      status: 'approved',
      parkingSpotId: 'A-12',
    });

    expect(response).toMatchObject({
      status: 200,
      jsonBody: { data: { id: 'parking_1', status: 'approved', parkingSpotId: 'A-12' } },
    });
  });

  it('responds 409 when the change is not allowed from the current status', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', status: 'pending' })]);

    const response = await patchStatus(handlers, 'parking_1', { status: 'checked_out' });

    expect(response).toEqual({
      status: 409,
      jsonBody: {
        error: {
          code: 'INVALID_STATUS_TRANSITION',
          message:
            "Cannot change the status from 'pending' to 'checked_out'. " +
            "From 'pending' it can only change to: approved, rejected.",
        },
      },
    });
  });

  it('responds 409 to any change once the request is in a final status', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', status: 'checked_out' })]);

    const response = await patchStatus(handlers, 'parking_1', {
      status: 'approved',
      parkingSpotId: 'A-12',
    });

    expect(response).toMatchObject({
      status: 409,
      jsonBody: { error: { code: 'INVALID_STATUS_TRANSITION' } },
    });
  });

  it('responds 400 when approving without a parking spot', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', status: 'pending' })]);

    const response = await patchStatus(handlers, 'parking_1', { status: 'approved' });

    expect(response).toMatchObject({
      status: 400,
      jsonBody: {
        error: {
          code: 'VALIDATION_ERROR',
          details: [{ field: 'parkingSpotId', message: 'is required' }],
        },
      },
    });
  });

  it('responds 400 when a parking spot is sent with any other status change', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', status: 'pending' })]);

    const response = await patchStatus(handlers, 'parking_1', {
      status: 'rejected',
      parkingSpotId: 'A-12',
    });

    expect(response).toMatchObject({
      status: 400,
      jsonBody: {
        error: { details: [{ field: 'parkingSpotId', message: 'is not an accepted field' }] },
      },
    });
  });

  it('responds 400 for a status that does not exist', async () => {
    const handlers = createHandlers([aParkingRequest({ id: 'parking_1', status: 'pending' })]);

    const response = await patchStatus(handlers, 'parking_1', { status: 'flying' });

    expect(response).toMatchObject({
      status: 400,
      jsonBody: {
        error: {
          details: [
            {
              field: 'status',
              message: 'must be one of: pending, approved, rejected, checked_in, checked_out',
            },
          ],
        },
      },
    });
  });

  it('responds 404 when the id is unknown', async () => {
    const response = await patchStatus(createHandlers(), 'parking_missing', {
      status: 'rejected',
    });

    expect(response).toMatchObject({ status: 404, jsonBody: { error: { code: 'NOT_FOUND' } } });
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
