import type { HttpHandler } from '@azure/functions';

import type { ParkingRequestService } from '../services/parkingRequestService';
import { ok } from './responses';

/**
 * HTTP handlers for parking requests. Their only job is translation: read
 * the HTTP request, call the service, turn the result into an HTTP response.
 *
 * The service is passed in instead of imported, so tests can build handlers
 * around a service with its own data.
 */
export function createParkingRequestHandlers(service: ParkingRequestService) {
  const list: HttpHandler = async () => ok(await service.list());

  return { list };
}
