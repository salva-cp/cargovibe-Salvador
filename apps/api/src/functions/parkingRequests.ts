import { app, type HttpResponseInit } from '@azure/functions';
import { PARKING_STATUSES } from '@cargovibe/shared';

// Placeholder: proves that the Functions host starts locally and that the
// shared package resolves at runtime. The real implementation (and the
// removal of `meta`) comes with the service and repository layers.
app.http('listParkingRequests', {
  methods: ['GET'],
  route: 'parking-requests',
  // Authentication is out of scope for this case study.
  authLevel: 'anonymous',
  handler: async (): Promise<HttpResponseInit> => {
    return {
      status: 200,
      jsonBody: { data: [], meta: { supportedStatuses: PARKING_STATUSES } },
    };
  },
});
