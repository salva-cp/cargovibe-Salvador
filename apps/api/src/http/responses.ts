import type { HttpResponseInit } from '@azure/functions';
import type { ApiSuccessResponse } from '@cargovibe/shared';

/** 200 OK, with the payload wrapped in the `{ data }` envelope. */
export function ok<T>(data: T): HttpResponseInit {
  const body: ApiSuccessResponse<T> = { data };
  return { status: 200, jsonBody: body };
}
