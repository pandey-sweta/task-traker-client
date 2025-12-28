/**
 * SIMPLE RESPONSIVE UTILITIES
 */

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Scale based on width (for horizontal spacing, widths)
export const scale = (size: number) => (width / 390) * size;

// Scale based on height (for vertical spacing, heights)
export const verticalScale = (size: number) => (height / 844) * size;

// Moderate scale for fonts (less aggressive)
export const moderateScale = (size: number, factor = 0.5) => {
  return size + (scale(size) - size) * factor;
};
