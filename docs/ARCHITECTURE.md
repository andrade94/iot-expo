# Architecture Documentation

Complete technical architecture guide for the Expo Mobile Template.

## Table of Contents

- [Overview](#overview)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Architecture Layers](#architecture-layers)
- [Design Patterns](#design-patterns)
- [Authentication Flow](#authentication-flow)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Navigation](#navigation)
- [Styling System](#styling-system)
- [Internationalization](#internationalization)
- [Performance](#performance)
- [Security](#security)

## Overview

This template follows a modern, scalable architecture pattern with clear separation of concerns:

- **Presentation Layer** - UI components and screens
- **Business Logic Layer** - Services, hooks, and state management
- **Data Layer** - API client and data models

### Architecture Philosophy

1. **File-based Routing** - Expo Router for intuitive navigation
2. **Type Safety** - TypeScript strict mode throughout
3. **Component Composition** - Small, reusable components (40+)
4. **Centralized State** - Zustand for predictable state management
5. **API Abstraction** - Service layer separates business logic from UI
6. **Mock-first Development** - All auth flows work without a backend

## Technology Stack

### Core Framework

- **Expo SDK 54** - Latest stable with new architecture support
- **React 19** - Latest React with concurrent features
- **React Native 0.81** - Latest React Native version
- **TypeScript 5.9** - Full type safety with strict mode

### Routing & Navigation

- **Expo Router 6** - File-based routing with typed routes
- **React Navigation** - Underlying navigation library

### Styling

- **NativeWind 4** - Tailwind CSS for React Native
- **Tailwind CSS** - Utility-first CSS framework

### State Management

- **Zustand 5** - Lightweight, simple state management

### Forms & Validation

- **React Hook Form 7** - Performant form library
- **Zod** - TypeScript-first schema validation

### HTTP Client

- **Custom fetch wrapper** - Built-in retry, token refresh, and error handling

### Storage

- **Expo SecureStore** - Encrypted storage for tokens and sensitive data
- **MMKV** - High-performance synchronous storage

### Testing

- **Jest 29** - Testing framework
- **jest-expo** - Expo-specific Jest preset

## Project Structure

```
expo-mobile-template/
├── app/                          # Expo Router pages (file-based routing)
│   ├── (auth)/                   # Auth route group
│   │   ├── _layout.tsx           # Auth layout
│   │   ├── login.tsx             # Login screen
│   │   ├── register.tsx          # Register screen
│   │   └── forgot-password.tsx   # Forgot password screen
│   ├── (tabs)/                   # Tab navigation group
│   │   ├── _layout.tsx           # Tab layout
│   │   ├── index.tsx             # Home tab
│   │   ├── explore.tsx           # Explore tab
│   │   ├── profile.tsx           # Profile tab
│   │   ├── settings.tsx          # Settings tab
│   │   └── showcase.tsx          # Component showcase
│   ├── _layout.tsx               # Root layout (auth check, providers)
│   └── +not-found.tsx            # 404 screen
│
├── src/                          # Application source code
│   ├── components/
│   │   ├── layout/               # Screen, ScreenHeader (barrel: index.ts)
│   │   └── ui/                   # 40+ UI components (barrel: index.ts)
│   │
│   ├── config/                   # App configuration
│   │   └── index.ts              # Environment variables & settings
│   │
│   ├── constants/                # App constants
│   │   ├── app.ts                # App config, feature flags
│   │   ├── routes.ts             # Typed route constants
│   │   ├── themes.ts             # Theme definitions (Glass/Minimal)
│   │   └── colors.ts             # Color palette
│   │
│   ├── hooks/                    # 25+ custom hooks (barrel: index.ts)
│   │
│   ├── lib/
│   │   ├── i18n/                 # i18n setup (resources, language detector)
│   │   ├── storage.ts            # MMKV storage
│   │   └── toast.ts              # Toast notifications
│   │
│   ├── services/
│   │   ├── api.ts                # Fetch client with retry & token refresh
│   │   └── auth.ts               # Auth service (login, register, forgot password)
│   │
│   ├── translations/             # i18n JSON files
│   │   ├── en/                   # English (common, auth, tabs, validation, errors)
│   │   └── es/                   # Spanish (common, auth, tabs, validation, errors)
│   │
│   ├── types/                    # TypeScript definitions
│   │   └── models.ts             # Data models & API types
│   │
│   └── utils/                    # Utility functions
│
├── assets/                       # Static assets
│   ├── images/                   # Images, icons, splash
│   └── fonts/                    # Custom fonts
│
├── __tests__/                    # Test files
│   ├── setup.ts                  # Test configuration
│   └── integration/              # Integration tests
│
└── docs/                         # Documentation
    ├── ARCHITECTURE.md            # This file
    ├── BACKEND_SETUP.md           # Backend integration guides
    └── CUSTOMIZATION.md           # Customization guide
```

## Architecture Layers

### 1. Presentation Layer (UI)

Located in `app/` directory, using Expo Router for file-based routing.

**Responsibilities:**

- Render UI components
- Handle user interactions
- Display data from state
- Navigate between screens

**Pattern:**

```typescript
export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { config } = useDesignTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: config.colors.background }}>
      <ScreenHeader variant="greeting" userName={user?.name} />
      <ScrollView>{/* Content */}</ScrollView>
    </SafeAreaView>
  );
}
```

### 2. Business Logic Layer

Located in `src/` directory, containing services and hooks.

**Responsibilities:**

- API communication
- Business rules
- State management
- Data transformation

**Pattern:**

```typescript
// Services handle API calls
class AuthService {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/login', { email, password });
    await SecureStore.setItemAsync('auth_token', response.token);
    return response;
  }
}

// Hooks manage state
const useAuth = create<AuthState>((set) => ({
  user: null,
  login: async (email, password) => {
    const { user } = await authService.login(email, password);
    set({ user });
  },
}));
```

### 3. Data Layer

Located in `src/services/` and `src/types/`.

**Pattern:**

```typescript
// Type definitions
export interface User {
  id: number;
  name: string;
  email: string;
}

// API client (custom fetch wrapper)
export const api = {
  get: <T>(endpoint: string) => fetchWithAuth<T>(endpoint, { method: 'GET', retries: 2 }),
  post: <T>(endpoint: string, body?: unknown) =>
    fetchWithAuth<T>(endpoint, { method: 'POST', body }),
};
```

## Design Patterns

### 1. Service Pattern

Encapsulate API calls and business logic in service classes:

```typescript
// src/services/auth.ts
class AuthService {
  async register(data: RegisterData): Promise<LoginResponse> {
    /* ... */
  }
  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    /* ... */
  }
  async refreshToken(): Promise<string | null> {
    /* ... */
  }
}
```

### 2. Custom Hooks Pattern

Use hooks for reusable stateful logic:

```typescript
// src/hooks/useAsync.ts
const { data, isLoading, error, execute } = useAsync(fetchUser);
```

### 3. Barrel Export Pattern

All components and hooks are exported via index.ts files:

```typescript
import { Button, Input, Card, AlertDialog, Carousel, Drawer } from '@/src/components/ui';
import { useAuth, useAsync, useInterval, useAppUpdate } from '@/src/hooks';
import { Screen, ScreenHeader } from '@/src/components/layout';
```

## Authentication Flow

```
App Start → Check Token
  ├── Token Exists → Load User → Validate Token
  │   ├── Valid → Show App
  │   └── Invalid → Try Refresh Token
  │       ├── Refresh OK → Show App
  │       └── Refresh Fail → Clear Auth → Show Login
  └── No Token → Show Login
      ├── Login → Store Token & User → Show App
      ├── Register → Store Token & User → Show App
      └── Forgot Password → Send Reset Link
```

### Auth Service Methods

| Method                   | Description                        |
| ------------------------ | ---------------------------------- |
| `login(email, password)` | Login with device name for Sanctum |
| `register(data)`         | Register new user, auto-login      |
| `forgotPassword(email)`  | Send password reset link           |
| `resetPassword(data)`    | Reset password with token          |
| `refreshToken()`         | Refresh auth token                 |
| `logout()`               | Logout and clear credentials       |
| `getCurrentUser()`       | Fetch current user from API        |

All methods support **mock mode** for development without a backend.

## State Management

### Zustand for Global State

```typescript
const useAuth = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  login: async (email, password) => {
    /* ... */
  },
  register: async (data) => {
    /* ... */
  },
  logout: async () => {
    /* ... */
  },
}));
```

## API Integration

### Custom Fetch Client (`src/services/api.ts`)

**Features:**

- Automatic auth token attachment via SecureStore
- Token refresh on 401 (singleton pattern prevents concurrent refreshes)
- Retry with exponential backoff and jitter
- GET requests retry 2x by default
- Retryable: timeout, network error, 408, 429, 500, 502, 503, 504
- Typed `ApiError` with `status`, `code`, and `errors` fields

```typescript
// Usage
const user = await api.get<User>('/user');
const response = await api.post<LoginResponse>('/login', { email, password });

// With custom options
const data = await api.get<Data>('/data', { retries: 3, timeout: 10000 });
```

### Error Handling

```typescript
try {
  await api.post('/endpoint', data);
} catch (error) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'VALIDATION_ERROR': // 422 - error.errors has field errors
      case 'UNAUTHORIZED': // 401 - token invalid
      case 'RATE_LIMIT': // 429 - too many requests
      case 'TIMEOUT': // Request timed out
      case 'NETWORK_ERROR': // No network
    }
  }
}
```

## Navigation

### File-based Routing

```
app/
├── (auth)/                # Auth screens (unauthenticated)
│   ├── login.tsx          → /(auth)/login
│   ├── register.tsx       → /(auth)/register
│   └── forgot-password.tsx → /(auth)/forgot-password
└── (tabs)/                # Tab screens (authenticated)
    ├── index.tsx          → /(tabs)
    ├── explore.tsx        → /(tabs)/explore
    ├── profile.tsx        → /(tabs)/profile
    └── settings.tsx       → /(tabs)/settings
```

### Typed Routes

```typescript
import { ROUTES } from '@/src/constants/routes';
router.push(ROUTES.TABS.PROFILE);
router.push(ROUTES.AUTH.LOGIN);
```

## Styling System

### Dual Theme System

4 theme combinations: Glass/Minimal × Light/Dark

```typescript
const { config, setDesignStyle, setColorMode } = useDesignTheme();
const { colors, gradients } = config;

// Access colors
(colors.primary, colors.background, colors.text, colors.surface);
```

### NativeWind (Tailwind CSS)

```tsx
<View className="flex-1 p-5">
  <Text style={{ color: colors.text }} className="text-2xl font-bold mb-4">
    Welcome
  </Text>
</View>
```

## Internationalization

### 5 Translation Namespaces

| Namespace    | Purpose                                         |
| ------------ | ----------------------------------------------- |
| `common`     | General UI (buttons, labels, status)            |
| `auth`       | Auth screens (login, register, forgot password) |
| `tabs`       | Tab screens (home, explore, profile, settings)  |
| `validation` | Form validation messages                        |
| `errors`     | Error messages (network, auth, server)          |

### Usage

```typescript
const { t } = useTranslation('common');
t('loading'); // "Loading..." or "Cargando..."

const { t } = useTranslation('validation');
t('minLength', { count: 8 }); // "Must be at least 8 characters"
```

## Performance

### Optimization Strategies

1. **Code Splitting** - Automatic with Expo Router
2. **Memoization** - useMemo/useCallback for expensive operations
3. **List Virtualization** - FlashList for long lists via VirtualizedList component
4. **Image Optimization** - expo-image with caching via OptimizedImage component
5. **Debouncing** - useDebounce/useDebouncedCallback for rate limiting

## Security

### Best Practices

1. **Secure Storage** - SecureStore for tokens (never AsyncStorage)
2. **Token Refresh** - Automatic 401 recovery with refresh token
3. **HTTPS Only** - Enforce HTTPS in production
4. **Input Validation** - Zod schemas for all forms
5. **Environment Variables** - EXPO*PUBLIC*\* prefix for public vars
6. **No `any` Types** - Strict TypeScript with `unknown` and type guards

---

This architecture provides a solid foundation for building scalable, maintainable mobile applications with Expo and React Native.
