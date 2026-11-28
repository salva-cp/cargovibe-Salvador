import type { ParkingStatus } from './parkingStatus';
import type { TruckType } from './truckType';

/** A truck driver's request for a parking spot during a time window. */
export interface ParkingRequest {
  /** Unique identifier assigned by the server, for example `parking_<uuid>`. */
  id: string;
  driverName: string;
  licensePlate: string;
  truckType: TruckType;
  /** Requested check-in time: ISO 8601, stored in UTC. */
  requestedFrom: string;
  /** Requested check-out time: ISO 8601, stored in UTC, later than `requestedFrom`. */
  requestedUntil: string;
  status: ParkingStatus;
  /** Assigned parking spot. Set when the request is approved. */
  parkingSpotId?: string;
  /** Optional remarks from whoever created the request. */
  note?: string;
}

/** Body of "create a parking request". The server adds `id` and `status`. */
export interface CreateParkingRequestInput {
  driverName: string;
  licensePlate: string;
  truckType: TruckType;
  requestedFrom: string;
  requestedUntil: string;
  note?: string;
}

/**
 * Body of "update the status of a parking request".
 *
 * It has two possible shapes: approving is the only change that carries extra
 * data (the parking spot being assigned), so there the spot is mandatory.
 */
export type UpdateParkingRequestStatusInput =
  { status: 'approved'; parkingSpotId: string } | { status: Exclude<ParkingStatus, 'approved'> };
