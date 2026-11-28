import type { ParkingStatus } from '@cargovibe/shared';

// Design tokens: the app's colours, spacing and type sizes, named once.
// Components import these instead of writing raw values, so a change to the
// look is made here and nowhere else.

export const colors = {
  /** Page background, behind cards. */
  background: '#f1f5f9',
  /** Cards, dialogs and secondary buttons. */
  surface: '#ffffff',
  border: '#cbd5e1',
  text: '#0f172a',
  /** Labels and secondary text. Dark enough to stay readable on `background`. */
  textMuted: '#475569',
  primary: '#1d4ed8',
  danger: '#b91c1c',
  success: '#166534',
  /** Dims the screen behind a dialog. */
  backdrop: 'rgba(15, 23, 42, 0.5)',
  /** Text on top of `primary`, `danger` and `success`. */
  onColor: '#ffffff',
} as const;

/**
 * Badge colours for each status. Being a Record over ParkingStatus, a status
 * added to the shared package does not compile until it gets colours here.
 */
export const statusColors: Record<ParkingStatus, { background: string; text: string }> = {
  pending: { background: '#fef3c7', text: '#92400e' },
  approved: { background: '#dbeafe', text: '#1e40af' },
  checked_in: { background: '#dcfce7', text: '#166534' },
  checked_out: { background: '#e2e8f0', text: '#334155' },
  rejected: { background: '#fee2e2', text: '#991b1b' },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 40,
} as const;

export const layout = {
  /** Content never grows wider than this; on a large screen it is centred. */
  maxContentWidth: 960,
  /** Window width from which screens arrange their content in two columns. */
  twoColumnMinWidth: 720,
} as const;

export const radius = {
  md: 10,
  pill: 999,
} as const;

export const fontSize = {
  sm: 13,
  md: 16,
  lg: 18,
  xl: 24,
} as const;
