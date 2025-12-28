# TaskTraker - Production React Native App

A complete **Task Management** app built with React Native, showcasing **all 10 advanced RTK Query features**.

---

## 🚀 Tech Stack

- **React Native** (CLI)
- **TypeScript**
- **Redux Toolkit + RTK Query**
- **React Navigation v6**
- **React Native MMKV** (fast storage)
- **NetInfo** (offline detection)
- **Redux Persist** (state persistence)

---

## ✅ RTK Query Features Implemented

| # | Feature | Implementation Location |
|---|---------|------------------------|
| 1 | **Automatic Caching** | `baseApi.ts` - `keepUnusedDataFor: 60` |
| 2 | **Request Deduplication** | Automatic in all queries |
| 3 | **Cache Invalidation** | `tasks.api.ts` - `invalidatesTags` |
| 4 | **Optimistic Updates** | `tasks.api.ts` - `toggleTaskStatus` mutation |
| 5 | **Loading/Error/Success States** | All screens - `isLoading, isError, error` |
| 6 | **Background Refetch** | `baseApi.ts` - `refetchOnFocus, refetchOnReconnect` |
| 7 | **Polling** | `TaskListScreen.tsx` - `pollingInterval: 30000` |
| 8 | **Authentication Handling** | `baseApi.ts` - JWT + auto token refresh on 401 |
| 9 | **Endpoint Injection** | `auth.api.ts`, `user.api.ts`, `tasks.api.ts` |
| 10 | **No Normalization** | All endpoints use server response directly |

---

## 📦 Installation

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Install iOS Pods (iOS only)

```bash
cd ios && pod install && cd ..
```

### 3. Configure API URL

Edit `.env`:

```env
API_BASE_URL=https://your-backend-url.com
```

---

## 🏃 Run the App

### Android

```bash
npm run android
```

### iOS

```bash
npm run ios
```

---

## 📁 Project Structure

```
src/
├── api/                    # RTK Query API layer
│   ├── baseApi.ts         # Core RTK Query setup (token refresh, caching)
│   ├── auth.api.ts        # Authentication endpoints
│   ├── user.api.ts        # User profile endpoints
│   └── tasks.api.ts       # Tasks CRUD + optimistic updates
│
├── app/                    # Redux store configuration
│   ├── store.ts           # Redux store with persistence
│   └── hooks.ts           # Typed Redux hooks
│
├── features/               # Redux slices
│   ├── auth/
│   │   └── auth.slice.ts  # Auth state (tokens, user)
│   └── ui/
│       └── ui.slice.ts    # UI state (theme, online status)
│
├── screens/                # App screens
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── TaskListScreen.tsx     # Shows polling, filters, caching
│   ├── TaskDetailScreen.tsx
│   ├── AddEditTaskScreen.tsx
│   └── ProfileScreen.tsx
│
├── components/
│   ├── common/             # Reusable components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Loader.tsx
│   │   ├── ErrorView.tsx
│   │   └── OfflineBanner.tsx
│   └── tasks/              # Task-specific components
│       ├── TaskItem.tsx
│       └── TaskFilter.tsx
│
├── navigation/             # Navigation structure
│   ├── RootNavigator.tsx  # Auth/App switcher
│   ├── AuthNavigator.tsx  # Login/Register
│   └── AppNavigator.tsx   # Main app tabs
│
├── theme/                  # Theme system
│   ├── colors.ts          # Light/dark colors
│   ├── spacing.ts         # Spacing scale
│   ├── typography.ts      # Text styles
│   └── ThemeProvider.tsx  # Theme context
│
└── utils/                  # Utilities
    ├── responsive.ts      # Responsive scaling
    ├── storage.ts         # MMKV wrapper
    └── network.ts         # Network detection
```

---

## 🎯 Key Features

### 1️⃣ Automatic Caching

```typescript
// First call - fetches from API
const { data } = useGetTasksQuery();

// Second call (same component or different) - uses cache
const { data } = useGetTasksQuery();
```

### 2️⃣ Request Deduplication

If 10 components call `useGetTasksQuery()` simultaneously, only **1 API request** is made.

### 3️⃣ Cache Invalidation

```typescript
createTask: builder.mutation({
  query: (data) => ({ url: '/api/tasks', method: 'POST', body: data }),
  invalidatesTags: ['Tasks'], // ← Refetch tasks list automatically
})
```

### 4️⃣ Optimistic Updates

```typescript
// UI updates IMMEDIATELY (before API call)
const [toggleStatus] = useToggleTaskStatusMutation();
toggleStatus({ id: '123', currentStatus: 'todo' });
// ↑ Task shows as 'completed' instantly
// If API fails → automatic rollback
```

See `src/api/tasks.api.ts` for full implementation.

### 5️⃣ Loading/Error States

```typescript
const { data, isLoading, isError, error } = useGetTasksQuery();

if (isLoading) return <Loader />;
if (isError) return <ErrorView error={error} />;
return <TaskList tasks={data.tasks} />;
```

### 6️⃣ Background Refetch

```typescript
// baseApi.ts
refetchOnFocus: true,      // Refetch when app comes from background
refetchOnReconnect: true,  // Refetch when internet reconnects
```

### 7️⃣ Polling

```typescript
// Auto-refresh every 30 seconds
const { data } = useGetTasksQuery(undefined, {
  pollingInterval: 30000,
});
```

See `src/screens/TaskListScreen.tsx`.

### 8️⃣ Authentication (JWT + Refresh Token)

```typescript
// baseQueryWithReauth in baseApi.ts
1. API call fails with 401
2. Call /api/auth/refresh-token
3. Get new accessToken
4. Retry original request
5. If refresh fails → logout
```

See `src/api/baseApi.ts`.

### 9️⃣ Endpoint Injection

```typescript
// baseApi.ts - empty endpoints
export const baseApi = createApi({
  endpoints: () => ({}),
});

// auth.api.ts - inject auth endpoints
export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({ ... }),
  }),
});
```

### 🔟 No Normalization

Server response used directly:

```typescript
// API returns: { tasks: [...] }
const { data } = useGetTasksQuery();
data.tasks.map(task => <TaskItem task={task} />);
// ↑ No need for selectors or entity adapters
```

---

## 🌐 Offline Support

### How It Works

1. **Online:** All operations work normally
2. **Offline:**
   - ✅ **READ** - Uses RTK Query cache
   - ❌ **WRITE** - Disabled (shows error)
3. **Reconnect:** Auto-refetches fresh data

### Implementation

```typescript
// Network detection
const isOnline = useAppSelector((state) => state.ui.isOnline);

// Disable mutations when offline
<Button disabled={!isOnline} />

// Show offline banner
{!isOnline && <OfflineBanner />}
```

See `src/utils/network.ts`.

---

## 🎨 Theme System

Toggle between **light** and **dark** mode:

```typescript
const { colors, spacing, typography } = useTheme();

<View style={{ backgroundColor: colors.background, padding: spacing.md }}>
  <Text style={[typography.h1, { color: colors.text }]}>
    Hello World
  </Text>
</View>
```

Theme persists across app restarts.

---

## 🔐 API Endpoints

Replace with your actual backend:

```typescript
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh-token
POST   /api/auth/logout

GET    /api/user/profile
PUT    /api/user/profile
DELETE /api/user/profile

GET    /api/tasks
POST   /api/tasks
GET    /api/tasks/:id
PUT    /api/tasks/:id
DELETE /api/tasks/:id
```

---

## 🧪 Testing the App

### Test Optimistic Updates

1. Go to **Task List**
2. Tap on task status badge
3. Notice **instant UI update** (before API response)
4. If API fails → rollback happens automatically

### Test Offline Mode

1. Turn off internet
2. Navigate through app (uses cache)
3. Try to create task → shows error
4. Turn on internet → data auto-refreshes

### Test Polling

1. Open **Task List**
2. Wait 30 seconds → automatic refresh
3. Check console for refetch logs

### Test Token Refresh

1. Login
2. Wait for token to expire (or modify expiry)
3. Make any API call
4. Token refreshes automatically (check console logs)

---

## 📚 Learn More

### RTK Query Documentation

- [RTK Query Overview](https://redux-toolkit.js.org/rtk-query/overview)
- [Caching Behavior](https://redux-toolkit.js.org/rtk-query/usage/cache-behavior)
- [Optimistic Updates](https://redux-toolkit.js.org/rtk-query/usage/optimistic-updates)

### Key Files to Study

1. **src/api/baseApi.ts** - Core RTK Query setup
2. **src/api/tasks.api.ts** - Optimistic updates
3. **src/screens/TaskListScreen.tsx** - Polling, filters
4. **src/app/store.ts** - Redux persistence

---

## 🛠️ Scripts

```bash
npm run android          # Run Android
npm run ios              # Run iOS
npm start                # Start Metro bundler
npm run typecheck        # TypeScript check
npm run lint             # ESLint
```

---

## 📝 Notes

- **Dependencies must be installed** before running
- **iOS:** Run `pod install` after npm install
- **API URL:** Configure in `.env` file
- **Android:** May need to run `adb reverse tcp:3000 tcp:3000` for localhost APIs

---

## 🎓 Interview-Ready Code

This project demonstrates:

✅ Production-grade architecture
✅ Type-safe TypeScript
✅ Advanced RTK Query patterns
✅ Offline-first approach
✅ Clean component design
✅ Proper error handling
✅ Performance optimization
✅ Modern React patterns

---

## 📄 License

MIT

---

**Built with ❤️ as a showcase of RTK Query advanced features**
