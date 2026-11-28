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

  async findById(id: string): Promise<ParkingRequest | undefined> {
    const request = this.requests.get(id);
    return request ? { ...request } : undefined;
  }

  async save(request: ParkingRequest): Promise<void> {
    this.requests.set(request.id, { ...request });
  }

  async delete(id: string): Promise<boolean> {
    return this.requests.delete(id);
  }
}
