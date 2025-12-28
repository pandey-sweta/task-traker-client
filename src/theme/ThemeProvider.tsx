/**
 * THEME PROVIDER
 *
 * Provides theme context to all components in the app.
 * Manages light/dark mode switching and exposes theme values.
 *
 * How it works:
 * 1. Reads theme preference from Redux store
 * 2. Provides colors, spacing, typography to all children
 * 3. Updates when user toggles theme
 *
 * Usage in components:
 * const { colors, spacing } = useTheme();
 * <View style={{ backgroundColor: colors.background, padding: spacing.md }} />
 */

import React, { createContext, useContext, ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { ColorTheme, getColors, ThemeMode } from './colors';
import { spacing, borderRadius, layout, elevation } from './spacing';
import { typography } from './typography';
import type { RootState } from '../app/store';

/**
 * THEME CONTEXT TYPE
 * All values available through useTheme() hook
 */
interface ThemeContextType {
  mode: ThemeMode;
  colors: ColorTheme;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  layout: typeof layout;
  elevation: typeof elevation;
  typography: typeof typography;
}

/**
 * Create Context
 */
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * THEME PROVIDER COMPONENT
 *
 * Wraps the entire app to provide theme values
 */
interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Get theme mode from Redux store (defaults to 'light')
  // The ui.slice.ts will manage theme state
  // Safely access Redux state with fallback
  let themeMode: ThemeMode = 'light';
  try {
    themeMode = useSelector((state: RootState) => state?.ui?.theme || 'light');
  } catch (error) {
    // Redux not ready yet, use default
    themeMode = 'light';
  }

  // Get colors for current theme mode
  const colors = getColors(themeMode);

  // Theme value to be provided to all children
  const themeValue: ThemeContextType = {
    mode: themeMode,
    colors,
    spacing,
    borderRadius,
    layout,
    elevation,
    typography,
  };

  return (
    <ThemeContext.Provider value={themeValue}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * THEME HOOK
 *
 * Custom hook to access theme values in any component
 *
 * Usage:
 * const { colors, spacing, typography } = useTheme();
 *
 * Example:
 * <Text style={[typography.h1, { color: colors.text }]}>
 *   Hello World
 * </Text>
 */
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);

  if (context === undefined) {
    throw new Error('useTheme must be used within ThemeProvider');
  }

  return context;
};

/**
 * Export theme types for TypeScript
 */
export type { ThemeContextType };
