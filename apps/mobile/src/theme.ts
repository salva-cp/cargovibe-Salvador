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
  success: '#15803d',
  /** Text on top of `primary` and `danger`. */
  onColor: '#ffffff',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  md: 10,
} as const;

export const fontSize = {
  sm: 13,
  md: 16,
} as const;
