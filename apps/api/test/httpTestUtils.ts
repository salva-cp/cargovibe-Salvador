import { HttpRequest, InvocationContext, type HttpMethod } from '@azure/functions';

interface TestRequestOptions {
  method: HttpMethod;
  /** Route parameters, for example `{ id: 'parking_1' }`. */
  params?: Record<string, string>;
  /** JSON body. It is sent as text, the way a real client sends it. */
  body?: unknown;
  /** Body sent exactly as written, to simulate a client sending broken JSON. */
  rawBody?: string;
}

/** Builds the request object a handler receives, without starting the Functions host. */
export function testRequest({ method, params, body, rawBody }: TestRequestOptions): HttpRequest {
  const text = rawBody ?? (body === undefined ? undefined : JSON.stringify(body));

  return new HttpRequest({
    method,
    url: 'http://localhost/api/parking-requests',
    params,
    ...(text === undefined
      ? {}
      : { body: { string: text }, headers: { 'content-type': 'application/json' } }),
  });
}

/** The second argument every handler receives (logging, invocation id, ...). */
export function testContext(): InvocationContext {
  return new InvocationContext();
}
