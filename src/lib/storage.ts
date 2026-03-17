import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage abstraction layer using AsyncStorage
 *
 * Note: For production apps, consider using MMKV which is ~30x faster.
 * MMKV requires a development build (won't work with Expo Go).
 *
 * To switch to MMKV:
 * 1. Run `npx expo prebuild` or create a dev build
 * 2. Replace AsyncStorage imports with react-native-mmkv
 *
 * Use this for non-sensitive data (preferences, cache, flags).
 * For sensitive data (tokens, credentials), use expo-secure-store.
 */

// Synchronous cache for instant reads (populated from AsyncStorage)
const cache: Map<string, string> = new Map();
let cacheInitialized = false;

/**
 * Initialize cache from AsyncStorage (call on app start)
 */
export async function initializeStorage(): Promise<void> {
  if (cacheInitialized) return;

  // On web during SSR, skip AsyncStorage initialization
  if (process.env.EXPO_OS === 'web' && typeof window === 'undefined') {
    cacheInitialized = true;
    console.log('📦 Storage skipped (SSR)');
    return;
  }

  try {
    const keys = await AsyncStorage.getAllKeys();
    const pairs = await AsyncStorage.multiGet(keys);
    pairs.forEach(([key, value]) => {
      if (value !== null) cache.set(key, value);
    });
    cacheInitialized = true;
    console.log('📦 Storage initialized');
  } catch (error) {
    // On web, AsyncStorage may fail - mark as initialized anyway
    cacheInitialized = true;
    console.error('📦 Storage initialization failed:', error);
  }
}

/**
 * Safe async storage write - handles web SSR gracefully
 */
const safeAsyncWrite = (fn: () => Promise<void>) => {
  if (process.env.EXPO_OS === 'web' && typeof window === 'undefined') {
    return; // Skip during SSR
  }
  fn().catch(console.error);
};

/**
 * Typed storage helpers for common operations
 * Uses synchronous cache reads with async writes for best UX
 */
export const appStorage = {
  // String values
  getString: (key: string): string | undefined => cache.get(key),
  setString: (key: string, value: string) => {
    cache.set(key, value);
    safeAsyncWrite(() => AsyncStorage.setItem(key, value));
  },

  // Boolean values
  getBoolean: (key: string): boolean | undefined => {
    const val = cache.get(key);
    if (val === undefined) return undefined;
    return val === 'true';
  },
  setBoolean: (key: string, value: boolean) => {
    cache.set(key, String(value));
    safeAsyncWrite(() => AsyncStorage.setItem(key, String(value)));
  },

  // Number values
  getNumber: (key: string): number | undefined => {
    const val = cache.get(key);
    if (val === undefined) return undefined;
    return Number(val);
  },
  setNumber: (key: string, value: number) => {
    cache.set(key, String(value));
    safeAsyncWrite(() => AsyncStorage.setItem(key, String(value)));
  },

  // JSON objects
  getObject: <T>(key: string): T | undefined => {
    const value = cache.get(key);
    if (value) {
      try {
        return JSON.parse(value) as T;
      } catch {
        return undefined;
      }
    }
    return undefined;
  },
  setObject: <T>(key: string, value: T) => {
    const json = JSON.stringify(value);
    cache.set(key, json);
    safeAsyncWrite(() => AsyncStorage.setItem(key, json));
  },

  // Delete & clear
  remove: (key: string) => {
    cache.delete(key);
    safeAsyncWrite(() => AsyncStorage.removeItem(key));
  },
  clearAll: () => {
    cache.clear();
    safeAsyncWrite(() => AsyncStorage.clear());
  },
  contains: (key: string) => cache.has(key),
  getAllKeys: () => Array.from(cache.keys()),
};

/**
 * Storage keys — centralized to prevent typos
 */
export const StorageKeys = {
  ONBOARDING_COMPLETE: 'onboarding_complete',
  THEME_MODE: 'theme_mode',
  LAST_SYNC: 'last_sync',
  APP_LANGUAGE: 'app_language',
  OFFLINE_QUEUE: 'offline_queue',
} as const;
