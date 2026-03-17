/**
 * Typed Route Constants — Astrea IoT Mobile App
 */

export const AUTH_ROUTES = {
  LOGIN: '/(auth)/login',
  REGISTER: '/(auth)/register',
  FORGOT_PASSWORD: '/(auth)/forgot-password',
} as const;

export const TAB_ROUTES = {
  INDEX: '/(tabs)',
  HOME: '/(tabs)',
  ALERTS: '/(tabs)/alerts',
  WORK_ORDERS: '/(tabs)/work-orders',
  PROFILE: '/(tabs)/profile',
} as const;

export const MODAL_ROUTES = {} as const;

export const STACK_ROUTES = {
  ALERT_DETAIL: '/alert/[id]',
  WORK_ORDER_DETAIL: '/work-order/[id]',
  SITE_DETAIL: '/site/[id]',
  DEVICE_DETAIL: '/device/[id]',
  FLOOR_PLAN: '/site/[id]/floor-plan',
  CREATE_WORK_ORDER: '/create-work-order',
  ZONE_DETAIL: '/zone',
  NOTIFICATIONS: '/notifications',
} as const;

export const ROUTES = {
  AUTH: AUTH_ROUTES,
  TABS: TAB_ROUTES,
  MODALS: MODAL_ROUTES,
  STACK: STACK_ROUTES,

  withParams: {
    alert: (id: number) => `/alert/${id}` as const,
    workOrder: (id: number) => `/work-order/${id}` as const,
    site: (id: number) => `/site/${id}` as const,
    device: (id: number) => `/device/${id}` as const,
    floorPlan: (siteId: number) => `/site/${siteId}/floor-plan` as const,
    zone: (siteId: number, zoneName: string) => `/zone?siteId=${siteId}&zoneName=${encodeURIComponent(zoneName)}` as string,
  },
} as const;

export type AuthRoute = (typeof AUTH_ROUTES)[keyof typeof AUTH_ROUTES];
export type TabRoute = (typeof TAB_ROUTES)[keyof typeof TAB_ROUTES];
export type ModalRoute = (typeof MODAL_ROUTES)[keyof typeof MODAL_ROUTES];
export type StackRoute = (typeof STACK_ROUTES)[keyof typeof STACK_ROUTES];
export type AppRoute = AuthRoute | TabRoute | ModalRoute | StackRoute;

export const ROUTE_META: Record<string, { title: string; analyticsName: string; requiresAuth: boolean }> = {
  [AUTH_ROUTES.LOGIN]: { title: 'Login', analyticsName: 'login_screen', requiresAuth: false },
  [AUTH_ROUTES.REGISTER]: { title: 'Register', analyticsName: 'register_screen', requiresAuth: false },
  [AUTH_ROUTES.FORGOT_PASSWORD]: { title: 'Forgot Password', analyticsName: 'forgot_password_screen', requiresAuth: false },
  [TAB_ROUTES.HOME]: { title: 'Home', analyticsName: 'home_screen', requiresAuth: true },
  [TAB_ROUTES.ALERTS]: { title: 'Alerts', analyticsName: 'alerts_screen', requiresAuth: true },
  [TAB_ROUTES.WORK_ORDERS]: { title: 'Work Orders', analyticsName: 'work_orders_screen', requiresAuth: true },
  [TAB_ROUTES.PROFILE]: { title: 'Profile', analyticsName: 'profile_screen', requiresAuth: true },
};

export function routeRequiresAuth(route: string): boolean {
  return ROUTE_META[route]?.requiresAuth ?? true;
}

export function getRouteTitle(route: string): string {
  return ROUTE_META[route]?.title ?? 'Astrea';
}

export function getRouteAnalyticsName(route: string): string {
  return ROUTE_META[route]?.analyticsName ?? route.replace(/[^a-zA-Z0-9]/g, '_');
}

export function isAuthRoute(route: string): boolean {
  return Object.values(AUTH_ROUTES).includes(route as AuthRoute);
}

export function isTabRoute(route: string): boolean {
  return Object.values(TAB_ROUTES).includes(route as TabRoute);
}

export default ROUTES;
