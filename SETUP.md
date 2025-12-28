# Setup Instructions

Complete setup guide for the TaskTraker app.

---

## Prerequisites

- Node.js >= 20
- npm or yarn
- For iOS: Xcode, CocoaPods
- For Android: Android Studio, JDK

---

## Step-by-Step Setup

### 1️⃣ Install Dependencies

```bash
npm install
```

Or with yarn:

```bash
yarn install
```

### 2️⃣ Install iOS Dependencies (iOS only)

```bash
cd ios && pod install && cd ..
```

### 3️⃣ Configure Environment

The `.env` file is already created. Update the API URL:

```env
API_BASE_URL=https://your-backend-url.com
```

**For local development:**
```env
# iOS Simulator
API_BASE_URL=http://localhost:3000

# Android Emulator
API_BASE_URL=http://10.0.2.2:3000

# Physical device (replace with your machine's IP)
API_BASE_URL=http://192.168.1.100:3000
```

### 4️⃣ Run the App

**Android:**
```bash
npm run android
```

**iOS:**
```bash
npm run ios
```

---

## Troubleshooting

### TypeScript Errors

The app will show TypeScript errors until dependencies are installed:

```bash
npm install
```

Then restart your TypeScript server in VSCode:
- Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"

### Metro Bundler Issues

Clear cache:
```bash
npm start -- --reset-cache
```

### iOS Pod Install Fails

```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android Build Fails

Clean build:
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### Module Not Found Errors

Restart Metro bundler:
```bash
# Terminal 1
npm start -- --reset-cache

# Terminal 2
npm run android # or npm run ios
```

---

## Project File Count

Total files created: **35 files**

### Breakdown:
- **Config:** 4 files (package.json, tsconfig.json, babel.config.js, .env)
- **Theme:** 4 files (colors, spacing, typography, ThemeProvider)
- **Utils:** 3 files (responsive, storage, network)
- **Redux:** 5 files (store, hooks, auth.slice, ui.slice, baseApi)
- **API:** 3 files (auth.api, user.api, tasks.api)
- **Components:** 7 files (Button, Input, Loader, ErrorView, OfflineBanner, TaskItem, TaskFilter)
- **Screens:** 6 files (Login, Register, TaskList, TaskDetail, AddEdit, Profile)
- **Navigation:** 3 files (RootNavigator, AuthNavigator, AppNavigator)
- **Root:** 1 file (App.tsx)
- **Docs:** 3 files (README, RTK_QUERY_GUIDE, SETUP)
- **Types:** 1 file (env.d.ts)

---

## Next Steps

1. **Install dependencies:** `npm install`
2. **Update API URL:** Edit `.env`
3. **Run the app:** `npm run android` or `npm run ios`
4. **Read the guide:** See [RTK_QUERY_GUIDE.md](RTK_QUERY_GUIDE.md)
5. **Test features:** Follow [README.md](README.md) testing section

---

## Backend Requirements

The app expects a REST API with these endpoints:

```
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

**Example Response Formats:**

**Login Response:**
```json
{
  "accessToken": "jwt-token",
  "refreshToken": "refresh-token",
  "user": {
    "id": "123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Tasks Response:**
```json
{
  "tasks": [
    {
      "id": "1",
      "title": "Task Title",
      "description": "Description",
      "status": "todo",
      "priority": "high",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```

---

## Development Tips

### Watch TypeScript Errors

```bash
npm run typecheck
```

### Lint Code

```bash
npm run lint
```

### Clean Install

```bash
# Remove node_modules and reinstall
rm -rf node_modules
npm install

# iOS
cd ios && pod deintegrate && pod install && cd ..

# Android
cd android && ./gradlew clean && cd ..
```

---

## Production Build

### Android APK

```bash
cd android
./gradlew assembleRelease
# APK: android/app/build/outputs/apk/release/app-release.apk
```

### iOS Archive

```bash
# In Xcode:
# Product → Archive → Distribute App
```

---

## Environment Variables

Available env vars:

- `API_BASE_URL`: Backend API URL

Add more in `.env` and `src/types/env.d.ts`:

```typescript
// env.d.ts
declare module '@env' {
  export const API_BASE_URL: string;
  export const YOUR_NEW_VAR: string; // Add here
}
```

---

**Setup complete! Start coding! 🚀**
