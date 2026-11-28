import type { ApiErrorCode } from '@cargovibe/shared';

/**
 * An error the API knows how to explain to the client. The service throws
 * these, and the HTTP layer turns them into responses in a single place.
 *
 * Anything else that gets thrown is treated as a bug and reported as a
 * generic 500, without leaking internal details.
 */
export abstract class AppError extends Error {
  /** Stable code sent to the client. */
  abstract readonly code: ApiErrorCode;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';

  constructor(id: string) {
    super(`Parking request '${id}' was not found`);
  }
}
