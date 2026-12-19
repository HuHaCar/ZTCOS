import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Secure storage wrapper: Keystore/Keychain on native, localStorage on web preview.
const isWeb = Platform.OS === 'web';

export async function getSecureItem(key: string): Promise<string | null> {
  if (isWeb) {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      // Ignore storage quota/privacy mode errors in web preview.
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function deleteSecureItem(key: string): Promise<void> {
  if (isWeb) {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Ignore storage errors in web preview.
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
