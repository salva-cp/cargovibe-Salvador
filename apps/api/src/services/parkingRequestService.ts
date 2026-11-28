import { randomUUID } from 'node:crypto';

import type { CreateParkingRequestInput, ParkingRequest } from '@cargovibe/shared';

import { NotFoundError } from '../errors';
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

  /** One request by id. Throws NotFoundError when it does not exist. */
  async get(id: string): Promise<ParkingRequest> {
    const request = await this.repository.findById(id);
    if (!request) throw new NotFoundError(id);
    return request;
  }

  /**
   * Creates a request from data that has already been validated.
   * The server, never the client, decides the id and the initial status.
   */
  async create(input: CreateParkingRequestInput): Promise<ParkingRequest> {
    const request: ParkingRequest = {
      id: `parking_${randomUUID()}`,
      driverName: input.driverName,
      licensePlate: input.licensePlate,
      truckType: input.truckType,
      requestedFrom: input.requestedFrom,
      requestedUntil: input.requestedUntil,
      status: 'pending',
      note: input.note,
    };
    await this.repository.save(request);
    return request;
  }

  /**
   * Removes a request. Throws NotFoundError when it does not exist.
   * The case study sets no restriction, so a request can be deleted in any status.
   */
  async delete(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) throw new NotFoundError(id);
  }
}
