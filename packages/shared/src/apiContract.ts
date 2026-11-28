/** Every successful response wraps its payload in `data`. */
export interface ApiSuccessResponse<T> {
  data: T;
}

/** Stable, machine-readable error codes: clients branch on these, not on the message. */
export type ApiErrorCode =
  'VALIDATION_ERROR' | 'NOT_FOUND' | 'INVALID_STATUS_TRANSITION' | 'INTERNAL_ERROR';

/** One problem with one field of the request. */
export interface ApiFieldError {
  field: string;
  message: string;
}

/** Every failed response has this shape. */
export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode;
    /** Human-readable explanation, safe to show to the user. */
    message: string;
    /** Only for VALIDATION_ERROR: which fields failed and why. */
    details?: ApiFieldError[];
  };
}
