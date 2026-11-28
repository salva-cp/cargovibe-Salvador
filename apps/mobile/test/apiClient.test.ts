import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError, apiRequest } from '../src/api/client';

// The real config reads the platform from react-native, which only exists
// inside the app. The client just needs a base URL.
vi.mock('../src/api/config', () => ({ API_BASE_URL: 'http://api.test' }));

/** Makes the next `fetch` answer with this status and body. */
function respondWith(status: number, body: string) {
  const fetchMock = vi.fn(async () => new Response(body, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiRequest', () => {
  it('returns the content of data', async () => {
    const fetchMock = respondWith(200, JSON.stringify({ data: [{ id: 'parking_1' }] }));

    await expect(apiRequest('/parking-requests')).resolves.toEqual([{ id: 'parking_1' }]);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://api.test/parking-requests',
      expect.objectContaining({ method: 'GET' }),
    );
  });

  it('sends the body as JSON', async () => {
    const fetchMock = respondWith(200, JSON.stringify({ data: { id: 'parking_1' } }));

    await apiRequest('/parking-requests/parking_1/status', {
      method: 'PATCH',
      body: { status: 'rejected' },
    });

    expect(fetchMock).toHaveBeenCalledWith('http://api.test/parking-requests/parking_1/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: '{"status":"rejected"}',
    });
  });

  it('turns an API error into an ApiError with the same code, message and details', async () => {
    const details = [{ field: 'parkingSpotId', message: 'is required' }];
    respondWith(
      400,
      JSON.stringify({
        error: { code: 'VALIDATION_ERROR', message: 'The request body is not valid', details },
      }),
    );

    const request = apiRequest('/parking-requests/parking_1/status', {
      method: 'PATCH',
      body: { status: 'approved' },
    });

    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      message: 'The request body is not valid',
      details,
    });
  });

  it('reports a network error when no response arrives', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      }),
    );

    await expect(apiRequest('/parking-requests')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('reports an unexpected response when the body is not in the API format', async () => {
    respondWith(502, '<html>Bad gateway</html>');

    await expect(apiRequest('/parking-requests')).rejects.toMatchObject({
      code: 'UNEXPECTED_RESPONSE',
      message: 'The server sent an unexpected response (HTTP 502).',
    });
  });
});
