import { randomUUID } from 'node:crypto';

import {
  canTransition,
  type CreateParkingRequestInput,
  type ParkingRequest,
  type UpdateParkingRequestStatusInput,
} from '@cargovibe/shared';

import { InvalidStatusTransitionError, NotFoundError } from '../errors';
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
   * Moves a request to another status.
   *
   * The shared transition map decides whether the change is allowed from the
   * request's current status. A change that is not allowed throws
   * InvalidStatusTransitionError and leaves the stored request untouched.
   */
  async updateStatus(id: string, input: UpdateParkingRequestStatusInput): Promise<ParkingRequest> {
    const request = await this.get(id);

    if (!canTransition(request.status, input.status)) {
      throw new InvalidStatusTransitionError(request.status, input.status);
    }

    const updated: ParkingRequest = { ...request, status: input.status };
    if (input.status === 'approved') {
      // Approving is the moment the spot is assigned; later changes keep it.
      updated.parkingSpotId = input.parkingSpotId;
    }

    await this.repository.save(updated);
    return updated;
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
