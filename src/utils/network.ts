/**
 * NETWORK DETECTION
 * Detects online/offline status using NetInfo
 */

import NetInfo from '@react-native-community/netinfo';
import { store } from '../app/store';
import { setIsOnline } from '../features/ui/ui.slice';

/**
 * Initialize network listener
 * Updates Redux when online/offline changes
 */
export const setupNetworkListener = () => {
  NetInfo.addEventListener((state) => {
    const isOnline = state.isConnected && state.isInternetReachable !== false;
    store.dispatch(setIsOnline(isOnline));
  });
};

/**
 * Check current network status
 */
export const checkNetworkStatus = async () => {
  const state = await NetInfo.fetch();
  return state.isConnected && state.isInternetReachable !== false;
};
