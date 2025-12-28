/**
 * UI SLICE
 * Manages UI state (theme, online status)
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ThemeMode } from '../../theme/colors';

interface UiState {
  theme: ThemeMode;
  isOnline: boolean;
}

const initialState: UiState = {
  theme: 'light',
  isOnline: true,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Toggle theme
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },

    // Set specific theme
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
    },

    // Update online status
    setIsOnline: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
  },
});

export const { toggleTheme, setTheme, setIsOnline } = uiSlice.actions;
export default uiSlice.reducer;
