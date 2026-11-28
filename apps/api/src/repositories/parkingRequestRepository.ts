import type { ParkingRequest } from '@cargovibe/shared';

/**
 * Data access for parking requests.
 *
 * The rest of the API depends on this interface, not on a concrete storage,
 * so the in-memory store can later be replaced (Cosmos DB, SQL, ...) without
 * touching the business rules or the HTTP handlers. The methods return
 * promises because any real storage is asynchronous.
 */
export interface ParkingRequestRepository {
  findAll(): Promise<ParkingRequest[]>;
}
