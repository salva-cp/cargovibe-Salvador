import type { ParkingRequest } from '@cargovibe/shared';

import { apiRequest } from './client';

// One function per API operation the app uses. The rest of the app calls
// these and never builds a URL itself.

export function fetchParkingRequests(): Promise<ParkingRequest[]> {
  return apiRequest<ParkingRequest[]>('/parking-requests');
}

export function fetchParkingRequest(id: string): Promise<ParkingRequest> {
  // The id can come from the address bar of a browser, so it is escaped.
  return apiRequest<ParkingRequest>(`/parking-requests/${encodeURIComponent(id)}`);
}
