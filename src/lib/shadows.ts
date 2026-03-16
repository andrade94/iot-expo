import { ViewStyle } from 'react-native';

/**
 * Shadow utility using CSS boxShadow syntax.
 *
 * Modern Expo/React Native apps should use boxShadow instead of legacy
 * shadowColor/shadowOffset/shadowOpacity/shadowRadius/elevation properties.
 *
 * boxShadow supports:
 * - Multiple shadows
 * - Inset shadows
 * - Better cross-platform consistency
 *
 * @example
 * <View style={{ boxShadow: shadows.sm }} />
 * <View style={{ boxShadow: shadows.md }} />
 * <View style={createShadow({ blur: 10, color: 'rgba(0,0,0,0.1)' })} />
 */

/**
 * Predefined shadow presets using boxShadow
 */
export const shadows = {
  /** No shadow */
  none: '0 0 0 rgba(0, 0, 0, 0)',

  /** Extra small shadow - subtle */
  xs: '0 1px 2px rgba(0, 0, 0, 0.05)',

  /** Small shadow - slight elevation */
  sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',

  /** Medium shadow - cards, buttons */
  md: '0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)',

  /** Large shadow - dropdowns, popovers */
  lg: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',

  /** Extra large shadow - modals */
  xl: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',

  /** 2XL shadow - large floating elements */
  '2xl': '0 25px 50px rgba(0, 0, 0, 0.25)',

  /** Inner shadow */
  inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.06)',

  /** Primary color glow */
  glow: '0 0 20px rgba(59, 130, 246, 0.5)',

  /** Success color glow */
  glowSuccess: '0 0 20px rgba(34, 197, 94, 0.5)',

  /** Error color glow */
  glowError: '0 0 20px rgba(239, 68, 68, 0.5)',
} as const;

/**
 * Dark mode shadow presets (softer shadows for dark backgrounds)
 */
export const shadowsDark = {
  none: '0 0 0 rgba(0, 0, 0, 0)',
  xs: '0 1px 2px rgba(0, 0, 0, 0.3)',
  sm: '0 1px 3px rgba(0, 0, 0, 0.4), 0 1px 2px rgba(0, 0, 0, 0.3)',
  md: '0 4px 6px rgba(0, 0, 0, 0.4), 0 2px 4px rgba(0, 0, 0, 0.3)',
  lg: '0 10px 15px rgba(0, 0, 0, 0.4), 0 4px 6px rgba(0, 0, 0, 0.3)',
  xl: '0 20px 25px rgba(0, 0, 0, 0.4), 0 10px 10px rgba(0, 0, 0, 0.3)',
  '2xl': '0 25px 50px rgba(0, 0, 0, 0.5)',
  inner: 'inset 0 2px 4px rgba(0, 0, 0, 0.3)',
  glow: '0 0 20px rgba(59, 130, 246, 0.4)',
  glowSuccess: '0 0 20px rgba(34, 197, 94, 0.4)',
  glowError: '0 0 20px rgba(239, 68, 68, 0.4)',
} as const;

/**
 * Shadow preset type
 */
export type ShadowPreset = keyof typeof shadows;

/**
 * Options for creating custom shadows
 */
export interface ShadowOptions {
  /** X offset */
  x?: number;
  /** Y offset */
  y?: number;
  /** Blur radius */
  blur?: number;
  /** Spread radius */
  spread?: number;
  /** Shadow color (use rgba for opacity) */
  color?: string;
  /** Inset shadow */
  inset?: boolean;
}

/**
 * Create a custom boxShadow string
 *
 * @example
 * createShadow({ y: 4, blur: 6, color: 'rgba(0,0,0,0.1)' })
 * // => '0 4px 6px rgba(0,0,0,0.1)'
 */
export function createShadow(options: ShadowOptions): string {
  const {
    x = 0,
    y = 0,
    blur = 0,
    spread = 0,
    color = 'rgba(0, 0, 0, 0.1)',
    inset = false,
  } = options;

  const insetStr = inset ? 'inset ' : '';
  return `${insetStr}${x}px ${y}px ${blur}px ${spread}px ${color}`;
}

/**
 * Combine multiple shadows
 *
 * @example
 * combineShadows(shadows.sm, createShadow({ blur: 20, color: 'rgba(59,130,246,0.2)' }))
 */
export function combineShadows(...shadowStrings: string[]): string {
  return shadowStrings.filter(Boolean).join(', ');
}

/**
 * Get shadow style object for use with style prop
 *
 * @example
 * <View style={getShadowStyle('md')} />
 * <View style={getShadowStyle('md', true)} /> // dark mode
 */
export function getShadowStyle(preset: ShadowPreset, isDark = false): ViewStyle {
  const shadowValue = isDark ? shadowsDark[preset] : shadows[preset];
  return { boxShadow: shadowValue } as ViewStyle;
}

/**
 * Hook-friendly shadow getter that respects theme
 *
 * @example
 * const { config } = useDesignTheme();
 * const shadow = getThemedShadow('md', config.isDark);
 */
export function getThemedShadow(preset: ShadowPreset, isDark: boolean): string {
  return isDark ? shadowsDark[preset] : shadows[preset];
}

/**
 * Convert legacy React Native shadow to boxShadow
 * Useful for migration from old shadow styles
 *
 * @deprecated Use boxShadow directly instead
 */
export function legacyToBoxShadow(legacy: {
  shadowColor?: string;
  shadowOffset?: { width: number; height: number };
  shadowOpacity?: number;
  shadowRadius?: number;
}): string {
  const {
    shadowColor = '#000',
    shadowOffset = { width: 0, height: 0 },
    shadowOpacity = 0,
    shadowRadius = 0,
  } = legacy;

  // Parse the color and apply opacity
  let color = shadowColor;
  if (shadowOpacity < 1) {
    // If it's a hex color, convert to rgba
    if (shadowColor.startsWith('#')) {
      const hex = shadowColor.slice(1);
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      color = `rgba(${r}, ${g}, ${b}, ${shadowOpacity})`;
    } else if (shadowColor.startsWith('rgb(')) {
      color = shadowColor.replace('rgb(', 'rgba(').replace(')', `, ${shadowOpacity})`);
    }
  }

  return `${shadowOffset.width}px ${shadowOffset.height}px ${shadowRadius}px ${color}`;
}
