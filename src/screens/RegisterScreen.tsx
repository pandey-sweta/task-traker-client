import React, { useState } from 'react';
import {
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { useRegisterMutation } from '../api/auth.api';
import { useAppDispatch } from '../app/hooks';
import { setCredentials } from '../features/auth/auth.slice';

export const RegisterScreen = ({ navigation }: any) => {
  const { colors, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ name: '', email: '', password: '' });

  const [register, { isLoading, isError, error }] = useRegisterMutation();

  const validate = () => {
    let valid = true;
    const newErrors = { name: '', email: '', password: '' };

    if (!name) {
      newErrors.name = 'Name is required';
      valid = false;
    }
    if (!email) {
      newErrors.email = 'Email is required';
      valid = false;
    }
    if (!password || password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    try {
      const result = await register({ name, email, password }).unwrap();
      // Backend returns: { success, message, data: { user, accessToken, refreshToken } }
      dispatch(setCredentials(result.data));
    } catch (err) {
      console.log('Register error details:', JSON.stringify(err, null, 2));
      // Error handled by RTK Query
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { padding: spacing.lg }]}
      >
        <Text
          style={[
            typography.h1,
            { color: colors.text, marginBottom: spacing.md },
          ]}
        >
          Create Account
        </Text>
        <Text
          style={[
            typography.body,
            { color: colors.textSecondary, marginBottom: spacing.xl },
          ]}
        >
          Sign up to get started
        </Text>

        <Input
          value={name}
          onChangeText={setName}
          placeholder="Name"
          error={errors.name}
        />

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
          <Text
            style={[
              typography.error,
              { color: colors.error, marginBottom: spacing.md },
            ]}
          >
            {(error as any)?.data?.message ||
             (error as any)?.error ||
             (error as any)?.message ||
             `Registration failed: ${(error as any)?.status || 'Unknown error'}`}
          </Text>
        )}

        <Button title="Register" onPress={handleRegister} loading={isLoading} />

        <Button
          title="Already have an account? Login"
          onPress={() => navigation.goBack()}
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
