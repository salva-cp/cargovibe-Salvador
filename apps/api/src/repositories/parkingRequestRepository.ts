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

  /** The request with that id, or `undefined` when there is none. */
  findById(id: string): Promise<ParkingRequest | undefined>;

  /** Stores the request, replacing the one with the same id if there is one. */
  save(request: ParkingRequest): Promise<void>;

  /** Removes the request. Resolves to `false` when there was nothing to remove. */
  delete(id: string): Promise<boolean>;
}
