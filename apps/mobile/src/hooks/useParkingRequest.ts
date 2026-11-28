import { useQuery } from '@tanstack/react-query';

import { fetchParkingRequest } from '@/api/parkingRequests';

import { parkingRequestKeys } from './queryKeys';

/** One parking request, asked to the API again every time a screen opens it. */
export function useParkingRequest(id: string) {
  return useQuery({
    queryKey: parkingRequestKeys.detail(id),
    queryFn: () => fetchParkingRequest(id),
  });
}
