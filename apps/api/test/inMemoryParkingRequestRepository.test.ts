import { describe, expect, it } from 'vitest';

import { InMemoryParkingRequestRepository } from '../src/repositories/inMemoryParkingRequestRepository';
import { aParkingRequest } from './fixtures';

describe('InMemoryParkingRequestRepository', () => {
  it('does not let callers change stored data through the objects it returns', async () => {
    const repository = new InMemoryParkingRequestRepository([
      aParkingRequest({ status: 'pending' }),
    ]);

    for (const request of await repository.findAll()) {
      request.status = 'approved';
    }

    const stored = await repository.findAll();
    expect(stored.map((request) => request.status)).toEqual(['pending']);
  });

  it('does not keep a reference to the objects it was created with', async () => {
    const original = aParkingRequest({ status: 'pending' });
    const repository = new InMemoryParkingRequestRepository([original]);

    original.status = 'rejected';

    const stored = await repository.findAll();
    expect(stored.map((request) => request.status)).toEqual(['pending']);
  });
});
