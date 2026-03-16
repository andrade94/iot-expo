import { Platform } from 'react-native';

type ToastPreset = 'done' | 'error' | 'none';

let Burnt: typeof import('burnt') | null = null;

// Try to load Burnt (only works in dev client builds, not Expo Go)
try {
  Burnt = require('burnt');
} catch {
  // Burnt not available (Expo Go), will use in-app fallback
}

/**
 * In-app toast fallback reference.
 * Set by ToastProvider on mount so toast functions work outside React components.
 */
let inAppToast: {
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
} | null = null;

/**
 * Register the in-app toast provider (called by ToastProvider on mount).
 * This enables showToast/showErrorToast/showSuccessToast to work everywhere,
 * even outside React components, with a non-blocking in-app toast.
 */
export function registerInAppToast(toast: NonNullable<typeof inAppToast>) {
  inAppToast = toast;
}

function fallbackToast(
  title: string,
  message?: string,
  type: 'success' | 'error' | 'info' = 'info',
) {
  if (inAppToast) {
    inAppToast[type](title, message);
  } else if (Platform.OS === 'web') {
    console.log(`[Toast] ${title}${message ? `: ${message}` : ''}`);
  } else {
    // Last resort: console only (avoid blocking Alert.alert)
    console.log(`[Toast] ${title}${message ? `: ${message}` : ''}`);
  }
}

export function showToast(title: string, opts?: { message?: string; preset?: ToastPreset }) {
  if (Burnt) {
    Burnt.toast({ title, message: opts?.message, preset: opts?.preset ?? 'none' });
  } else {
    fallbackToast(title, opts?.message, 'info');
  }
}

export function showSuccessToast(title: string, message?: string) {
  if (Burnt) {
    Burnt.toast({ title, message, preset: 'done' });
  } else {
    fallbackToast(title, message, 'success');
  }
}

export function showErrorToast(title: string, message?: string) {
  if (Burnt) {
    Burnt.toast({ title, message, preset: 'error' });
  } else {
    fallbackToast(title, message, 'error');
  }
}
