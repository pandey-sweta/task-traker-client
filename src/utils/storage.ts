/**
 * STORAGE for Redux Persist
 * Using MMKV (faster than AsyncStorage)
 * Falls back to in-memory storage if MMKV fails (e.g., when using Chrome debugger)
 */

import { MMKV } from 'react-native-mmkv';

// Try to initialize MMKV, fallback to in-memory if it fails
let storage: MMKV | null = null;
const memoryStorage: Record<string, string> = {};

try {
  storage = new MMKV();
} catch (error) {
  console.warn(
    'MMKV initialization failed (are you using Chrome debugger?). Using in-memory storage as fallback.',
  );
  storage = null;
}

// Redux-persist adapter with fallback support
export const reduxStorage = {
  setItem: (key: string, value: string) => {
    if (storage) {
      storage.set(key, value);
    } else {
      memoryStorage[key] = value;
    }
    return Promise.resolve(true);
  },
  getItem: (key: string) => {
    let value: string | undefined;
    if (storage) {
      value = storage.getString(key);
    } else {
      value = memoryStorage[key];
    }
    return Promise.resolve(value ?? null);
  },
  removeItem: (key: string) => {
    if (storage) {
      storage.delete(key);
    } else {
      delete memoryStorage[key];
    }
    return Promise.resolve();
  },
};
