/**
 * BASE API - RTK QUERY CORE
 *
 * ✅ RTK Query Features Implemented:
 * 1. Automatic caching
 * 2. Request deduplication
 * 3. Cache invalidation with tags
 * 4. Optimistic updates (in tasks.api.ts)
 * 5. Loading/error/success states
 * 6. Background refetch (focus + reconnect)
 * 7. Polling (in screens)
 * 8. Authentication (JWT + refresh token)
 * 9. Endpoint injection
 * 10. No manual normalization
 */

import {
  createApi,
  fetchBaseQuery,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { RootState } from '../app/store';
import { updateAccessToken, logout } from '../features/auth/auth.slice';
import { API_BASE_URL } from '@env';

/**
 * BASE QUERY - Adds auth token to requests
 */
const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

/**
 * BASE QUERY WITH RE-AUTH
 * FEATURE #8: Auto refresh token on 401
 */
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);

  // Log all API errors for debugging
  if (result.error) {
    console.log('API Error:', {
      url: typeof args === 'string' ? args : args.url,
      status: result.error.status,
      data: result.error.data,
      error: result.error,
    });
  }

  if (result.error && result.error.status === 401) {
    const refreshToken = (api.getState() as RootState).auth.refreshToken;

    if (refreshToken) {
      const refreshResult = await baseQuery(
        {
          url: '/api/auth/refresh-token',
          method: 'POST',
          body: { refreshToken },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const { accessToken } = refreshResult.data as { accessToken: string };
        api.dispatch(updateAccessToken(accessToken));
        result = await baseQuery(args, api, extraOptions);
      } else {
        api.dispatch(logout());
      }
    } else {
      api.dispatch(logout());
    }
  }

  return result;
};

/**
 * CREATE BASE API
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth', 'User', 'Tasks', 'TaskDetail'],
  keepUnusedDataFor: 60, // FEATURE #1: Cache for 60s
  refetchOnFocus: true, // FEATURE #6: Refetch on app focus
  refetchOnReconnect: true, // FEATURE #6: Refetch on reconnect
  refetchOnMountOrArgChange: 30,
  endpoints: () => ({}), // FEATURE #9: Empty (will inject)
});
