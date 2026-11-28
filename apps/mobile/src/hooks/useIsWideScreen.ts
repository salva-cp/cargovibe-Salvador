import { useWindowDimensions } from 'react-native';

import { layout } from '@/theme';

/**
 * Whether the window is wide enough for two columns. The value follows the
 * window: resizing a browser or rotating a phone renders the screen again.
 */
export function useIsWideScreen(): boolean {
  const { width } = useWindowDimensions();
  return width >= layout.twoColumnMinWidth;
}
