import { app } from '@azure/functions';

import { parkingRequestService } from '../dependencies';
import { createParkingRequestHandlers } from '../http/parkingRequestHandlers';

// Route table: this file only tells Azure Functions which handler answers
// which method and route. Authentication is out of scope for the case study,
// so every function is anonymous.
const handlers = createParkingRequestHandlers(parkingRequestService);

app.http('listParkingRequests', {
  methods: ['GET'],
  route: 'parking-requests',
  authLevel: 'anonymous',
  handler: handlers.list,
});

app.http('createParkingRequest', {
  methods: ['POST'],
  route: 'parking-requests',
  authLevel: 'anonymous',
  handler: handlers.create,
});

app.http('getParkingRequest', {
  methods: ['GET'],
  route: 'parking-requests/{id}',
  authLevel: 'anonymous',
  handler: handlers.get,
});

app.http('updateParkingRequestStatus', {
  methods: ['PATCH'],
  route: 'parking-requests/{id}/status',
  authLevel: 'anonymous',
  handler: handlers.updateStatus,
});

app.http('deleteParkingRequest', {
  methods: ['DELETE'],
  route: 'parking-requests/{id}',
  authLevel: 'anonymous',
  handler: handlers.remove,
});
