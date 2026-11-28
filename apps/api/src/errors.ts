import {
  getAllowedTransitions,
  type ApiErrorCode,
  type ApiFieldError,
  type ParkingStatus,
} from '@cargovibe/shared';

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

  constructor(
    message: string,
    /** Field-by-field problems, when the error is about the request's content. */
    readonly details?: ApiFieldError[],
  ) {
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

export class ValidationError extends AppError {
  readonly code = 'VALIDATION_ERROR';
}

export class InvalidStatusTransitionError extends AppError {
  readonly code = 'INVALID_STATUS_TRANSITION';

  constructor(from: ParkingStatus, to: ParkingStatus) {
    const allowed = getAllowedTransitions(from);
    const hint =
      allowed.length > 0
        ? `From '${from}' it can only change to: ${allowed.join(', ')}.`
        : `'${from}' is a final status.`;

    super(`Cannot change the status from '${from}' to '${to}'. ${hint}`);
  }
}
