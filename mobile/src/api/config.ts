import { Platform } from 'react-native';

// Point the app at the backend. Override with EXPO_PUBLIC_API_BASE_URL for real devices (LAN IP).
// Android emulators reach the host machine through 10.0.2.2 instead of localhost.
const fallback = Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || fallback;
