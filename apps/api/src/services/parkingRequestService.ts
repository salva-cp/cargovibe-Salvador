import type { ParkingRequest } from '@cargovibe/shared';

import type { ParkingRequestRepository } from '../repositories/parkingRequestRepository';

/**
 * Business rules for parking requests. It knows nothing about HTTP and
 * nothing about how the data is stored.
 */
export class ParkingRequestService {
  constructor(private readonly repository: ParkingRequestRepository) {}

  /** All requests, earliest requested check-in first. */
  async list(): Promise<ParkingRequest[]> {
    const requests = await this.repository.findAll();
    return requests.sort((a, b) => Date.parse(a.requestedFrom) - Date.parse(b.requestedFrom));
  }
}
