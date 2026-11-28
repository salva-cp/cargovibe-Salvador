import { InMemoryParkingRequestRepository } from './repositories/inMemoryParkingRequestRepository';
import { createSeedRequests } from './repositories/seedData';
import { ParkingRequestService } from './services/parkingRequestService';

// Composition root: the one place that decides which implementations are used.
// Swapping the storage means changing the line that creates the repository.
//
// These objects are created once per Functions worker process. That is what
// keeps the in-memory data alive between requests.
const seedRequests = process.env.SEED_DATA === 'false' ? [] : createSeedRequests();
const repository = new InMemoryParkingRequestRepository(seedRequests);

export const parkingRequestService = new ParkingRequestService(repository);
