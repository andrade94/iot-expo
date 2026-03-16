import { useColorScheme, colorScheme } from 'nativewind';
import { appStorage, StorageKeys } from '@/src/lib/storage';

type ThemeMode = 'light' | 'dark' | 'system';

/**
 * Initialize theme from MMKV before first render.
 * Call alongside `initializeAuth()` in the root layout.
 */
export function initializeTheme() {
  const stored = appStorage.getString(StorageKeys.THEME_MODE) as ThemeMode | undefined;
  if (stored === 'light' || stored === 'dark') {
    colorScheme.set(stored);
  }
  // 'system' or undefined → let NativeWind follow the OS preference
}

/**
 * Get the stored theme preference from storage.
 */
function getStoredThemeMode(): ThemeMode {
  const stored = appStorage.getString(StorageKeys.THEME_MODE) as ThemeMode | undefined;
  return stored ?? 'system';
}

/**
 * Hook that wraps NativeWind's `useColorScheme()` and adds persistence.
 */
export function useTheme() {
  const { colorScheme: currentScheme, setColorScheme } = useColorScheme();

  // Get the user's preference (which may be 'system')
  const themeMode = getStoredThemeMode();

  const setTheme = (mode: ThemeMode) => {
    if (mode === 'system') {
      setColorScheme('system');
      appStorage.remove(StorageKeys.THEME_MODE);
    } else {
      setColorScheme(mode);
      appStorage.setString(StorageKeys.THEME_MODE, mode);
    }
  };

  const toggleTheme = () => {
    const next = currentScheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  const isDark = currentScheme === 'dark';

  return {
    colorScheme: currentScheme, // The resolved theme: 'light' | 'dark'
    themeMode, // The user's preference: 'light' | 'dark' | 'system'
    isDark,
    setTheme,
    toggleTheme,
  };
}
