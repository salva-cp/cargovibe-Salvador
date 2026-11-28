import { TRUCK_TYPES, type CreateParkingRequestInput } from '@cargovibe/shared';
import { z } from 'zod';

// Messages are written to read well right after the field name:
// "driverName is required", "truckType must be one of: ...".

/** A required piece of text: trimmed, not empty, with a maximum length. */
function requiredText(maxLength: number) {
  return z
    .string({ error: (issue) => (issue.input === undefined ? 'is required' : 'must be a string') })
    .trim()
    .min(1, { error: 'must not be empty' })
    .max(maxLength, { error: `must be at most ${maxLength} characters long` });
}

/**
 * A date-time in ISO 8601 with an explicit time zone ("Z" or an offset), so
 * there is no doubt about the instant it refers to. It is normalised to UTC.
 */
const dateTime = z.iso
  .datetime({
    offset: true,
    error: (issue) =>
      issue.input === undefined
        ? 'is required'
        : 'must be an ISO 8601 date-time with a time zone, for example 2026-12-01T18:00:00Z',
  })
  .transform((value) => new Date(value).toISOString());

/**
 * Body of "create a parking request".
 *
 * The object is strict: unknown fields are rejected instead of ignored, so a
 * client that tries to set `id` or `status` finds out immediately. The type
 * annotation ties the schema to the shared contract: if they drift apart,
 * this file stops compiling.
 */
export const createParkingRequestSchema: z.ZodType<CreateParkingRequestInput> = z
  .strictObject(
    {
      driverName: requiredText(100),
      licensePlate: requiredText(20),
      truckType: z.enum(TRUCK_TYPES, {
        error: (issue) =>
          issue.input === undefined ? 'is required' : `must be one of: ${TRUCK_TYPES.join(', ')}`,
      }),
      requestedFrom: dateTime,
      requestedUntil: dateTime,
      note: z
        .string({ error: 'must be a string' })
        .trim()
        .max(500, { error: 'must be at most 500 characters long' })
        .optional(),
    },
    { error: 'must be a JSON object' },
  )
  .refine((input) => Date.parse(input.requestedUntil) > Date.parse(input.requestedFrom), {
    path: ['requestedUntil'],
    error: 'must be later than requestedFrom',
  });
