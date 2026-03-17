// Theme hooks
export { useTheme, initializeTheme } from './useTheme';
export { default as useDesignTheme } from './useDesignTheme';

// Utility hooks
export { useLanguage } from './useLanguage';
export { useNetworkStatus } from './useNetworkStatus';
export { default as useAuth, initializeAuth } from './useAuth';

// Debounce & Throttle
export { useDebounce, useDebouncedCallback, useThrottledCallback } from './useDebounce';

// Keyboard
export {
  useKeyboard,
  useDismissKeyboard,
  useKeyboardUtils,
  type KeyboardState,
} from './useKeyboard';

// Dimensions & Responsive
export {
  useDimensions,
  useResponsiveValue,
  useResponsiveSize,
  type DimensionsState,
} from './useDimensions';

// Refresh Control
export {
  useRefreshControl,
  useSimpleRefresh,
  type UseRefreshControlOptions,
  type UseRefreshControlReturn,
} from './useRefreshControl';

// Clipboard
export {
  useClipboard,
  copyToClipboard,
  type UseClipboardOptions,
  type UseClipboardReturn,
} from './useClipboard';

// App State
export {
  useAppState,
  useOnForeground,
  useOnBackground,
  useBackgroundTime,
  type UseAppStateOptions,
  type UseAppStateReturn,
} from './useAppState';

// Form
export { useForm, useField, type UseFormOptions, type UseFormReturn } from './useForm';

// Biometric Authentication
export { useBiometric, type BiometricType, type UseBiometricReturn } from './useBiometric';

// Image Picker
export {
  useImagePicker,
  pickSingleImage,
  type ImagePickerOptions,
  type PickedImage,
  type UseImagePickerReturn,
} from './useImagePicker';

// Pagination
export {
  usePagination,
  createOnEndReachedHandler,
  type PaginationState,
  type UsePaginationOptions,
  type UsePaginationReturn,
} from './usePagination';

// Permissions
export {
  usePermissions,
  getPermissionName,
  getPermissionExplanation,
  type PermissionType,
  type PermissionStatus,
  type PermissionState,
  type UsePermissionsReturn,
} from './usePermissions';

// Countdown Timer
export {
  useCountdown,
  useSimpleCountdown,
  useResendTimer,
  type UseCountdownOptions,
  type UseCountdownReturn,
} from './useCountdown';

// Share
export {
  useShare,
  shareContent,
  shareApp,
  type ShareOptions,
  type ShareFileOptions,
  type UseShareReturn,
} from './useShare';

// Analytics
export {
  useAnalytics,
  initializeAnalytics,
  setAnalyticsProvider,
  type AnalyticsEvent,
  type AnalyticsProperties,
  type UserProperties,
  type AnalyticsProvider,
} from './useAnalytics';

// Push Notifications
export {
  usePushNotifications,
  registerForPushNotificationsAsync,
  sendTestNotification,
  sendPushNotification,
  type NotificationData,
  type PushNotificationState,
} from './usePushNotifications';

// Deep Linking
export {
  useDeepLink,
  parseDeepLink,
  createDeepLink,
  createUniversalLink,
  getRouteForPath,
  DEEP_LINK_CONFIG,
  DEEP_LINK_ROUTES,
  type ParsedDeepLink,
} from './useDeepLink';

// Async
export { useAsync, type AsyncState, type UseAsyncReturn } from './useAsync';

// Interval & Timeout
export { useInterval } from './useInterval';
export { useTimeout, useTimeoutFn } from './useTimeout';

// App Updates (OTA)
export { useAppUpdate, type UseAppUpdateReturn } from './useAppUpdate';

// Offline Sync
export { useOfflineSync } from './useOfflineSync';
