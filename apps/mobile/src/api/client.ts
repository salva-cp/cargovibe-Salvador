import type {
  ApiErrorCode,
  ApiErrorResponse,
  ApiFieldError,
  ApiSuccessResponse,
} from '@cargovibe/shared';

import { API_BASE_URL } from './config';

/**
 * The codes the API sends, plus two for failures only the client can see:
 * no answer at all, or an answer that does not follow the API's format.
 */
export type ApiClientErrorCode = ApiErrorCode | 'NETWORK_ERROR' | 'UNEXPECTED_RESPONSE';

/**
 * The only error `apiRequest` throws. Screens branch on `code` when they need
 * to react differently, and can always show `message` to the user.
 */
export class ApiError extends Error {
  constructor(
    readonly code: ApiClientErrorCode,
    message: string,
    readonly details?: ApiFieldError[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiRequestOptions {
  method?: 'GET' | 'PATCH';
  /** Sent as JSON. */
  body?: unknown;
}

/**
 * Calls the API and returns the content of `data`, or throws an `ApiError`.
 *
 * `T` is what the caller expects to receive. It is not checked at run time:
 * the app trusts the API to honour the types both import from the shared package.
 */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body }: ApiRequestOptions = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch only fails when no response arrived: the server is down or
    // unreachable. An HTTP error such as a 404 is still a response.
    throw new ApiError(
      'NETWORK_ERROR',
      'Could not reach the server. Check your connection and try again.',
    );
  }

  // A body that is not JSON (an empty 502 from a proxy, say) becomes undefined.
  const payload = (await response.json().catch(() => undefined)) as
    Partial<ApiSuccessResponse<T> & ApiErrorResponse> | undefined;

  if (response.ok && payload?.data !== undefined) {
    return payload.data;
  }
  if (payload?.error) {
    throw new ApiError(payload.error.code, payload.error.message, payload.error.details);
  }
  throw new ApiError(
    'UNEXPECTED_RESPONSE',
    `The server sent an unexpected response (HTTP ${response.status}).`,
  );
}
