import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// 安全存储封装：原生端用 Keystore/Keychain，Web 预览用 localStorage。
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
      // Web 预览中忽略存储配额或无痕模式导致的异常。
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
      // Web 预览中忽略存储异常。
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
