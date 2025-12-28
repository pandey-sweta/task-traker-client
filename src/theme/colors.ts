/**
 * COLOR THEME SYSTEM
 *
 * This file defines light and dark color palettes for the entire app.
 * All components should use these colors through ThemeProvider context.
 *
 * Color naming convention:
 * - Primary: Brand colors (buttons, links, active states)
 * - Background: Screen/card backgrounds
 * - Surface: Elevated surfaces (cards, modals)
 * - Text: Typography colors
 * - Border: Dividers and outlines
 * - Status: Semantic colors (success, warning, error, info)
 */

export interface ColorTheme {
  // Brand Colors
  primary: string;
  primaryDark: string;
  primaryLight: string;

  // Background Colors
  background: string;
  backgroundSecondary: string;
  surface: string;

  // Text Colors
  text: string;
  textSecondary: string;
  textDisabled: string;
  textInverse: string;

  // Border & Divider Colors
  border: string;
  divider: string;

  // Status Colors
  success: string;
  warning: string;
  error: string;
  info: string;

  // Task Priority Colors
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;

  // Task Status Colors
  statusTodo: string;
  statusInProgress: string;
  statusCompleted: string;

  // UI Element Colors
  shadow: string;
  overlay: string;
  ripple: string;
}

/**
 * LIGHT THEME
 * Clean, professional light color scheme
 */
export const lightColors: ColorTheme = {
  // Brand Colors
  primary: '#007AFF',
  primaryDark: '#0051D5',
  primaryLight: '#3395FF',

  // Background Colors
  background: '#FFFFFF',
  backgroundSecondary: '#F5F5F5',
  surface: '#FFFFFF',

  // Text Colors
  text: '#000000',
  textSecondary: '#666666',
  textDisabled: '#CCCCCC',
  textInverse: '#FFFFFF',

  // Border & Divider Colors
  border: '#E0E0E0',
  divider: '#F0F0F0',

  // Status Colors
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  info: '#5AC8FA',

  // Task Priority Colors
  priorityHigh: '#FF3B30',
  priorityMedium: '#FF9500',
  priorityLow: '#34C759',

  // Task Status Colors
  statusTodo: '#8E8E93',
  statusInProgress: '#007AFF',
  statusCompleted: '#34C759',

  // UI Element Colors
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  ripple: 'rgba(0, 122, 255, 0.2)',
};

/**
 * DARK THEME
 * OLED-friendly dark color scheme with proper contrast ratios
 */
export const darkColors: ColorTheme = {
  // Brand Colors
  primary: '#0A84FF',
  primaryDark: '#0051D5',
  primaryLight: '#409CFF',

  // Background Colors
  background: '#000000',
  backgroundSecondary: '#1C1C1E',
  surface: '#2C2C2E',

  // Text Colors
  text: '#FFFFFF',
  textSecondary: '#AEAEB2',
  textDisabled: '#636366',
  textInverse: '#000000',

  // Border & Divider Colors
  border: '#38383A',
  divider: '#2C2C2E',

  // Status Colors
  success: '#32D74B',
  warning: '#FF9F0A',
  error: '#FF453A',
  info: '#64D2FF',

  // Task Priority Colors
  priorityHigh: '#FF453A',
  priorityMedium: '#FF9F0A',
  priorityLow: '#32D74B',

  // Task Status Colors
  statusTodo: '#8E8E93',
  statusInProgress: '#0A84FF',
  statusCompleted: '#32D74B',

  // UI Element Colors
  shadow: 'rgba(0, 0, 0, 0.5)',
  overlay: 'rgba(0, 0, 0, 0.7)',
  ripple: 'rgba(10, 132, 255, 0.3)',
};

/**
 * Export theme types for TypeScript
 */
export type ThemeMode = 'light' | 'dark';

/**
 * Get colors for a specific theme mode
 */
export const getColors = (mode: ThemeMode): ColorTheme => {
  return mode === 'dark' ? darkColors : lightColors;
};
