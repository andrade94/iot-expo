/**
 * Typed Route Constants
 *
 * Centralized route definitions for type-safe navigation.
 * Use these constants instead of hardcoding route strings.
 *
 * @example
 * ```tsx
 * import { ROUTES } from '@/src/constants/routes';
 * import { useRouter } from 'expo-router';
 *
 * const router = useRouter();
 *
 * // Navigate to a route
 * router.push(ROUTES.TABS.HOME);
 *
 * // Navigate with params
 * router.push(ROUTES.withParams.item('123'));
 * ```
 */

/**
 * Auth Routes
 */
export const AUTH_ROUTES = {
  LOGIN: '/(auth)/login',
  REGISTER: '/(auth)/register',
  FORGOT_PASSWORD: '/(auth)/forgot-password',
} as const;

/**
 * Tab Routes
 */
export const TAB_ROUTES = {
  INDEX: '/(tabs)',
  HOME: '/(tabs)',
  EXPLORE: '/(tabs)/explore',
  PROFILE: '/(tabs)/profile',
  SETTINGS: '/(tabs)/settings',
  SHOWCASE: '/(tabs)/showcase',
} as const;

/**
 * Modal Routes (if any)
 */
export const MODAL_ROUTES = {
  // Example: PHOTO_VIEWER: '/modals/photo-viewer',
} as const;

/**
 * Stack Routes (nested screens within tabs)
 */
export const STACK_ROUTES = {
  // Example: ITEM_DETAIL: '/(tabs)/item/[id]',
  // Example: USER_PROFILE: '/(tabs)/user/[username]',
} as const;

/**
 * All Routes Combined
 */
export const ROUTES = {
  AUTH: AUTH_ROUTES,
  TABS: TAB_ROUTES,
  MODALS: MODAL_ROUTES,
  STACK: STACK_ROUTES,

  /**
   * Helper functions for routes with parameters
   */
  withParams: {
    /**
     * Generate item detail route
     * @example ROUTES.withParams.item('123') => '/(tabs)/item/123'
     */
    // item: (id: string) => `/(tabs)/item/${id}` as const,
    /**
     * Generate user profile route
     * @example ROUTES.withParams.user('johndoe') => '/(tabs)/user/johndoe'
     */
    // user: (username: string) => `/(tabs)/user/${username}` as const,
  },
} as const;

/**
 * Route Types
 */
export type AuthRoute = (typeof AUTH_ROUTES)[keyof typeof AUTH_ROUTES];
export type TabRoute = (typeof TAB_ROUTES)[keyof typeof TAB_ROUTES];
export type ModalRoute = (typeof MODAL_ROUTES)[keyof typeof MODAL_ROUTES];
export type StackRoute = (typeof STACK_ROUTES)[keyof typeof STACK_ROUTES];
export type AppRoute = AuthRoute | TabRoute | ModalRoute | StackRoute;

/**
 * Route metadata for analytics, breadcrumbs, etc.
 */
export const ROUTE_META: Record<
  string,
  {
    title: string;
    analyticsName: string;
    requiresAuth: boolean;
  }
> = {
  [AUTH_ROUTES.LOGIN]: {
    title: 'Login',
    analyticsName: 'login_screen',
    requiresAuth: false,
  },
  [AUTH_ROUTES.REGISTER]: {
    title: 'Register',
    analyticsName: 'register_screen',
    requiresAuth: false,
  },
  [AUTH_ROUTES.FORGOT_PASSWORD]: {
    title: 'Forgot Password',
    analyticsName: 'forgot_password_screen',
    requiresAuth: false,
  },
  [TAB_ROUTES.HOME]: {
    title: 'Home',
    analyticsName: 'home_screen',
    requiresAuth: true,
  },
  [TAB_ROUTES.EXPLORE]: {
    title: 'Explore',
    analyticsName: 'explore_screen',
    requiresAuth: true,
  },
  [TAB_ROUTES.PROFILE]: {
    title: 'Profile',
    analyticsName: 'profile_screen',
    requiresAuth: true,
  },
  [TAB_ROUTES.SETTINGS]: {
    title: 'Settings',
    analyticsName: 'settings_screen',
    requiresAuth: true,
  },
  [TAB_ROUTES.SHOWCASE]: {
    title: 'Component Showcase',
    analyticsName: 'showcase_screen',
    requiresAuth: true,
  },
};

/**
 * Check if a route requires authentication
 */
export function routeRequiresAuth(route: string): boolean {
  return ROUTE_META[route]?.requiresAuth ?? true;
}

/**
 * Get route title
 */
export function getRouteTitle(route: string): string {
  return ROUTE_META[route]?.title ?? 'App';
}

/**
 * Get route analytics name
 */
export function getRouteAnalyticsName(route: string): string {
  return ROUTE_META[route]?.analyticsName ?? route.replace(/[^a-zA-Z0-9]/g, '_');
}

/**
 * Check if a route is an auth route
 */
export function isAuthRoute(route: string): boolean {
  return Object.values(AUTH_ROUTES).includes(route as AuthRoute);
}

/**
 * Check if a route is a tab route
 */
export function isTabRoute(route: string): boolean {
  return Object.values(TAB_ROUTES).includes(route as TabRoute);
}

export default ROUTES;
