import { Stack } from 'expo-router';

// Root layout: every file in src/app is a screen, and this component decides
// how screens are presented. A Stack gives each one a header and a back button.
export default function RootLayout() {
  return <Stack />;
}
