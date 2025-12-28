/**
 * ROOT APP COMPONENT
 *
 * Providers wrap order (from outside to inside):
 * 1. Redux Provider (state management)
 * 2. PersistGate (wait for persisted state)
 * 3. ThemeProvider (theme context)
 * 4. SafeAreaProvider (safe areas)
 * 5. RootNavigator (navigation)
 */

import React, { useEffect } from 'react';
import { StatusBar, View, ActivityIndicator, StyleSheet } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store, persistor } from './src/app/store';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { RootNavigator } from './src/navigation/RootNavigator';
import { OfflineBanner } from './src/components/common/OfflineBanner';
import { setupNetworkListener } from './src/utils/network';

// Simple loader for PersistGate (doesn't use theme)
const SimpleLoader = () => (
  <View style={styles.loaderContainer}>
    <ActivityIndicator size="large" color="#007AFF" />
  </View>
);

function App() {
  useEffect(() => {
    // Setup network listener for offline detection
    setupNetworkListener();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={<SimpleLoader />} persistor={persistor}>
        <ThemeProvider>
          <SafeAreaProvider>
            <StatusBar barStyle="default" />
            <OfflineBanner />
            <RootNavigator />
          </SafeAreaProvider>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;
