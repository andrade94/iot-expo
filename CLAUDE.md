# CLAUDE.md — iot-expo (AstreaIoT mobile app)

This file is the operating manual for AI agents working in this repo (Expo + React Native + TypeScript).

iot-expo is the **AstreaIoT mobile app** — the React Native / Expo SDK 54 mobile companion to the iot-hub web platform. It consumes iot-hub's API via Sanctum tokens, supports offline operation, push notifications, photo upload, and biometric auth. Sibling repo: [`../iot-hub/`](../iot-hub) under `astrea/astrea-iot/`.

## ★ Read this first

This repo lives under `~/Documents/AI/astrea/astrea-iot/iot-expo/` (post-Phase-3 workspace consolidation, May 2026). Before authoring or modifying anything:

- **AstreaIoT product wiki** (business / strategy / pricing / GTM / customer-facing materials / feature specs / cross-repo architecture):
  https://github.com/AstreaTechnologies/astrea-iot-wiki
  Start at: [`wiki/concepts/astrea-iot-overview.md`](https://github.com/AstreaTechnologies/astrea-iot-wiki/blob/main/wiki/concepts/astrea-iot-overview.md) (north-star single-read overview).

- **Astrea-wide documentation patterns** (canonical for all Astrea repos — wiki + code):
  https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/
  - [`03-code-repo-docs-schema.md`](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/03-code-repo-docs-schema.md) — this repo's `docs/` standard
  - [`04-feature-lifecycle.md`](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/04-feature-lifecycle.md) — feature workflow across wiki + code
  - [`05-cross-repo-coordination.md`](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/05-cross-repo-coordination.md) — coordinating iot-expo ↔ iot-hub changes (feature flags, expand/contract)
  - [`08-decisions-and-adrs.md`](https://github.com/AstreaTechnologies/astrea-wiki/blob/main/wiki/operations/documentation-patterns/08-decisions-and-adrs.md) — `wiki/decisions/` (business) vs `docs/adr/` (engineering)

**Decision rule:** business / customer-facing / strategic content → product wiki. Engineering implementation specifics for THIS codebase → `docs/` here. Never duplicate; always link via URL. **API contract between iot-expo and iot-hub** lives in the wiki (`wiki/architecture/`), not in either repo's `docs/`.

## Project Overview

This is a production-ready Expo React Native app with:

- Authentication (login, register, forgot password, token refresh)
- Dual theme system (Glass/Minimal × Light/Dark = 4 themes)
- 40+ UI components with Reanimated 4 native-thread animations
- Custom animated floating tab bar with spring physics
- 25+ custom hooks
- i18n support (English/Spanish) with 5 namespaces
- TypeScript throughout (strict mode, zero errors)
- API client with retry logic and exponential backoff
- OTA update support via expo-updates
- @gorhom/bottom-sheet for gesture-driven bottom sheets
- Swipe-to-dismiss toasts with progress indicator
- Moti for declarative mount/unmount animations

## Architecture Patterns

### Screen Patterns

**Tab Screens** (authenticated, main app):

```tsx
// Always use ScreenHeader for consistent headers
import { ScreenHeader } from '@/src/components/layout';

export default function TabScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <ScreenHeader
        variant="title" // or "greeting" or "profile"
        title="Screen Title"
        subtitle="Optional subtitle"
      />
      <ScrollView>{/* Content */}</ScrollView>
    </SafeAreaView>
  );
}
```

**Auth Screens** (unauthenticated, full-screen forms):

```tsx
// Use Screen component for auth flows
import { Screen } from '@/src/components/layout';

export default function AuthScreen() {
  return (
    <Screen scroll keyboard>
      {/* Form content */}
    </Screen>
  );
}
```

### ScreenHeader Variants

1. **greeting** - Shows greeting based on time of day + user name
   - Props: `userName`, optional `subtitle`, `rightContent`

2. **title** - Simple title with optional subtitle
   - Props: `title`, optional `subtitle`, `rightContent`, `children`

3. **profile** - User profile display with avatar
   - Props: `userName`, `userEmail`, optional `avatarUrl`, `rightContent`

### Component Imports

Always import UI components from the barrel exports:

```tsx
// Correct
import { Button, Input, Card } from '@/src/components/ui';
import { Screen, ScreenHeader } from '@/src/components/layout';

// Avoid direct imports
import { Button } from '@/src/components/ui/Button'; // Not preferred
```

### Icon Usage

Use the cross-platform Icon component:

```tsx
import { Icon } from '@/src/components/ui';

// Uses SF Symbols on iOS, MaterialIcons on Android/Web
<Icon name="home" size={24} color="#000" />;
```

Common icon mappings:

- `home` - Home tab
- `explore` - Explore tab
- `account-circle` - Profile/user
- `settings` - Settings
- `palette` - Theme/styles

### Theming

Access theme via useDesignTheme hook:

```tsx
import useDesignTheme from '@/src/hooks/useDesignTheme';

const { config, designStyle, colorMode, setDesignStyle, setColorMode } = useDesignTheme();
const { colors, gradients } = config;
```

Theme colors available:

- `colors.primary`, `colors.secondary`
- `colors.background`, `colors.surface`
- `colors.text`, `colors.textSecondary`, `colors.textMuted`
- `colors.border`, `colors.error`, `colors.success`

### Animation Patterns

Core components use **Reanimated 4** `useSharedValue` + `useAnimatedStyle` for 60fps native-thread animations. Never use the old `Animated` API for new components.

```tsx
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

const scale = useSharedValue(1);
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

// Trigger animation
scale.value = withSpring(0.96, { damping: 15, stiffness: 250 });
```

### AnimatedPresence & StaggeredList

Use for mount/unmount animations:

```tsx
import { AnimatedPresence, StaggeredList } from '@/src/components/ui';

// Conditional visibility with animation
<AnimatedPresence visible={showBanner} preset="fadeDown">
  <Banner />
</AnimatedPresence>

// Staggered list entry
<StaggeredList stagger={80} preset="fadeUp">
  {items.map(item => <Card key={item.id} {...item} />)}
</StaggeredList>
```

### GestureBottomSheet (@gorhom/bottom-sheet)

For gesture-driven bottom sheets with snap points:

```tsx
import { GestureBottomSheet, type GestureBottomSheetRef } from '@/src/components/ui';

const sheetRef = useRef<GestureBottomSheetRef>(null);

<GestureBottomSheet ref={sheetRef} title="Options" snapPoints={['25%', '50%']}>
  <Content />
</GestureBottomSheet>;

// Open: sheetRef.current?.expand()
// Close: sheetRef.current?.close()
```

### Navigation

Use typed routes from constants:

```tsx
import { ROUTES } from '@/src/constants/routes';
import { useRouter } from 'expo-router';

const router = useRouter();
router.push(ROUTES.TABS.PROFILE);
router.push(ROUTES.AUTH.LOGIN);
```

## File Organization

```
src/
├── components/
│   ├── layout/          # Screen, ScreenHeader (barrel: index.ts)
│   └── ui/              # All UI components (40+, barrel: index.ts)
├── constants/
│   ├── app.ts           # App config, feature flags
│   ├── routes.ts        # Typed route constants
│   ├── themes.ts        # Theme definitions
│   └── colors.ts        # Color palette
├── hooks/               # All custom hooks (25+, barrel: index.ts)
├── lib/
│   ├── i18n/            # i18n setup (resources, language detector)
│   └── storage.ts       # MMKV storage
├── services/
│   ├── api.ts           # Fetch client with retry & token refresh
│   └── auth.ts          # Auth service (login, register, forgot password, token refresh)
├── translations/        # i18n JSON files
│   ├── en/              # English (common, auth, tabs, validation, errors)
│   └── es/              # Spanish (common, auth, tabs, validation, errors)
├── types/               # TypeScript definitions
└── utils/               # Utility functions

app/
├── (auth)/              # Auth screens (login, register, forgot-password)
├── (tabs)/              # Main tab screens
├── _layout.tsx          # Root layout with providers
└── +not-found.tsx       # 404 screen
```

## Adding New Features

### New Tab Screen

1. Create file in `app/(tabs)/new-screen.tsx`
2. Add tab in `app/(tabs)/_layout.tsx`
3. Use ScreenHeader component
4. Add route to `src/constants/routes.ts`

### New UI Component

1. Create in `src/components/ui/NewComponent.tsx`
2. Export from `src/components/ui/index.ts`
3. Use useDesignTheme for theming
4. Support all 4 themes

### New Hook

1. Create in `src/hooks/useNewHook.ts`
2. Export from `src/hooks/index.ts`
3. Follow existing patterns (useCallback, useMemo)

### New Translation Namespace

1. Create `src/translations/en/namespace.json` and `src/translations/es/namespace.json`
2. Import in `src/lib/i18n/resources.ts`
3. Add namespace to `ns` array in `src/lib/i18n/index.ts`

## Code Conventions

- Use TypeScript for all files
- Use NativeWind (Tailwind) for styling via `className`
- Use SafeAreaView from `react-native-safe-area-context`
- Use expo-router for navigation
- Keep components focused and reusable
- Export types alongside components
- Use barrel exports (index.ts files)
- Avoid `any` types — use `unknown` and narrow with type guards

## Testing

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
```

## Common Hooks

### Authentication & State

- `useAuth()` - Authentication state and actions (login, register, logout)
- `useDesignTheme()` - Theme access and switching
- `useAppState()` / `useOnForeground()` / `useOnBackground()` - App lifecycle

### Data & Forms

- `useForm()` / `useField()` - Form state management
- `useAsync()` - Async operation state (data, loading, error)
- `useDebounce()` / `useDebouncedCallback()` / `useThrottledCallback()` - Rate limiting
- `usePagination()` - Paginated data loading
- `useRefreshControl()` - Pull-to-refresh

### UI & UX

- `useKeyboard()` / `useDismissKeyboard()` - Keyboard handling
- `useDimensions()` / `useResponsiveValue()` - Responsive layout
- `useClipboard()` - Copy to clipboard
- `useInterval()` / `useTimeout()` - Timer utilities
- `useCountdown()` / `useResendTimer()` - Countdown timers

### Device & Platform

- `useNetworkStatus()` - Online/offline detection
- `useBiometric()` - Biometric authentication
- `useImagePicker()` - Image selection
- `usePermissions()` - Permission management
- `usePushNotifications()` - Push notification handling
- `useDeepLink()` - Deep link handling
- `useAppUpdate()` - OTA update checking and downloading

### Integration

- `useAnalytics()` - Event tracking
- `useShare()` - Content sharing
- `useLanguage()` - Language switching

## API Client

The API client (`src/services/api.ts`) provides:

- **Automatic auth token** attachment via SecureStore
- **Token refresh on 401** — attempts refresh before clearing auth
- **Retry with exponential backoff** — GET requests retry 2x by default
- **Retryable errors**: timeout, network error, 408, 429, 500, 502, 503, 504
- **Typed error handling** via `ApiError` class with `status`, `code`, and `errors` fields

## Auth Service

The auth service (`src/services/auth.ts`) provides:

- `login(email, password)` — Login with device name for Sanctum
- `register(data)` — Register new user
- `forgotPassword(email)` — Send password reset link
- `resetPassword(data)` — Reset password with token
- `refreshToken()` — Refresh auth token
- `logout()` — Logout and clear stored credentials
- `getCurrentUser()` — Fetch current user from API
- **Mock mode** — All methods work in dev without a backend

## i18n Namespaces

- `common` — General UI strings (buttons, labels, status messages)
- `auth` — Authentication screens (login, register, forgot password)
- `tabs` — Tab screens (home, explore, profile, settings)
- `validation` — Form validation messages
- `errors` — Error messages (network, auth, server)

## Important Notes

1. **Never import MaterialIcons directly** - Use the Icon component
2. **Always use ScreenHeader for tab screens** - Maintains consistency
3. **Use Screen component for auth flows** - Handles gradients and layout
4. **Import from barrel exports** - Keeps imports clean
5. **Follow existing patterns** - Check similar files before creating new ones
6. **API client uses fetch, not Axios** - Custom wrapper with retry logic
7. **Mock mode is enabled by default in dev** - Set `MOCK_MODE` to `false` in auth.ts to use real API
