import type { UpdateParkingRequestStatusInput } from '@cargovibe/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ApiError } from '@/api/client';
import { updateParkingRequestStatus } from '@/api/parkingRequests';

import { parkingRequestKeys } from './queryKeys';

/**
 * Changes the status of one request and keeps the cached data in step.
 *
 * Nothing changes on screen until the API has answered. The server owns the
 * transition rules and somebody else may have changed the request meanwhile,
 * so the app shows a new status only once it is real.
 */
export function useUpdateStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateParkingRequestStatusInput) => updateParkingRequestStatus(id, input),

    onSuccess: (updatedRequest) => {
      // The API answers with the updated request: the detail shows it at once,
      // and the list is marked as outdated so it is fetched again.
      queryClient.setQueryData(parkingRequestKeys.detail(id), updatedRequest);
      void queryClient.invalidateQueries({ queryKey: parkingRequestKeys.list });
    },

    onError: (error) => {
      // A 409 or a 404 means the copy on screen is out of date: somebody else
      // changed or deleted the request. Everything is fetched again.
      const isOutOfDate =
        error instanceof ApiError &&
        (error.code === 'INVALID_STATUS_TRANSITION' || error.code === 'NOT_FOUND');
      if (isOutOfDate) {
        void queryClient.invalidateQueries({ queryKey: parkingRequestKeys.all });
      }
    },
  });
}
