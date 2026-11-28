import type { ParkingStatus, TruckType } from '@cargovibe/shared';

// How domain values are shown to people. The API speaks in codes
// (`checked_in`) and UTC timestamps; the screens show labels and local times.

export const STATUS_LABELS: Record<ParkingStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  checked_in: 'Checked in',
  checked_out: 'Checked out',
};

export const TRUCK_TYPE_LABELS: Record<TruckType, string> = {
  solo: 'Solo',
  semi: 'Semi-trailer',
  tanker: 'Tanker',
};

const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * "Sat 28 Nov, 18:00", in the time zone of the device. The exact punctuation
 * depends on the platform.
 */
export function formatDateTime(isoDateTime: string): string {
  return dateTimeFormat.format(new Date(isoDateTime));
}

/** "Sat 28 Nov, 18:00 – Sun 29 Nov, 06:00" */
export function formatTimeWindow(from: string, until: string): string {
  return `${formatDateTime(from)} – ${formatDateTime(until)}`;
}
