import {
  PARKING_SPOT_ID_MAX_LENGTH,
  PARKING_STATUSES,
  TRUCK_TYPES,
  type CreateParkingRequestInput,
  type UpdateParkingRequestStatusInput,
} from '@cargovibe/shared';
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

/**
 * Body of "update the status of a parking request".
 *
 * The two accepted shapes mirror the shared type: approving must carry the
 * parking spot, and no other status change may carry one.
 *
 * This only checks that the body is well formed. Whether the change is
 * allowed from the request's current status depends on stored data, so that
 * rule lives in the service.
 */
export const updateParkingRequestStatusSchema: z.ZodType<UpdateParkingRequestStatusInput> =
  z.discriminatedUnion(
    'status',
    [
      z.strictObject({
        status: z.literal('approved'),
        parkingSpotId: requiredText(PARKING_SPOT_ID_MAX_LENGTH),
      }),
      z.strictObject({ status: z.enum(PARKING_STATUSES).exclude(['approved']) }),
    ],
    {
      error: (issue) =>
        issue.code === 'invalid_union'
          ? `must be one of: ${PARKING_STATUSES.join(', ')}`
          : 'must be a JSON object',
    },
  );
