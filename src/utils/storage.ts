/**
 * STORAGE for Redux Persist
 * Using AsyncStorage (compatible with Chrome debugger)
 * Falls back to MMKV if available for better performance
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Redux-persist adapter using AsyncStorage
export const reduxStorage = {
  setItem: async (key: string, value: string) => {
    try {
      console.log('💾 Persisting to AsyncStorage:', key);
      await AsyncStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.error('❌ AsyncStorage setItem error:', error);
      return false;
    }
  },
  getItem: async (key: string) => {
    try {
      const value = await AsyncStorage.getItem(key);
      console.log('📖 Reading from AsyncStorage:', key, value ? 'found' : 'not found');
      return value;
    } catch (error) {
      console.error('❌ AsyncStorage getItem error:', error);
      return null;
    }
  },
  removeItem: async (key: string) => {
    try {
      console.log('🗑️ Deleting from AsyncStorage:', key);
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('❌ AsyncStorage removeItem error:', error);
    }
  },
};
