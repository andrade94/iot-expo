import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DesignTheme,
  DesignStyle,
  ColorMode,
  ThemeConfig,
  getThemeConfig,
  glassDarkTheme,
} from '../constants/themes';

interface DesignThemeState {
  // New: separate style and color mode
  designStyle: DesignStyle;
  colorMode: ColorMode;

  // Legacy: combined theme name (for backward compatibility)
  designTheme: DesignTheme;

  // Computed config based on style + colorMode
  config: ThemeConfig;

  // Setters
  setDesignStyle: (style: DesignStyle) => void;
  setColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;

  // Legacy setter (for backward compatibility)
  setDesignTheme: (theme: DesignTheme) => void;
}

/**
 * Design Theme Store
 *
 * Manages the app's design language (minimal vs glass) and color mode (light vs dark)
 * Persists choices to AsyncStorage
 *
 * Usage:
 * const { designStyle, colorMode, config, setDesignStyle, setColorMode, toggleColorMode } = useDesignTheme();
 *
 * Legacy usage (still supported):
 * const { designTheme, config, setDesignTheme } = useDesignTheme();
 */
const useDesignTheme = create<DesignThemeState>()(
  persist(
    (set, get) => ({
      // Default to glass style with dark mode
      designStyle: 'glass',
      colorMode: 'dark',
      designTheme: 'glass',
      config: glassDarkTheme,

      setDesignStyle: (style: DesignStyle) => {
        const { colorMode } = get();
        set({
          designStyle: style,
          designTheme: style,
          config: getThemeConfig(style, colorMode),
        });
      },

      setColorMode: (mode: ColorMode) => {
        const { designStyle } = get();
        set({
          colorMode: mode,
          config: getThemeConfig(designStyle, mode),
        });
      },

      toggleColorMode: () => {
        const { colorMode, designStyle } = get();
        const newMode = colorMode === 'light' ? 'dark' : 'light';
        set({
          colorMode: newMode,
          config: getThemeConfig(designStyle, newMode),
        });
      },

      // Legacy setter for backward compatibility
      setDesignTheme: (theme: DesignTheme) => {
        const { colorMode } = get();
        set({
          designTheme: theme,
          designStyle: theme,
          config: getThemeConfig(theme, colorMode),
        });
      },
    }),
    {
      name: 'design-theme-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        designStyle: state.designStyle,
        colorMode: state.colorMode,
        designTheme: state.designTheme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Rehydrate the config based on stored style and colorMode
          state.config = getThemeConfig(state.designStyle, state.colorMode);
        }
      },
    },
  ),
);

export default useDesignTheme;

/**
 * Hook to get just the theme colors
 */
export function useDesignColors() {
  return useDesignTheme((state) => state.config.colors);
}

/**
 * Hook to get just the theme spacing
 */
export function useDesignSpacing() {
  return useDesignTheme((state) => state.config.spacing);
}

/**
 * Hook to check if using glass style
 */
export function useIsGlassTheme() {
  return useDesignTheme((state) => state.designStyle === 'glass');
}

/**
 * Hook to check if using dark mode
 */
export function useIsDarkMode() {
  return useDesignTheme((state) => state.colorMode === 'dark');
}

/**
 * Hook to get style and mode together
 */
export function useThemeMode() {
  return useDesignTheme((state) => ({
    style: state.designStyle,
    colorMode: state.colorMode,
    isDark: state.colorMode === 'dark',
    isGlass: state.designStyle === 'glass',
  }));
}

/**
 * Hook to get animation tokens
 */
export function useDesignAnimations() {
  return useDesignTheme((state) => state.config.animations);
}

/**
 * Hook to get shadows
 */
export function useDesignShadows() {
  return useDesignTheme((state) => state.config.shadows);
}

/**
 * Hook to get the full theme config
 */
export function useThemeConfig() {
  return useDesignTheme((state) => state.config);
}
