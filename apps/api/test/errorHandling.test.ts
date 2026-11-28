import { describe, expect, it, vi } from 'vitest';

import { withErrorHandling } from '../src/http/errorHandling';
import { testContext, testRequest } from './httpTestUtils';

describe('withErrorHandling', () => {
  it('hides the details of an unexpected error from the client and logs them', async () => {
    const context = testContext();
    const log = vi.spyOn(context, 'error').mockImplementation(() => {});
    const failing = withErrorHandling(async () => {
      throw new Error('database password is hunter2');
    });

    const response = await failing(testRequest({ method: 'GET' }), context);

    expect(response).toEqual({
      status: 500,
      jsonBody: {
        error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
      },
    });
    expect(log).toHaveBeenCalledOnce();
  });
});
