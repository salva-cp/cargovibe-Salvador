import type { ParkingRequest } from '@cargovibe/shared';
import { describe, expect, it } from 'vitest';

import { NotFoundError } from '../src/errors';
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

describe('ParkingRequestService.get', () => {
  it('returns the request with that id', async () => {
    const service = createService([
      aParkingRequest({ id: 'parking_1', driverName: 'Ada' }),
      aParkingRequest({ id: 'parking_2', driverName: 'Grace' }),
    ]);

    expect(await service.get('parking_2')).toMatchObject({ driverName: 'Grace' });
  });

  it('throws NotFoundError when no request has that id', async () => {
    await expect(createService().get('parking_missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe('ParkingRequestService.create', () => {
  it('assigns the id and starts the request as pending', async () => {
    const service = createService();

    const created = await service.create({
      driverName: 'Ada Lovelace',
      licensePlate: 'AB 123 CD',
      truckType: 'tanker',
      requestedFrom: '2026-12-01T18:00:00.000Z',
      requestedUntil: '2026-12-02T06:00:00.000Z',
    });

    expect(created.id).toMatch(/^parking_[0-9a-f-]{36}$/);
    expect(created.status).toBe('pending');
    expect(await service.get(created.id)).toEqual(created);
  });

  it('gives every request its own id', async () => {
    const service = createService();
    const input = {
      driverName: 'Ada Lovelace',
      licensePlate: 'AB 123 CD',
      truckType: 'tanker',
      requestedFrom: '2026-12-01T18:00:00.000Z',
      requestedUntil: '2026-12-02T06:00:00.000Z',
    } as const;

    const first = await service.create(input);
    const second = await service.create(input);

    expect(second.id).not.toBe(first.id);
  });
});

describe('ParkingRequestService.delete', () => {
  it('removes only the request with that id', async () => {
    const service = createService([
      aParkingRequest({ id: 'parking_1' }),
      aParkingRequest({ id: 'parking_2' }),
    ]);

    await service.delete('parking_1');

    expect((await service.list()).map((request) => request.id)).toEqual(['parking_2']);
  });

  it('throws NotFoundError when no request has that id', async () => {
    await expect(createService().delete('parking_missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});
