/**
 * USER API
 * Endpoints: get profile, update profile, delete profile
 * FEATURE #3: Cache invalidation with 'User' tag
 */

import { baseApi } from './baseApi';

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface UpdateProfileRequest {
  name?: string;
  email?: string;
}

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get user profile
    getProfile: builder.query<User, void>({
      query: () => '/api/user/profile',
      providesTags: ['User'], // FEATURE #3: Tag for cache
    }),

    // Update user profile
    updateProfile: builder.mutation<User, UpdateProfileRequest>({
      query: (data) => ({
        url: '/api/user/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'], // FEATURE #3: Invalidate cache
    }),

    // Delete user profile
    deleteProfile: builder.mutation<void, void>({
      query: () => ({
        url: '/api/user/profile',
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useDeleteProfileMutation,
} = userApi;
