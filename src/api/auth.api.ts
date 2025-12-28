/**
 * AUTH API
 * Endpoints: register, login, refresh-token, logout
 * FEATURE #9: Endpoint injection
 */

import { baseApi } from './baseApi';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthData {
  accessToken: string;
  refreshToken: string;
  user: User;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: AuthData;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Register
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (credentials) => ({
        url: '/api/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),

    // Login
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/api/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    // Logout
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/api/auth/logout',
        method: 'POST',
      }),
    }),
  }),
});

export const { useRegisterMutation, useLoginMutation, useLogoutMutation } =
  authApi;
