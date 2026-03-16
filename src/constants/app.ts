import Constants from 'expo-constants';

/**
 * App Configuration Constants
 * Central place for app metadata and configuration
 */
export const APP_CONFIG = {
  // App Identity
  name: 'Expo Mobile Template',
  displayName: 'Mobile App',
  bundleId: Constants.expoConfig?.ios?.bundleIdentifier ?? 'com.yourcompany.app',
  packageName: Constants.expoConfig?.android?.package ?? 'com.yourcompany.app',

  // Version Info
  version: Constants.expoConfig?.version ?? '1.0.0',
  buildNumber: Constants.expoConfig?.ios?.buildNumber ?? '1',
  versionCode: Constants.expoConfig?.android?.versionCode ?? 1,

  // Support & Legal
  supportEmail: 'support@example.com',
  feedbackEmail: 'feedback@example.com',
  privacyUrl: 'https://example.com/privacy',
  termsUrl: 'https://example.com/terms',
  helpUrl: 'https://example.com/help',

  // Social Links
  social: {
    twitter: 'https://twitter.com/yourapp',
    instagram: 'https://instagram.com/yourapp',
    facebook: 'https://facebook.com/yourapp',
    github: 'https://github.com/yourcompany/yourapp',
  },

  // App Store Links
  stores: {
    appStore: 'https://apps.apple.com/app/idYOUR_APP_ID',
    playStore: 'https://play.google.com/store/apps/details?id=com.yourcompany.app',
  },

  // Feature Flags (can be overridden by env vars)
  features: {
    enableAnalytics: process.env.EXPO_PUBLIC_ENABLE_ANALYTICS === 'true',
    enablePushNotifications: process.env.EXPO_PUBLIC_ENABLE_PUSH_NOTIFICATIONS === 'true',
    enableBiometrics: true,
    enableDarkMode: true,
    enableOfflineMode: true,
  },

  // Rate Limiting & Timeouts
  limits: {
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
    otpResendDelay: 60, // seconds
  },

  // Pagination Defaults
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },
} as const;

/**
 * Get the full app version string
 */
export function getAppVersion(): string {
  return `${APP_CONFIG.version} (${APP_CONFIG.buildNumber})`;
}

/**
 * Get the app store URL for the current platform
 */
export function getStoreUrl(): string {
  return process.env.EXPO_OS === 'ios' ? APP_CONFIG.stores.appStore : APP_CONFIG.stores.playStore;
}

/**
 * Check if a feature is enabled
 */
export function isFeatureEnabled(feature: keyof typeof APP_CONFIG.features): boolean {
  return APP_CONFIG.features[feature];
}

export default APP_CONFIG;
