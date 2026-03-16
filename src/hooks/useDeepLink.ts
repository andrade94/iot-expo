import { useEffect, useCallback, useState } from 'react';
import * as Linking from 'expo-linking';
import { useRouter, useSegments, type Href } from 'expo-router';

/**
 * Deep Link Configuration
 */
export const DEEP_LINK_CONFIG = {
  // Your app's URL scheme (must match app.config.ts)
  scheme: 'expomobiletemplate',

  // Your website domain for universal links
  domain: 'yourdomain.com',

  // Path prefix for web URLs that should open the app
  webPathPrefix: '/app',
} as const;

/**
 * Parsed Deep Link
 */
export interface ParsedDeepLink {
  url: string;
  hostname: string | null;
  path: string;
  queryParams: Record<string, string>;
  isExternalLink: boolean;
}

/**
 * Deep Link Route Mapping
 * Maps URL paths to app routes
 */
export const DEEP_LINK_ROUTES: Record<string, string> = {
  // Auth routes
  '/login': '/(auth)/login',
  '/register': '/(auth)/register',
  '/forgot-password': '/(auth)/forgot-password',
  '/reset-password': '/(auth)/forgot-password',

  // Tab routes
  '/': '/(tabs)',
  '/home': '/(tabs)',
  '/explore': '/(tabs)/explore',
  '/profile': '/(tabs)/profile',
  '/settings': '/(tabs)/settings',

  // Add your custom routes here
  // '/item/:id': '/(tabs)/item/[id]',
  // '/user/:username': '/(tabs)/user/[username]',
};

/**
 * Parse a deep link URL
 */
export function parseDeepLink(url: string): ParsedDeepLink {
  const parsed = Linking.parse(url);

  return {
    url,
    hostname: parsed.hostname,
    path: parsed.path ?? '/',
    queryParams: (parsed.queryParams as Record<string, string>) ?? {},
    isExternalLink: !url.startsWith(DEEP_LINK_CONFIG.scheme + '://'),
  };
}

/**
 * Get the app route for a deep link path
 */
export function getRouteForPath(path: string): string | null {
  // Direct match
  if (DEEP_LINK_ROUTES[path]) {
    return DEEP_LINK_ROUTES[path];
  }

  // Try to match parameterized routes
  for (const [pattern, route] of Object.entries(DEEP_LINK_ROUTES)) {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');

    if (patternParts.length !== pathParts.length) continue;

    let isMatch = true;
    const params: Record<string, string> = {};

    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        // This is a parameter
        const paramName = patternParts[i].slice(1);
        params[paramName] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        isMatch = false;
        break;
      }
    }

    if (isMatch) {
      // Replace route parameters with actual values
      let finalRoute = route;
      for (const [key, value] of Object.entries(params)) {
        finalRoute = finalRoute.replace(`[${key}]`, value);
      }
      return finalRoute;
    }
  }

  return null;
}

/**
 * Create a deep link URL
 */
export function createDeepLink(path: string, params?: Record<string, string>): string {
  let url = `${DEEP_LINK_CONFIG.scheme}://${path}`;

  if (params && Object.keys(params).length > 0) {
    const queryString = Object.entries(params)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    url += `?${queryString}`;
  }

  return url;
}

/**
 * Create a universal link URL (for sharing)
 */
export function createUniversalLink(path: string, params?: Record<string, string>): string {
  let url = `https://${DEEP_LINK_CONFIG.domain}${DEEP_LINK_CONFIG.webPathPrefix}${path}`;

  if (params && Object.keys(params).length > 0) {
    const queryString = Object.entries(params)
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
      .join('&');
    url += `?${queryString}`;
  }

  return url;
}

/**
 * useDeepLink Hook
 *
 * Handles deep linking and universal links in the app
 *
 * @example
 * ```tsx
 * const { initialUrl, latestUrl, handleDeepLink } = useDeepLink();
 *
 * // The hook automatically handles navigation for incoming deep links
 *
 * // Create shareable links
 * const shareLink = createUniversalLink('/profile', { id: userId });
 * ```
 */
export function useDeepLink() {
  const router = useRouter();
  const segments = useSegments();
  const [initialUrl, setInitialUrl] = useState<string | null>(null);
  const [latestUrl, setLatestUrl] = useState<string | null>(null);

  /**
   * Handle an incoming deep link
   */
  const handleDeepLink = useCallback(
    (url: string) => {
      console.log('🔗 [DeepLink] Handling:', url);
      setLatestUrl(url);

      const parsed = parseDeepLink(url);
      console.log('🔗 [DeepLink] Parsed:', parsed);

      // Get the app route for this path
      const route = getRouteForPath(parsed.path);

      if (route) {
        console.log('🔗 [DeepLink] Navigating to:', route);
        const queryStr = Object.keys(parsed.queryParams).length
          ? '?' + new URLSearchParams(parsed.queryParams).toString()
          : '';
        router.push((route + queryStr) as Href);
      } else {
        console.log('🔗 [DeepLink] No route found for path:', parsed.path);
      }
    },
    [router],
  );

  // Handle initial URL (app opened via deep link)
  useEffect(() => {
    const getInitialURL = async () => {
      const url = await Linking.getInitialURL();
      if (url) {
        console.log('🔗 [DeepLink] Initial URL:', url);
        setInitialUrl(url);
        // Delay navigation to ensure app is ready
        setTimeout(() => handleDeepLink(url), 100);
      }
    };

    getInitialURL();
  }, [handleDeepLink]);

  // Listen for incoming deep links while app is running
  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      console.log('🔗 [DeepLink] Incoming URL:', url);
      handleDeepLink(url);
    });

    return () => subscription.remove();
  }, [handleDeepLink]);

  /**
   * Open a URL (external or deep link)
   */
  const openUrl = useCallback(async (url: string) => {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      console.warn('🔗 [DeepLink] Cannot open URL:', url);
    }
  }, []);

  /**
   * Open app settings
   */
  const openSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  return {
    // State
    initialUrl,
    latestUrl,
    currentPath: '/' + segments.join('/'),

    // Actions
    handleDeepLink,
    openUrl,
    openSettings,

    // Utilities
    parseDeepLink,
    createDeepLink,
    createUniversalLink,
    getRouteForPath,
  };
}

export default useDeepLink;
