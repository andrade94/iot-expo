import { useColorScheme } from 'nativewind';

/**
 * Design tokens — mirrors tailwind.config.js theme.
 * Use these when you need colors outside of className (e.g. StatusBar, icons, charts).
 */

const shared = {
  primary: '#3B82F6', // blue-500
  primaryDark: '#2563EB', // blue-600
  primaryLight: '#60A5FA', // blue-400
  success: '#22C55E', // green-500
  warning: '#F59E0B', // amber-500
  error: '#EF4444', // red-500
  info: '#3B82F6', // blue-500
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const LightColors = {
  ...shared,
  background: '#FFFFFF', // white
  surface: '#F1F5F9', // slate-100
  surfaceLight: '#E2E8F0', // slate-200
  text: '#0F172A', // slate-900
  textSecondary: '#64748B', // slate-500
  textMuted: '#94A3B8', // slate-400
  border: '#CBD5E1', // slate-300
  borderLight: '#E2E8F0', // slate-200
  icon: '#64748B', // slate-500
  tabBarInactive: '#94A3B8', // slate-400
  placeholder: '#94A3B8', // slate-400
  statusBarStyle: 'dark' as const,
} as const;

export const DarkColors = {
  ...shared,
  background: '#0F172A', // slate-900
  surface: '#1E293B', // slate-800
  surfaceLight: '#334155', // slate-700
  text: '#F8FAFC', // slate-50
  textSecondary: '#94A3B8', // slate-400
  textMuted: '#64748B', // slate-500
  border: '#334155', // slate-700
  borderLight: '#475569', // slate-600
  icon: '#94A3B8', // slate-400
  tabBarInactive: '#64748B', // slate-500
  placeholder: '#64748B', // slate-500
  statusBarStyle: 'light' as const,
} as const;

/** Backwards-compatible default export (dark palette) */
export const Colors = DarkColors;

/**
 * Returns the correct color palette based on the current color scheme.
 */
export function useThemeColors() {
  const { colorScheme } = useColorScheme();
  return colorScheme === 'dark' ? DarkColors : LightColors;
}
