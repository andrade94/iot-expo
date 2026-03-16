# Expo Mobile Template

A production-ready Expo React Native template with authentication, theming, and a comprehensive component library. Built with TypeScript, NativeWind (Tailwind CSS), and modern React patterns.

## ✨ Features

- 🔐 **Complete Authentication** - Login, register, forgot password with JWT/Sanctum support
- 🎨 **Dual Theme System** - Glass & Minimal styles × Light & Dark modes (4 themes)
- 📱 **Expo Router v6** - File-based routing with typed routes
- 🧩 **35+ UI Components** - Production-ready component library
- 🪝 **20+ Custom Hooks** - Auth, theming, biometrics, permissions, and more
- 🌐 **i18n Ready** - English & Spanish with easy extension
- 🔒 **Secure Storage** - Expo SecureStore for sensitive data
- 📊 **Analytics Ready** - Pluggable analytics provider system
- 🔔 **Push Notifications** - Expo notifications with deep linking
- 🧪 **Testing Ready** - Jest with React Native Testing Library
- 📦 **State Management** - Zustand for global state, React Query for server state
- 🛠️ **TypeScript** - Full type safety throughout

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/expo-mobile-template.git my-app
cd my-app

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env and set your EXPO_PUBLIC_API_URL

# 4. Start the development server
npm start

# 5. Run on your device
# Press 'i' for iOS simulator
# Press 'a' for Android emulator
# Scan QR code with Expo Go app for physical device
```

## 📚 Documentation

| Document                                         | Description                      |
| ------------------------------------------------ | -------------------------------- |
| [TEMPLATE_SETUP.md](./TEMPLATE_SETUP.md)         | Complete setup guide             |
| [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)   | Architecture and design patterns |
| [docs/BACKEND_SETUP.md](./docs/BACKEND_SETUP.md) | Backend integration guides       |
| [docs/CUSTOMIZATION.md](./docs/CUSTOMIZATION.md) | How to customize and extend      |

## 🏗️ Project Structure

```
expo-mobile-template/
├── app/                          # Expo Router pages
│   ├── (auth)/                   # Authentication screens
│   │   ├── login.tsx            # Login screen
│   │   ├── register.tsx         # Registration screen
│   │   └── forgot-password.tsx  # Password reset
│   ├── (tabs)/                   # Main tab screens
│   │   ├── index.tsx            # Home screen
│   │   ├── explore.tsx          # Explore screen
│   │   ├── profile.tsx          # Profile screen
│   │   ├── settings.tsx         # Settings screen
│   │   └── showcase.tsx         # Component showcase
│   ├── _layout.tsx              # Root layout with providers
│   └── +not-found.tsx           # 404 screen
├── src/
│   ├── components/
│   │   ├── layout/              # Layout components
│   │   │   ├── Screen.tsx       # Screen wrapper
│   │   │   └── ScreenHeader.tsx # Custom header (3 variants)
│   │   └── ui/                  # UI component library (35+)
│   ├── config/                  # App configuration
│   ├── constants/               # Constants & themes
│   │   ├── app.ts              # App metadata & feature flags
│   │   ├── routes.ts           # Typed route constants
│   │   ├── themes.ts           # Theme definitions
│   │   └── colors.ts           # Color palette
│   ├── hooks/                   # Custom React hooks (20+)
│   ├── lib/                     # Utilities & libraries
│   │   ├── i18n/               # Internationalization
│   │   ├── storage.ts          # MMKV storage
│   │   └── toast.ts            # Toast notifications
│   ├── services/               # API services
│   │   ├── api.ts             # Fetch client with auth
│   │   └── auth.ts            # Auth service
│   ├── translations/           # i18n translations
│   │   ├── en/                # English
│   │   └── es/                # Spanish
│   ├── types/                  # TypeScript definitions
│   └── utils/                  # Utility functions
├── __tests__/                   # Test files
├── assets/                      # Images, fonts, etc.
└── docs/                        # Documentation
```

## 🔧 Technology Stack

| Category  | Technology                                 |
| --------- | ------------------------------------------ |
| Framework | Expo SDK 54, React Native 0.81             |
| Language  | TypeScript 5.8                             |
| Routing   | Expo Router 6 (file-based)                 |
| Styling   | NativeWind 4 (Tailwind CSS)                |
| State     | Zustand 5 (global), React Query 5 (server) |
| Forms     | React Hook Form + Zod validation           |
| HTTP      | Native fetch with interceptors             |
| Storage   | Expo SecureStore, MMKV                     |
| Testing   | Jest + React Native Testing Library        |
| Linting   | ESLint + Prettier + Husky                  |

## 🧩 Component Library

### Layout Components

- `Screen` - Full-screen wrapper with backgrounds
- `ScreenHeader` - Custom header (greeting/title/profile variants)

### Input Components

- `Input` - Text input with icons & validation
- `SearchInput` - Search field with clear button
- `PhoneInput` - International phone input
- `PinInput` / `OTPInput` - Code input
- `DatePicker` / `TimePicker` - Date/time selection
- `Slider` / `RangeSlider` - Value sliders
- `Stepper` - Numeric stepper

### Selection Components

- `Checkbox` / `CheckboxGroup`
- `RadioGroup`
- `Select` / `MultiSelect`
- `SegmentedControl`
- `Switch`

### Display Components

- `Card` - Content container
- `Badge` / `StatusDot` - Status indicators
- `Avatar` - User avatars with fallback
- `ProgressBar` / `CircularProgress`
- `Rating` / `EmojiRating`
- `Skeleton` - Loading placeholders

### Feedback Components

- `Toast` - Notification toasts
- `Modal` / `BottomSheet` / `ActionSheet`
- `Tooltip` / `Popover`
- `EmptyState` - Empty content placeholder

### Navigation Components

- `Tabs` - Tab navigation (3 variants)
- `Accordion` - Collapsible sections
- `ListItem` - List rows with actions

### Other Components

- `Button` - 6 variants, 3 sizes
- `Chip` - Tag/filter chips
- `Separator` - Visual divider
- `FAB` - Floating action button
- `SwipeableRow` - Swipe actions
- `VirtualizedList` - FlashList wrapper
- `Icon` - Cross-platform icons (SF Symbols + MaterialIcons)

## 🪝 Custom Hooks

### Core Hooks

- `useAuth` - Authentication state & actions
- `useDesignTheme` - Theme management
- `useLanguage` - i18n language switching
- `useNetworkStatus` - Network connectivity

### Feature Hooks

- `useBiometric` - Face ID / Touch ID
- `useImagePicker` - Camera & gallery
- `usePermissions` - Permission requests
- `usePushNotifications` - Push notification handling
- `useDeepLink` - Deep link handling
- `useShare` - Native share sheet
- `useClipboard` - Clipboard access

### Utility Hooks

- `useDebounce` / `useDebouncedCallback`
- `useKeyboard` - Keyboard state
- `useDimensions` - Screen dimensions
- `useRefreshControl` - Pull-to-refresh
- `useAppState` - App foreground/background
- `usePagination` - Infinite scroll
- `useCountdown` - Timer/countdown
- `useForm` - Form state management
- `useAnalytics` - Analytics tracking

## 🎨 Theming

Four built-in themes with easy switching:

| Style   | Mode  | Description                  |
| ------- | ----- | ---------------------------- |
| Glass   | Dark  | Translucent blur with glows  |
| Glass   | Light | Soft blur with subtle colors |
| Minimal | Dark  | Clean, solid dark surfaces   |
| Minimal | Light | Clean, warm light surfaces   |

```tsx
const { designStyle, colorMode, setDesignStyle, setColorMode } = useDesignTheme();

// Switch theme
setDesignStyle('glass'); // or 'minimal'
setColorMode('dark'); // or 'light'
```

## 🔐 Authentication

Pre-built auth flow with:

- Login / Register / Forgot Password screens
- JWT token management
- Secure token storage
- Auto token refresh
- Protected routes

```tsx
const { user, login, logout, isAuthenticated } = useAuth();

// Login
await login(email, password);

// Check auth
if (isAuthenticated) {
  // User is logged in
}
```

## 🌐 Internationalization

Built-in i18n with namespaced translations:

```tsx
const { t } = useTranslation('auth');
const { t: tc } = useTranslation('common');

// Use translations
<Text>{t('welcomeBack')}</Text>
<Text>{tc('settings')}</Text>
```

Add translations in `src/translations/{lang}/{namespace}.json`

## 📱 Deep Linking

Configured for both URL schemes and universal links:

```tsx
const { createDeepLink, createUniversalLink } = useDeepLink();

// Create links
const appLink = createDeepLink('/profile', { id: '123' });
const webLink = createUniversalLink('/profile', { id: '123' });
```

## 🔔 Push Notifications

Ready for Expo push notifications:

```tsx
const { expoPushToken, scheduleLocalNotification } = usePushNotifications();

// Send token to backend
if (expoPushToken) {
  await api.post('/devices', { push_token: expoPushToken });
}

// Local notification
await scheduleLocalNotification('Title', 'Body', { route: '/profile' });
```

## 📊 Analytics

Pluggable analytics system:

```tsx
const { track, screen, identify } = useAnalytics();

// Track events
track('button_click', { button: 'submit' });
screen('HomeScreen');
identify(userId, { email, plan });
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Integration tests only
npm run test:integration
```

## 🚢 Building & Deployment

```bash
# Development build
npm run build:dev

# Preview build (internal testing)
npm run build:preview

# Production build
npm run build:prod

# OTA update
npm run update
```

## 📝 Scripts

| Command             | Description             |
| ------------------- | ----------------------- |
| `npm start`         | Start Expo dev server   |
| `npm run ios`       | Run on iOS simulator    |
| `npm run android`   | Run on Android emulator |
| `npm run lint`      | Run ESLint              |
| `npm run format`    | Format with Prettier    |
| `npm run typecheck` | TypeScript type check   |
| `npm test`          | Run tests               |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

Built with ❤️ using [Expo](https://expo.dev) and [React Native](https://reactnative.dev)
