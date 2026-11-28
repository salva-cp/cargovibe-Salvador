import { describe, expect, it } from 'vitest';

import { createParkingRequestSchema } from '../src/validation/parkingRequestSchemas';

const validBody = {
  driverName: 'Ada Lovelace',
  licensePlate: 'AB 123 CD',
  truckType: 'semi',
  requestedFrom: '2026-12-01T18:00:00Z',
  requestedUntil: '2026-12-02T06:00:00Z',
};

/** The problems found in a body, as "field message" lines. Empty when it is valid. */
function problems(body: unknown): string[] {
  const result = createParkingRequestSchema.safeParse(body);
  if (result.success) return [];
  return result.error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`);
}

describe('createParkingRequestSchema', () => {
  it('accepts a complete request, with or without a note', () => {
    expect(problems(validBody)).toEqual([]);
    expect(problems({ ...validBody, note: 'Arrives late' })).toEqual([]);
  });

  it('trims text and converts times to UTC', () => {
    const result = createParkingRequestSchema.parse({
      ...validBody,
      driverName: '  Ada Lovelace ',
      requestedFrom: '2026-12-01T19:00:00+01:00',
    });

    expect(result).toMatchObject({
      driverName: 'Ada Lovelace',
      requestedFrom: '2026-12-01T18:00:00.000Z',
    });
  });

  it.each(['driverName', 'licensePlate', 'truckType', 'requestedFrom', 'requestedUntil'])(
    'requires %s',
    (field) => {
      const body: Record<string, unknown> = { ...validBody };
      delete body[field];

      expect(problems(body)).toEqual([`${field} is required`]);
    },
  );

  it('rejects text that is only spaces', () => {
    expect(problems({ ...validBody, driverName: '   ' })).toEqual(['driverName must not be empty']);
  });

  it('rejects a truck type outside the accepted list', () => {
    expect(problems({ ...validBody, truckType: 'bus' })).toEqual([
      'truckType must be one of: solo, semi, tanker',
    ]);
  });

  it('rejects a time without a time zone, because the instant would be ambiguous', () => {
    const [problem] = problems({ ...validBody, requestedFrom: '2026-12-01T18:00:00' });

    expect(problem).toMatch(/^requestedFrom must be an ISO 8601 date-time with a time zone/);
  });

  it.each([
    ['equal to', '2026-12-01T18:00:00Z'],
    ['earlier than', '2026-12-01T17:00:00Z'],
  ])('rejects a check-out time %s the check-in time', (_label, requestedUntil) => {
    expect(problems({ ...validBody, requestedUntil })).toEqual([
      'requestedUntil must be later than requestedFrom',
    ]);
  });

  it('compares the two times as instants, not as text', () => {
    // 18:30+02:00 is 16:30 UTC: earlier than 17:00 UTC, although "18:30" sorts after "17:00".
    const body = {
      ...validBody,
      requestedFrom: '2026-12-01T17:00:00Z',
      requestedUntil: '2026-12-01T18:30:00+02:00',
    };

    expect(problems(body)).toEqual(['requestedUntil must be later than requestedFrom']);
  });
});
