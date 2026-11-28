import { useQuery } from '@tanstack/react-query';

import { fetchParkingRequests } from '@/api/parkingRequests';

import { parkingRequestKeys } from './queryKeys';

/**
 * All parking requests, in the order the API returns them (earliest check-in
 * first). The result says whether the data is loading, failed or ready, and
 * carries `refetch` to ask the API again.
 */
export function useParkingRequests() {
  return useQuery({
    queryKey: parkingRequestKeys.list,
    queryFn: fetchParkingRequests,
  });
}
