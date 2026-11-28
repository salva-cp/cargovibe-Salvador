/**
 * Truck types the system accepts.
 *
 * The case study names these three as examples. Treating them as a closed
 * list is an assumption: it keeps validation strict and is easy to extend.
 */
export const TRUCK_TYPES = ['solo', 'semi', 'tanker'] as const;

export type TruckType = (typeof TRUCK_TYPES)[number];
