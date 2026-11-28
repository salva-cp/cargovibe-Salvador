import type { HttpResponseInit } from '@azure/functions';
import type {
  ApiErrorCode,
  ApiErrorResponse,
  ApiFieldError,
  ApiSuccessResponse,
} from '@cargovibe/shared';

/** 200 OK, with the payload wrapped in the `{ data }` envelope. */
export function ok<T>(data: T): HttpResponseInit {
  const body: ApiSuccessResponse<T> = { data };
  return { status: 200, jsonBody: body };
}

/** 201 Created, with the new resource and a Location header pointing to it. */
export function created<T>(data: T, location: string): HttpResponseInit {
  const body: ApiSuccessResponse<T> = { data };
  return { status: 201, headers: { Location: location }, jsonBody: body };
}

/** 204 No Content: the operation worked and there is nothing to send back. */
export function noContent(): HttpResponseInit {
  return { status: 204 };
}

// The one place where error codes become HTTP status codes. `Record` makes
// the compiler require a status for every code.
const HTTP_STATUS_BY_ERROR_CODE: Record<ApiErrorCode, number> = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  INVALID_STATUS_TRANSITION: 409,
  INTERNAL_ERROR: 500,
};

/** An error response in the `{ error }` shape shared with the app. */
export function errorResponse(
  code: ApiErrorCode,
  message: string,
  details?: ApiFieldError[],
): HttpResponseInit {
  const body: ApiErrorResponse = { error: { code, message, details } };
  return { status: HTTP_STATUS_BY_ERROR_CODE[code], jsonBody: body };
}
