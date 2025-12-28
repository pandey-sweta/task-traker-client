/**
 * OFFLINE BANNER
 * Shows when internet is disconnected
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { useAppSelector } from '../../app/hooks';

export const OfflineBanner: React.FC = () => {
  const { colors, spacing, typography } = useTheme();
  const isOnline = useAppSelector((state) => state.ui.isOnline);

  if (isOnline) return null;

  return (
    <View style={[styles.banner, { backgroundColor: colors.error, padding: spacing.sm }]}>
      <Text style={[typography.bodySmall, { color: colors.textInverse }]}>
        No internet connection
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
