import type { HttpHandler, HttpRequest } from '@azure/functions';

import type { ParkingRequestService } from '../services/parkingRequestService';
import { withErrorHandling } from './errorHandling';
import { noContent, ok } from './responses';

/**
 * HTTP handlers for parking requests. Their only job is translation: read
 * the HTTP request, call the service, turn the result into an HTTP response.
 *
 * The service is passed in instead of imported, so tests can build handlers
 * around a service with its own data.
 */
export function createParkingRequestHandlers(service: ParkingRequestService) {
  const list: HttpHandler = async () => ok(await service.list());

  const get: HttpHandler = async (request) => ok(await service.get(routeParam(request, 'id')));

  const remove: HttpHandler = async (request) => {
    await service.delete(routeParam(request, 'id'));
    return noContent();
  };

  return {
    list: withErrorHandling(list),
    get: withErrorHandling(get),
    remove: withErrorHandling(remove),
  };
}

/** A value taken from the route, such as the `{id}` in `parking-requests/{id}`. */
function routeParam(request: HttpRequest, name: string): string {
  const value = request.params[name];
  // The route guarantees the parameter, so a missing one is a wiring bug.
  if (!value) throw new Error(`Route parameter '${name}' is missing`);
  return value;
}
