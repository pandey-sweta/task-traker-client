/**
 * REDUX STORE
 * Configured with:
 * - RTK Query middleware
 * - Redux Persist (MMKV storage)
 * - Type-safe dispatch/selectors
 */

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import { reduxStorage } from '../utils/storage';
import { baseApi } from '../api/baseApi';
import authReducer from '../features/auth/auth.slice';
import uiReducer from '../features/ui/ui.slice';

/**
 * ROOT REDUCER
 */
const rootReducer = combineReducers({
  [baseApi.reducerPath]: baseApi.reducer,
  auth: authReducer,
  ui: uiReducer,
});

/**
 * PERSIST CONFIG
 * Persist auth and ui slices
 */
const persistConfig = {
  key: 'root',
  storage: reduxStorage,
  whitelist: ['auth', 'ui'], // Only persist these
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

/**
 * CONFIGURE STORE
 */
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(baseApi.middleware),
});

/**
 * PERSIST STORE
 */
export const persistor = persistStore(store);

/**
 * SETUP RTK QUERY LISTENERS
 * Enables refetchOnFocus and refetchOnReconnect
 */
setupListeners(store.dispatch);

/**
 * TYPES
 */
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
