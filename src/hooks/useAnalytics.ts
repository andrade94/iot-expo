import { useCallback } from 'react';
import { APP_CONFIG } from '@/src/constants/app';

/**
 * Analytics Event Types
 */
export type AnalyticsEvent =
  // Authentication Events
  | 'login'
  | 'logout'
  | 'signup'
  | 'password_reset'
  // Navigation Events
  | 'screen_view'
  | 'tab_change'
  // User Actions
  | 'button_click'
  | 'form_submit'
  | 'search'
  | 'share'
  // Feature Usage
  | 'feature_used'
  | 'settings_changed'
  // Errors
  | 'error'
  | 'api_error'
  // Custom Events
  | string;

/**
 * Analytics Event Properties
 */
export interface AnalyticsProperties {
  [key: string]: string | number | boolean | null | undefined;
}

/**
 * User Properties for identification
 */
export interface UserProperties {
  userId?: string;
  email?: string;
  name?: string;
  plan?: string;
  [key: string]: string | number | boolean | null | undefined;
}

/**
 * Analytics Provider Interface
 * Implement this interface for different analytics providers
 */
export interface AnalyticsProvider {
  initialize(): Promise<void>;
  identify(userId: string, properties?: UserProperties): void;
  track(event: AnalyticsEvent, properties?: AnalyticsProperties): void;
  screen(screenName: string, properties?: AnalyticsProperties): void;
  reset(): void;
}

/**
 * Console Analytics Provider (for development)
 * Logs all analytics events to console
 */
const consoleProvider: AnalyticsProvider = {
  initialize: async () => {
    console.log('📊 [Analytics] Initialized (console mode)');
  },
  identify: (userId, properties) => {
    console.log('📊 [Analytics] Identify:', { userId, ...properties });
  },
  track: (event, properties) => {
    console.log('📊 [Analytics] Track:', event, properties);
  },
  screen: (screenName, properties) => {
    console.log('📊 [Analytics] Screen:', screenName, properties);
  },
  reset: () => {
    console.log('📊 [Analytics] Reset');
  },
};

/**
 * Placeholder for Firebase Analytics
 * Uncomment and configure when ready to use
 */
// import analytics from '@react-native-firebase/analytics';
// const firebaseProvider: AnalyticsProvider = {
//   initialize: async () => {
//     await analytics().setAnalyticsCollectionEnabled(true);
//   },
//   identify: async (userId, properties) => {
//     await analytics().setUserId(userId);
//     if (properties) {
//       await analytics().setUserProperties(properties as Record<string, string>);
//     }
//   },
//   track: async (event, properties) => {
//     await analytics().logEvent(event, properties);
//   },
//   screen: async (screenName, properties) => {
//     await analytics().logScreenView({ screen_name: screenName, ...properties });
//   },
//   reset: async () => {
//     await analytics().resetAnalyticsData();
//   },
// };

/**
 * Placeholder for Mixpanel
 * Uncomment and configure when ready to use
 */
// import { Mixpanel } from 'mixpanel-react-native';
// const mixpanel = new Mixpanel('YOUR_MIXPANEL_TOKEN');
// const mixpanelProvider: AnalyticsProvider = { ... };

/**
 * Placeholder for Amplitude
 * Uncomment and configure when ready to use
 */
// import { Amplitude } from '@amplitude/react-native';
// const amplitudeProvider: AnalyticsProvider = { ... };

// Current active provider
let currentProvider: AnalyticsProvider = consoleProvider;

/**
 * Set the analytics provider
 */
export function setAnalyticsProvider(provider: AnalyticsProvider): void {
  currentProvider = provider;
}

/**
 * Initialize analytics
 */
export async function initializeAnalytics(): Promise<void> {
  if (!APP_CONFIG.features.enableAnalytics) {
    console.log('📊 [Analytics] Disabled by feature flag');
    return;
  }
  await currentProvider.initialize();
}

/**
 * useAnalytics Hook
 *
 * Provides analytics tracking functions for components
 *
 * @example
 * ```tsx
 * const { track, screen, identify } = useAnalytics();
 *
 * // Track an event
 * track('button_click', { button_name: 'submit' });
 *
 * // Track a screen view
 * screen('HomeScreen');
 *
 * // Identify a user
 * identify('user_123', { email: 'user@example.com' });
 * ```
 */
export function useAnalytics() {
  const isEnabled = APP_CONFIG.features.enableAnalytics;

  const track = useCallback(
    (event: AnalyticsEvent, properties?: AnalyticsProperties) => {
      if (!isEnabled) return;
      currentProvider.track(event, {
        timestamp: Date.now(),
        ...properties,
      });
    },
    [isEnabled],
  );

  const screen = useCallback(
    (screenName: string, properties?: AnalyticsProperties) => {
      if (!isEnabled) return;
      currentProvider.screen(screenName, properties);
    },
    [isEnabled],
  );

  const identify = useCallback(
    (userId: string, properties?: UserProperties) => {
      if (!isEnabled) return;
      currentProvider.identify(userId, properties);
    },
    [isEnabled],
  );

  const reset = useCallback(() => {
    if (!isEnabled) return;
    currentProvider.reset();
  }, [isEnabled]);

  // Convenience methods for common events
  const trackLogin = useCallback(
    (method: 'email' | 'google' | 'apple' | 'facebook' = 'email') => {
      track('login', { method });
    },
    [track],
  );

  const trackLogout = useCallback(() => {
    track('logout');
    reset();
  }, [track, reset]);

  const trackSignup = useCallback(
    (method: 'email' | 'google' | 'apple' | 'facebook' = 'email') => {
      track('signup', { method });
    },
    [track],
  );

  const trackError = useCallback(
    (error: Error | string, context?: string) => {
      track('error', {
        message: typeof error === 'string' ? error : error.message,
        context,
      });
    },
    [track],
  );

  const trackSearch = useCallback(
    (query: string, resultsCount?: number) => {
      track('search', { query, results_count: resultsCount });
    },
    [track],
  );

  const trackShare = useCallback(
    (contentType: string, method?: string) => {
      track('share', { content_type: contentType, method });
    },
    [track],
  );

  return {
    track,
    screen,
    identify,
    reset,
    // Convenience methods
    trackLogin,
    trackLogout,
    trackSignup,
    trackError,
    trackSearch,
    trackShare,
    // State
    isEnabled,
  };
}

export default useAnalytics;
