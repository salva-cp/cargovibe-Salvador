import type { HttpHandler } from '@azure/functions';

import { AppError } from '../errors';
import { errorResponse } from './responses';

/**
 * Wraps a handler so that every error becomes a well-formed response.
 *
 * - An AppError is something we expected (not found, invalid input, ...):
 *   its code and message go to the client.
 * - Anything else is a bug: the details are logged for us, and the client
 *   only gets a generic message.
 */
export function withErrorHandling(handler: HttpHandler): HttpHandler {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof AppError) {
        return errorResponse(error.code, error.message, error.details);
      }

      context.error('Unhandled error while processing the request', error);
      return errorResponse('INTERNAL_ERROR', 'An unexpected error occurred');
    }
  };
}
