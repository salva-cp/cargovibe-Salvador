import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './client';

// TanStack Query keeps what the API returned in a cache and tracks, for every
// request, whether it is loading, failed or has data. This object is that
// cache; the root layout shares it with every screen.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry once, and only when no answer arrived (a network hiccup). If the
      // server did answer, a 404 for example, asking again changes nothing.
      retry: (failureCount, error) =>
        failureCount < 1 && error instanceof ApiError && error.code === 'NETWORK_ERROR',
    },
  },
});
