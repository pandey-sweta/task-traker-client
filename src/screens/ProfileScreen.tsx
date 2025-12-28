/**
 * PROFILE SCREEN
 * Theme toggle + logout
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, Alert } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../components/common/Button';
import { Loader } from '../components/common/Loader';
import { ErrorView } from '../components/common/ErrorView';
import { useGetProfileQuery } from '../api/user.api';
import { useLogoutMutation } from '../api/auth.api';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { logout } from '../features/auth/auth.slice';
import { toggleTheme } from '../features/ui/ui.slice';

export const ProfileScreen = () => {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector((state) => state.ui.theme);

  const { data: user, isLoading, isError } = useGetProfileQuery();
  const [logoutApi, { isLoading: isLoggingOut }] = useLogoutMutation();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logoutApi().unwrap();
          } catch (err) {
            // Ignore error, logout anyway
          }
          dispatch(logout());
        },
      },
    ]);
  };

  if (isLoading) return <Loader />;
  if (isError) return <ErrorView message="Failed to load profile" />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.lg }]}>
        Profile
      </Text>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            padding: spacing.md,
            borderRadius: spacing.md,
            marginBottom: spacing.lg,
          },
        ]}>
        <Text style={[typography.label, { color: colors.textSecondary }]}>Name</Text>
        <Text style={[typography.h3, { color: colors.text, marginBottom: spacing.md }]}>
          {user?.name}
        </Text>

        <Text style={[typography.label, { color: colors.textSecondary }]}>Email</Text>
        <Text style={[typography.h3, { color: colors.text }]}>{user?.email}</Text>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            padding: spacing.md,
            borderRadius: spacing.md,
            marginBottom: spacing.lg,
          },
        ]}>
        <View style={styles.themeRow}>
          <Text style={[typography.h4, { color: colors.text }]}>Dark Mode</Text>
          <Switch
            value={themeMode === 'dark'}
            onValueChange={() => dispatch(toggleTheme())}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.textInverse}
          />
        </View>
      </View>

      <Button title="Logout" onPress={handleLogout} loading={isLoggingOut} variant="danger" />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  card: {},
  themeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
