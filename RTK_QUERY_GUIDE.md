# RTK Query Implementation Guide

This document explains **exactly how** each of the 10 RTK Query features is implemented in this app.

---

## Feature #1: Automatic Caching

**Location:** [src/api/baseApi.ts](src/api/baseApi.ts)

```typescript
export const baseApi = createApi({
  keepUnusedDataFor: 60, // Cache for 60 seconds after last subscriber unsubscribes
  // ...
});
```

**How it works:**
1. First component calls `useGetTasksQuery()` → Fetches from API
2. Second component calls `useGetTasksQuery()` → Uses cached data (no API call)
3. After all components unmount, data stays cached for 60 seconds
4. If a component remounts within 60s → Uses cache
5. After 60s → Cache cleared

**Test it:**
- Navigate to Task List → Data fetched
- Navigate away and back → Uses cache (instant!)
- Wait 60s and navigate back → Refetches

---

## Feature #2: Request Deduplication

**Location:** Automatic in all queries

**How it works:**
If 10 components simultaneously call `useGetTasksQuery()`, RTK Query makes only **1 API call** and shares the response.

**Example:**
```typescript
// TaskListScreen.tsx
const { data } = useGetTasksQuery();

// Dashboard.tsx (if you had one)
const { data } = useGetTasksQuery();

// Only 1 API call is made!
```

**Test it:**
- Open React DevTools
- Check Network tab
- Multiple components using same query = 1 request

---

## Feature #3: Cache Invalidation with Tags

**Location:** [src/api/tasks.api.ts](src/api/tasks.api.ts)

```typescript
// Query provides tags
getTasks: builder.query({
  query: () => '/api/tasks',
  providesTags: ['Tasks'], // Tag this cache entry
}),

// Mutation invalidates tags
createTask: builder.mutation({
  query: (data) => ({ url: '/api/tasks', method: 'POST', body: data }),
  invalidatesTags: ['Tasks'], // Clear 'Tasks' cache → refetch
}),
```

**Flow:**
1. User views task list → `getTasks` fetches and caches data
2. User creates new task → `createTask` mutation
3. `invalidatesTags: ['Tasks']` clears the cache
4. Task list automatically refetches → Shows new task

**Test it:**
- Open Task List (data cached)
- Create a new task
- Watch list update automatically (invalidation triggered refetch)

---

## Feature #4: Optimistic Updates

**Location:** [src/api/tasks.api.ts](src/api/tasks.api.ts)

```typescript
toggleTaskStatus: builder.mutation({
  query: ({ id, currentStatus }) => ({
    url: `/api/tasks/${id}`,
    method: 'PUT',
    body: { status: newStatus },
  }),

  async onQueryStarted({ id, currentStatus }, { dispatch, queryFulfilled }) {
    // STEP 1: Update UI immediately
    const patchResult = dispatch(
      tasksApi.util.updateQueryData('getTasks', undefined, (draft) => {
        const task = draft.tasks.find((t) => t.id === id);
        if (task) {
          task.status = newStatus; // UI updates NOW
        }
      })
    );

    try {
      // STEP 2: Wait for API
      await queryFulfilled;
      // Success - keep optimistic update
    } catch {
      // STEP 3: API failed - rollback
      patchResult.undo();
    }
  },
}),
```

**Flow:**
1. User taps task status badge
2. UI updates **instantly** (before API call)
3. API call happens in background
4. If success → keep the UI change
5. If failure → rollback to original state

**Test it:**
- Toggle task status
- Notice instant UI update (no loading spinner!)
- Check network tab to see actual API call happens after

---

## Feature #5: Loading/Error/Success States

**Location:** All screens

```typescript
const { data, isLoading, isError, error, isFetching } = useGetTasksQuery();

if (isLoading) return <Loader />;
if (isError) return <ErrorView message={error.message} />;
return <TaskList tasks={data.tasks} />;
```

**States:**
- `isLoading`: True on first fetch (no cached data)
- `isFetching`: True on any fetch (including refetch)
- `isError`: True if API failed
- `error`: Error object from API
- `isSuccess`: True if data loaded successfully

**Test it:**
- Open any screen → See loading spinner
- Turn off internet and retry → See error message
- Fix internet → See data

---

## Feature #6: Background Refetch (Focus + Reconnect)

**Location:** [src/api/baseApi.ts](src/api/baseApi.ts)

```typescript
export const baseApi = createApi({
  refetchOnFocus: true,      // Refetch when app comes from background
  refetchOnReconnect: true,  // Refetch when internet reconnects
  // ...
});
```

**How it works:**

**refetchOnFocus:**
1. User opens app → Data fetched
2. User minimizes app (home button)
3. User reopens app → Data refetched automatically

**refetchOnReconnect:**
1. User has internet → Data cached
2. Internet disconnects
3. Internet reconnects → Data refetched automatically

**Test it:**
- Open app on Task List
- Minimize app (home button)
- Wait 5 seconds
- Reopen app → Watch automatic refetch in network tab

---

## Feature #7: Polling

**Location:** [src/screens/TaskListScreen.tsx](src/screens/TaskListScreen.tsx)

```typescript
const { data } = useGetTasksQuery(undefined, {
  pollingInterval: 30000, // Refetch every 30 seconds
});
```

**How it works:**
- Every 30 seconds, RTK Query automatically refetches data
- Works in background (even if user not interacting)
- Stops when component unmounts

**Test it:**
- Open Task List
- Wait 30 seconds
- Check network tab → See automatic API call
- Check console → See refetch logs

**When to use:**
- Real-time dashboards
- Live data feeds
- Auto-refreshing lists

---

## Feature #8: Authentication Handling (JWT + Refresh Token)

**Location:** [src/api/baseApi.ts](src/api/baseApi.ts)

```typescript
const baseQueryWithReauth = async (args, api, extraOptions) => {
  // Try original request
  let result = await baseQuery(args, api, extraOptions);

  // If 401 error (token expired)
  if (result.error && result.error.status === 401) {
    const refreshToken = api.getState().auth.refreshToken;

    // Try to refresh token
    const refreshResult = await baseQuery({
      url: '/api/auth/refresh-token',
      method: 'POST',
      body: { refreshToken },
    }, api, extraOptions);

    if (refreshResult.data) {
      // Got new token - update Redux
      api.dispatch(updateAccessToken(refreshResult.data.accessToken));

      // Retry original request with new token
      result = await baseQuery(args, api, extraOptions);
    } else {
      // Refresh failed - logout
      api.dispatch(logout());
    }
  }

  return result;
};
```

**Flow:**
1. User logged in (has accessToken + refreshToken)
2. User makes API call → `GET /api/tasks`
3. Token expired → API returns 401
4. RTK Query pauses all requests
5. Calls `POST /api/auth/refresh-token` with refreshToken
6. Gets new accessToken
7. Updates Redux state
8. Retries original `GET /api/tasks` with new token
9. Resumes other paused requests
10. If refresh fails → logout user

**Test it:**
- Login to app
- Use app normally
- Token expires (or force expire in backend)
- Make any API call
- Check console → See token refresh happening
- Check Redux → See new accessToken

---

## Feature #9: Endpoint Injection (Modular APIs)

**Location:**
- [src/api/baseApi.ts](src/api/baseApi.ts)
- [src/api/auth.api.ts](src/api/auth.api.ts)
- [src/api/user.api.ts](src/api/user.api.ts)
- [src/api/tasks.api.ts](src/api/tasks.api.ts)

```typescript
// baseApi.ts - Empty endpoints
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth', 'User', 'Tasks'],
  endpoints: () => ({}), // Empty!
});

// auth.api.ts - Inject auth endpoints
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({ ... }),
    register: builder.mutation({ ... }),
  }),
});

// tasks.api.ts - Inject task endpoints
export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query({ ... }),
    createTask: builder.mutation({ ... }),
  }),
});
```

**Benefits:**
- **Code splitting:** Each API file is separate
- **Lazy loading:** Load endpoints only when needed
- **Modular:** Easy to add/remove features
- **Scalable:** Can have 100+ endpoints across multiple files

**Why this is better than one big API file:**
- Easier to maintain
- Better code organization
- Faster builds (tree shaking)
- Team can work on different API files

---

## Feature #10: No Manual Normalization

**Location:** All queries

**Traditional Redux (BAD - complex):**
```typescript
// Normalized state structure
const state = {
  tasks: {
    byId: {
      '1': { id: '1', title: 'Task 1' },
      '2': { id: '2', title: 'Task 2' },
    },
    allIds: ['1', '2'],
  },
};

// Need selectors to access data
const selectTaskById = (state, id) => state.tasks.byId[id];
```

**RTK Query (GOOD - simple):**
```typescript
// Server returns: { tasks: [...] }
const { data } = useGetTasksQuery();

// Use directly!
data.tasks.map(task => <TaskItem task={task} />);
```

**Why this is better:**
- No need for entity adapters
- No need for selectors
- No need for normalization logic
- Server response = what you use
- Simpler mental model
- Less boilerplate code

---

## Summary Table

| Feature | Where to See It | How to Test It |
|---------|----------------|----------------|
| 1. Caching | Navigate away and back | See instant load |
| 2. Deduplication | Multiple components | Check network tab |
| 3. Invalidation | Create a task | List updates automatically |
| 4. Optimistic | Toggle task status | Instant UI update |
| 5. Loading/Error | Any screen | Turn off internet |
| 6. Refetch | Minimize and reopen app | Check network tab |
| 7. Polling | Task List screen | Wait 30 seconds |
| 8. Auth | Any API call after token expires | Check console logs |
| 9. Injection | API folder structure | See modular files |
| 10. No Normalization | useGetTasksQuery | Use data.tasks directly |

---

## Best Practices

### ✅ DO:
- Use tags for cache invalidation
- Implement optimistic updates for instant UX
- Handle loading/error states
- Use polling for real-time data
- Keep endpoints modular with injection

### ❌ DON'T:
- Manually manage loading states
- Manually clear cache
- Normalize data (let RTK Query handle it)
- Create one giant API file
- Fetch data in useEffect

---

## Performance Tips

1. **Selective polling:**
   ```typescript
   // Only poll on active screen
   const { data } = useGetTasksQuery(undefined, {
     pollingInterval: isActiveScreen ? 30000 : 0,
   });
   ```

2. **Skip unnecessary requests:**
   ```typescript
   const { data } = useGetTaskQuery(taskId, {
     skip: !taskId, // Don't fetch if no ID
   });
   ```

3. **Prefetching:**
   ```typescript
   const dispatch = useDispatch();

   // Prefetch on hover
   const handleMouseEnter = () => {
     dispatch(tasksApi.endpoints.getTask.initiate(taskId));
   };
   ```

---

## Debugging

### Enable RTK Query DevTools:

```typescript
// In store.ts
import { setupListeners } from '@reduxjs/toolkit/query';

setupListeners(store.dispatch); // Already included!
```

### Check cache:

```typescript
// In Redux DevTools
state.api.queries // See all cached queries
state.api.mutations // See all mutations
```

### Log API calls:

```typescript
// In baseApi.ts
const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    console.log('API Call:', headers); // Add logging
    // ...
  },
});
```

---

**This guide covers everything you need to understand RTK Query in this app!**
