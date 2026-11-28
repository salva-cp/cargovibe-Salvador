import { Platform } from 'react-native';

// Where the local Azure Functions API lives, seen from each platform:
// - iOS simulator and web browser share the computer's network: localhost.
// - The Android emulator reaches the computer through the alias 10.0.2.2.
// - A physical phone needs the computer's LAN address: set EXPO_PUBLIC_API_URL.
const defaultHost = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${defaultHost}:7071/api`;
