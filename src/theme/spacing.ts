/**
 * SPACING SYSTEM
 *
 * Consistent spacing scale based on 4px grid system.
 * This ensures visual harmony across all components.
 *
 * Usage:
 * - Use these instead of magic numbers
 * - Helps maintain consistent spacing across the app
 * - Makes it easier to adjust spacing globally
 *
 * Example:
 * <View style={{ padding: spacing.md, marginBottom: spacing.lg }} />
 */

export const spacing = {
  xs: 4,   // Extra small - Tight spacing between related elements
  sm: 8,   // Small - Default gap between elements
  md: 16,  // Medium - Standard padding for containers
  lg: 24,  // Large - Section spacing
  xl: 32,  // Extra large - Major section breaks
  xxl: 48, // Double extra large - Screen margins
  xxxl: 64, // Triple extra large - Hero sections
} as const;

/**
 * BORDER RADIUS SYSTEM
 *
 * Consistent border radius scale for UI elements
 */
export const borderRadius = {
  none: 0,
  sm: 4,   // Small elements (tags, badges)
  md: 8,   // Standard elements (buttons, inputs)
  lg: 12,  // Cards, containers
  xl: 16,  // Modals, sheets
  round: 999, // Fully rounded (pills, avatars)
} as const;

/**
 * LAYOUT CONSTANTS
 *
 * Common layout measurements used throughout the app
 */
export const layout = {
  // Screen padding
  screenPaddingHorizontal: spacing.md,
  screenPaddingVertical: spacing.lg,

  // Component heights
  buttonHeight: 48,
  inputHeight: 48,
  tabBarHeight: 60,
  headerHeight: 56,

  // List item heights
  listItemMinHeight: 72,
  listItemPadding: spacing.md,

  // Card spacing
  cardPadding: spacing.md,
  cardMargin: spacing.sm,

  // Icon sizes
  iconXs: 16,
  iconSm: 20,
  iconMd: 24,
  iconLg: 32,
  iconXl: 48,
} as const;

/**
 * ELEVATION/SHADOW SYSTEM
 *
 * Consistent shadow depths for elevated surfaces
 * (shadows look different on iOS vs Android)
 */
export const elevation = {
  none: 0,
  sm: 2,
  md: 4,
  lg: 8,
  xl: 16,
} as const;

/**
 * TypeScript type exports
 */
export type Spacing = keyof typeof spacing;
export type BorderRadius = keyof typeof borderRadius;
export type Elevation = keyof typeof elevation;
