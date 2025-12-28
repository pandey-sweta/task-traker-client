/**
 * LOGIN SCREEN
 * FEATURE #5: Shows loading/error states from RTK Query
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useLoginMutation } from '../api/auth.api';
import { useAppDispatch } from '../app/hooks';
import { setCredentials } from '../features/auth/auth.slice';

export const LoginScreen = ({ navigation }: any) => {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });

  // FEATURE #5: RTK Query hook provides isLoading, isError, error
  const [login, { isLoading, isError, error }] = useLoginMutation();

  const validate = () => {
    let valid = true;
    const newErrors = { email: '', password: '' };

    if (!email) {
      newErrors.email = 'Email is required';
      valid = false;
    }
    if (!password) {
      newErrors.password = 'Password is required';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) return;

    try {
      const result = await login({ email, password }).unwrap();
      dispatch(setCredentials(result));
      // Navigation handled by RootNavigator based on auth state
    } catch (err) {
      // Error handled by RTK Query
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { padding: spacing.lg }]}>
        <Text style={[typography.h1, { color: colors.text, marginBottom: spacing.md }]}>
          Welcome Back
        </Text>
        <Text
          style={[
            typography.body,
            { color: colors.textSecondary, marginBottom: spacing.xl },
          ]}>
          Login to manage your tasks
        </Text>

        <Input
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          error={errors.email}
        />

        <Input
          value={password}
          onChangeText={setPassword}
          placeholder="Password"
          secureTextEntry
          error={errors.password}
        />

        {isError && (
          <Text style={[typography.error, { color: colors.error, marginBottom: spacing.md }]}>
            {(error as any)?.data?.message || 'Login failed'}
          </Text>
        )}

        <Button title="Login" onPress={handleLogin} loading={isLoading} />

        <Button
          title="Create Account"
          onPress={() => navigation.navigate('Register')}
          variant="secondary"
          style={{ marginTop: spacing.md }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});
