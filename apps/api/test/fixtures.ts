import type { ParkingRequest } from '@cargovibe/shared';

/** A valid parking request for tests. Pass only the fields a test cares about. */
export function aParkingRequest(overrides: Partial<ParkingRequest> = {}): ParkingRequest {
  return {
    id: 'parking_test',
    driverName: 'Test Driver',
    licensePlate: 'TEST 001',
    truckType: 'semi',
    requestedFrom: '2026-12-01T08:00:00.000Z',
    requestedUntil: '2026-12-01T18:00:00.000Z',
    status: 'pending',
    ...overrides,
  };
}
