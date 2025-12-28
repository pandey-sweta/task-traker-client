/**
 * REUSABLE BUTTON COMPONENT
 * Theme-aware, with loading state
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}) => {
  const { colors, spacing, borderRadius, typography } = useTheme();

  const getBackgroundColor = () => {
    if (disabled || loading) return colors.border;
    if (variant === 'danger') return colors.error;
    if (variant === 'secondary') return colors.surface;
    return colors.primary;
  };

  const getTextColor = () => {
    if (disabled || loading) return colors.textDisabled;
    if (variant === 'secondary') return colors.primary;
    return colors.textInverse;
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        style,
        {
          backgroundColor: getBackgroundColor(),
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          borderRadius: borderRadius.md,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: variant === 'secondary' ? colors.primary : 'transparent',
        },
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}>
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[typography.button, { color: getTextColor() }]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
});
