import type { ParkingRequest } from '@cargovibe/shared';

import type { ParkingRequestRepository } from './parkingRequestRepository';

/**
 * Keeps the requests in a Map inside the process. Enough for the case study:
 * the data lives as long as the Functions host and is lost when it restarts.
 */
export class InMemoryParkingRequestRepository implements ParkingRequestRepository {
  private readonly requests = new Map<string, ParkingRequest>();

  constructor(initialRequests: readonly ParkingRequest[] = []) {
    for (const request of initialRequests) {
      this.requests.set(request.id, { ...request });
    }
  }

  async findAll(): Promise<ParkingRequest[]> {
    // Hand out copies, so callers cannot change stored data by accident.
    return [...this.requests.values()].map((request) => ({ ...request }));
  }
}
