import type { ParkingRequest } from '@cargovibe/shared';

const HOUR_IN_MS = 60 * 60 * 1000;

/**
 * Example requests, so the API has something to show right after it starts.
 *
 * Times are relative to `now`, which keeps the data current in every demo.
 * Ids are fixed, so the examples in the documentation keep working after a
 * restart.
 */
export function createSeedRequests(now: Date = new Date()): ParkingRequest[] {
  // Round down to the full hour for readable times.
  const base = new Date(now);
  base.setMinutes(0, 0, 0);
  const hoursFromNow = (hours: number) =>
    new Date(base.getTime() + hours * HOUR_IN_MS).toISOString();

  return [
    {
      id: 'parking_00000000-0000-4000-8000-000000000001',
      driverName: 'Marek Nowak',
      licensePlate: 'WA 4821K',
      truckType: 'semi',
      requestedFrom: hoursFromNow(2),
      requestedUntil: hoursFromNow(14),
      status: 'pending',
      note: 'Arrives late in the evening.',
    },
    {
      id: 'parking_00000000-0000-4000-8000-000000000002',
      driverName: 'Lena Fischer',
      licensePlate: 'HH CV 2040',
      truckType: 'tanker',
      requestedFrom: hoursFromNow(26),
      requestedUntil: hoursFromNow(98),
      status: 'pending',
      note: 'Hazardous load, needs a spot away from the building.',
    },
    {
      id: 'parking_00000000-0000-4000-8000-000000000003',
      driverName: 'Ioana Popescu',
      licensePlate: 'B 77 TRK',
      truckType: 'tanker',
      requestedFrom: hoursFromNow(4),
      requestedUntil: hoursFromNow(16),
      status: 'approved',
      parkingSpotId: 'T-02',
    },
    {
      id: 'parking_00000000-0000-4000-8000-000000000004',
      driverName: 'Pieter de Vries',
      licensePlate: 'BX-LK-91',
      truckType: 'solo',
      requestedFrom: hoursFromNow(-3),
      requestedUntil: hoursFromNow(9),
      status: 'checked_in',
      parkingSpotId: 'A-07',
    },
    {
      id: 'parking_00000000-0000-4000-8000-000000000005',
      driverName: 'Sofia Rossi',
      licensePlate: 'FM 318 ZT',
      truckType: 'semi',
      requestedFrom: hoursFromNow(-30),
      requestedUntil: hoursFromNow(-18),
      status: 'checked_out',
      parkingSpotId: 'B-11',
    },
    {
      id: 'parking_00000000-0000-4000-8000-000000000006',
      driverName: 'Tomás García',
      licensePlate: '4417 LMR',
      truckType: 'semi',
      requestedFrom: hoursFromNow(1),
      requestedUntil: hoursFromNow(5),
      status: 'rejected',
    },
  ];
}
