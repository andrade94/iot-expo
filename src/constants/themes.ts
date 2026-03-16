/**
 * Theme System
 *
 * Two design styles, each with light and dark modes:
 * - minimal: Clean, Apple-like sophistication
 * - glass: Premium glassmorphism with blur effects
 *
 * Each style has both light and dark variants:
 * - minimal-light, minimal-dark
 * - glass-light, glass-dark
 *
 * Usage: Import useDesignTheme() hook to access current theme
 */

export type DesignStyle = 'minimal' | 'glass';
export type ColorMode = 'light' | 'dark';
export type DesignTheme = 'minimal' | 'glass'; // Legacy support

export interface ThemeColors {
  // Backgrounds
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceHover: string;

  // Text
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;

  // Borders
  border: string;
  borderLight: string;
  borderFocus: string;

  // Primary accent
  primary: string;
  primaryLight: string;
  primaryDark: string;

  // Semantic colors
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  error: string;
  errorLight: string;

  // Component specific
  cardBackground: string;
  cardBorder: string;
  inputBackground: string;
  inputBorder: string;
  inputBorderFocus: string;

  // Blur settings
  blurTint: 'light' | 'dark';
  blurIntensity: number;
}

export interface ThemeSpacing {
  cardPadding: number;
  cardRadius: number;
  buttonRadius: number;
  inputRadius: number;
  badgeRadius: number;
}

export interface ThemeShadows {
  card: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  button: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export interface ThemeAnimations {
  // Duration presets (ms)
  duration: {
    instant: number;
    fast: number;
    normal: number;
    slow: number;
    verySlow: number;
  };
  // Spring physics for natural feel
  spring: {
    // Gentle - subtle feedback
    gentle: { friction: number; tension: number };
    // Snappy - responsive interactions
    snappy: { friction: number; tension: number };
    // Bouncy - playful elements
    bouncy: { friction: number; tension: number };
  };
  // Scale values for press feedback
  scale: {
    pressed: number;
    highlighted: number;
  };
  // Easing curves (for timing-based animations)
  easing: {
    // Smooth deceleration
    decelerate: string;
    // Quick start, smooth end
    accelerate: string;
    // Balanced
    standard: string;
  };
}

export interface ThemeConfig {
  name: DesignTheme;
  style: DesignStyle;
  isDark: boolean;
  colors: ThemeColors;
  spacing: ThemeSpacing;
  shadows: ThemeShadows;
  animations: ThemeAnimations;
  useGradients: boolean;
  useBlur: boolean;
}

// ============================================
// SHARED ANIMATION PRESETS
// ============================================

// Minimal theme - subtle, refined animations
const minimalAnimations: ThemeAnimations = {
  duration: {
    instant: 100,
    fast: 150,
    normal: 250,
    slow: 400,
    verySlow: 600,
  },
  spring: {
    gentle: { friction: 10, tension: 80 },
    snappy: { friction: 8, tension: 120 },
    bouncy: { friction: 6, tension: 140 },
  },
  scale: {
    pressed: 0.97,
    highlighted: 1.02,
  },
  easing: {
    decelerate: 'cubic-bezier(0.0, 0.0, 0.2, 1)',
    accelerate: 'cubic-bezier(0.4, 0.0, 1, 1)',
    standard: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
  },
};

// Glass theme - more expressive, fluid animations
const glassAnimations: ThemeAnimations = {
  duration: {
    instant: 100,
    fast: 180,
    normal: 300,
    slow: 500,
    verySlow: 800,
  },
  spring: {
    gentle: { friction: 12, tension: 60 },
    snappy: { friction: 8, tension: 100 },
    bouncy: { friction: 5, tension: 120 },
  },
  scale: {
    pressed: 0.96,
    highlighted: 1.03,
  },
  easing: {
    decelerate: 'cubic-bezier(0.0, 0.0, 0.1, 1)',
    accelerate: 'cubic-bezier(0.3, 0.0, 1, 1)',
    standard: 'cubic-bezier(0.3, 0.0, 0.1, 1)',
  },
};

// ============================================
// MINIMAL LIGHT THEME
// Clean, warm, Apple-like sophistication
// ============================================
export const minimalLightTheme: ThemeConfig = {
  name: 'minimal',
  style: 'minimal',
  isDark: false,
  colors: {
    // Backgrounds - warm, creamy whites
    background: '#fafaf9',
    backgroundSecondary: '#ffffff',
    surface: '#f5f5f4',
    surfaceHover: '#e7e5e4',

    // Text - rich, warm blacks
    text: '#1c1917',
    textSecondary: '#57534e',
    textMuted: '#a8a29e',
    textInverse: '#ffffff',

    // Borders - subtle, refined
    border: '#e7e5e4',
    borderLight: '#f5f5f4',
    borderFocus: '#1c1917',

    // Primary accent - elegant teal
    primary: '#0d9488',
    primaryLight: '#14b8a6',
    primaryDark: '#0f766e',

    // Semantic colors - sophisticated tones
    success: '#059669',
    successLight: '#d1fae5',
    warning: '#d97706',
    warningLight: '#fef3c7',
    error: '#dc2626',
    errorLight: '#fee2e2',

    // Component specific - refined surfaces
    cardBackground: '#ffffff',
    cardBorder: '#e7e5e4',
    inputBackground: '#ffffff',
    inputBorder: '#d6d3d1',
    inputBorderFocus: '#0d9488',

    // Blur settings
    blurTint: 'light',
    blurIntensity: 0,
  },
  spacing: {
    cardPadding: 24,
    cardRadius: 20,
    buttonRadius: 14,
    inputRadius: 14,
    badgeRadius: 8,
  },
  shadows: {
    card: {
      shadowColor: '#1c1917',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 3,
    },
    button: {
      shadowColor: '#1c1917',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 2,
    },
  },
  animations: minimalAnimations,
  useGradients: true,
  useBlur: false,
};

// ============================================
// MINIMAL DARK THEME
// Clean, sophisticated dark mode
// ============================================
export const minimalDarkTheme: ThemeConfig = {
  name: 'minimal',
  style: 'minimal',
  isDark: true,
  colors: {
    // Backgrounds - rich, warm darks
    background: '#1c1917',
    backgroundSecondary: '#292524',
    surface: '#292524',
    surfaceHover: '#44403c',

    // Text - warm whites
    text: '#fafaf9',
    textSecondary: '#d6d3d1',
    textMuted: '#78716c',
    textInverse: '#1c1917',

    // Borders - subtle warm
    border: '#44403c',
    borderLight: '#292524',
    borderFocus: '#fafaf9',

    // Primary accent - elegant teal
    primary: '#14b8a6',
    primaryLight: '#2dd4bf',
    primaryDark: '#0d9488',

    // Semantic colors
    success: '#10b981',
    successLight: 'rgba(16,185,129,0.15)',
    warning: '#f59e0b',
    warningLight: 'rgba(245,158,11,0.15)',
    error: '#ef4444',
    errorLight: 'rgba(239,68,68,0.15)',

    // Component specific
    cardBackground: '#292524',
    cardBorder: '#44403c',
    inputBackground: '#292524',
    inputBorder: '#44403c',
    inputBorderFocus: '#14b8a6',

    // Blur settings
    blurTint: 'dark',
    blurIntensity: 0,
  },
  spacing: {
    cardPadding: 24,
    cardRadius: 20,
    buttonRadius: 14,
    inputRadius: 14,
    badgeRadius: 8,
  },
  shadows: {
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 12,
      elevation: 3,
    },
    button: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 2,
    },
  },
  animations: minimalAnimations,
  useGradients: true,
  useBlur: false,
};

// ============================================
// GLASS LIGHT THEME
// Frosted glass on light backgrounds
// ============================================
export const glassLightTheme: ThemeConfig = {
  name: 'glass',
  style: 'glass',
  isDark: false,
  colors: {
    // Backgrounds - soft, airy whites
    background: '#f8fafc',
    backgroundSecondary: '#ffffff',
    surface: 'rgba(255,255,255,0.7)',
    surfaceHover: 'rgba(255,255,255,0.9)',

    // Text - cool slate
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#94a3b8',
    textInverse: '#ffffff',

    // Borders - frosted edges
    border: 'rgba(15,23,42,0.08)',
    borderLight: 'rgba(15,23,42,0.04)',
    borderFocus: '#0ea5e9',

    // Primary accent - vibrant cyan
    primary: '#0ea5e9',
    primaryLight: '#38bdf8',
    primaryDark: '#0284c7',

    // Semantic colors
    success: '#10b981',
    successLight: 'rgba(16,185,129,0.12)',
    warning: '#f59e0b',
    warningLight: 'rgba(245,158,11,0.12)',
    error: '#ef4444',
    errorLight: 'rgba(239,68,68,0.12)',

    // Component specific - frosted glass
    cardBackground: 'rgba(255,255,255,0.6)',
    cardBorder: 'rgba(15,23,42,0.06)',
    inputBackground: 'rgba(255,255,255,0.8)',
    inputBorder: 'rgba(15,23,42,0.1)',
    inputBorderFocus: '#0ea5e9',

    // Blur settings - light frosted
    blurTint: 'light',
    blurIntensity: 40,
  },
  spacing: {
    cardPadding: 24,
    cardRadius: 24,
    buttonRadius: 16,
    inputRadius: 16,
    badgeRadius: 20,
  },
  shadows: {
    card: {
      shadowColor: '#0f172a',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 24,
      elevation: 8,
    },
    button: {
      shadowColor: '#0ea5e9',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 12,
      elevation: 4,
    },
  },
  animations: glassAnimations,
  useGradients: true,
  useBlur: true,
};

// ============================================
// GLASS DARK THEME
// Premium dark glassmorphism with depth & glow
// ============================================
export const glassDarkTheme: ThemeConfig = {
  name: 'glass',
  style: 'glass',
  isDark: true,
  colors: {
    // Backgrounds - deeper, richer darks
    background: '#030712',
    backgroundSecondary: '#0f172a',
    surface: 'rgba(255,255,255,0.03)',
    surfaceHover: 'rgba(255,255,255,0.08)',

    // Text - higher contrast
    text: '#f8fafc',
    textSecondary: 'rgba(248,250,252,0.75)',
    textMuted: 'rgba(248,250,252,0.45)',
    textInverse: '#030712',

    // Borders - beveled glass effect
    border: 'rgba(255,255,255,0.12)',
    borderLight: 'rgba(255,255,255,0.06)',
    borderFocus: '#22d3ee',

    // Primary accent - vibrant cyan
    primary: '#22d3ee',
    primaryLight: '#67e8f9',
    primaryDark: '#06b6d4',

    // Semantic colors - more vibrant
    success: '#34d399',
    successLight: 'rgba(52,211,153,0.15)',
    warning: '#fbbf24',
    warningLight: 'rgba(251,191,36,0.15)',
    error: '#f87171',
    errorLight: 'rgba(248,113,113,0.15)',

    // Component specific - lighter glass
    cardBackground: 'rgba(255,255,255,0.04)',
    cardBorder: 'rgba(255,255,255,0.08)',
    inputBackground: 'rgba(255,255,255,0.04)',
    inputBorder: 'rgba(255,255,255,0.1)',
    inputBorderFocus: '#22d3ee',

    // Blur settings - stronger blur
    blurTint: 'dark',
    blurIntensity: 50,
  },
  spacing: {
    cardPadding: 24,
    cardRadius: 24,
    buttonRadius: 16,
    inputRadius: 16,
    badgeRadius: 20,
  },
  shadows: {
    card: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.4,
      shadowRadius: 24,
      elevation: 12,
    },
    button: {
      shadowColor: '#22d3ee',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  animations: glassAnimations,
  useGradients: true,
  useBlur: true,
};

// Legacy exports for backward compatibility
export const minimalTheme = minimalLightTheme;
export const glassTheme = glassDarkTheme;

// Theme map - all 4 variants
export const themeMatrix: Record<DesignStyle, Record<ColorMode, ThemeConfig>> = {
  minimal: {
    light: minimalLightTheme,
    dark: minimalDarkTheme,
  },
  glass: {
    light: glassLightTheme,
    dark: glassDarkTheme,
  },
};

// Legacy theme map for backward compatibility
export const themes: Record<DesignTheme, ThemeConfig> = {
  minimal: minimalLightTheme,
  glass: glassDarkTheme,
};

// Get theme config by style and mode
export function getThemeConfig(style: DesignStyle, colorMode: ColorMode): ThemeConfig {
  return themeMatrix[style][colorMode];
}

// ============================================
// GRADIENT PRESETS
// ============================================

// Gradients for dark themes
export const gradients = {
  // Primary - vibrant cyan
  primary: ['#22d3ee', '#06b6d4', '#0891b2'] as const,
  // Background - deep space
  background: ['#030712', '#0c1222', '#0f172a', '#0c1222'] as const,
  // Secondary - purple/violet
  secondary: ['#a78bfa', '#8b5cf6', '#7c3aed'] as const,
  // Semantic
  success: ['#34d399', '#10b981', '#059669'] as const,
  warning: ['#fbbf24', '#f59e0b', '#d97706'] as const,
  error: ['#f87171', '#ef4444', '#dc2626'] as const,
  // Accent glows
  glowCyan: ['rgba(34,211,238,0.4)', 'rgba(34,211,238,0)'] as const,
  glowPurple: ['rgba(139,92,246,0.3)', 'rgba(139,92,246,0)'] as const,
  glowPink: ['rgba(236,72,153,0.25)', 'rgba(236,72,153,0)'] as const,
};

// Gradients for light themes
export const lightGradients = {
  // Primary - cyan
  primary: ['#0ea5e9', '#0284c7', '#0369a1'] as const,
  // Background - soft whites
  background: ['#f8fafc', '#f1f5f9', '#f8fafc'] as const,
  // Semantic
  success: ['#10b981', '#059669', '#047857'] as const,
  warning: ['#f59e0b', '#d97706', '#b45309'] as const,
  error: ['#ef4444', '#dc2626', '#b91c1c'] as const,
  // Accent glows (subtle for light)
  glowCyan: ['rgba(14,165,233,0.15)', 'rgba(14,165,233,0)'] as const,
  glowPurple: ['rgba(139,92,246,0.12)', 'rgba(139,92,246,0)'] as const,
};

// Gradients for minimal theme
export const minimalGradients = {
  // Background - subtle warm gradient
  background: ['#fafaf9', '#f5f5f4', '#fafaf9'] as const,
  // Dark background
  backgroundDark: ['#1c1917', '#292524', '#1c1917'] as const,
  // Primary button - elegant teal
  primary: ['#14b8a6', '#0d9488', '#0f766e'] as const,
  // Accent overlays - very subtle
  warmGlow: ['rgba(245,158,11,0.04)', 'rgba(245,158,11,0)'] as const,
  coolGlow: ['rgba(13,148,136,0.05)', 'rgba(13,148,136,0)'] as const,
  // Dark mode glows
  warmGlowDark: ['rgba(245,158,11,0.08)', 'rgba(245,158,11,0)'] as const,
  coolGlowDark: ['rgba(20,184,166,0.1)', 'rgba(20,184,166,0)'] as const,
  // Card highlight
  cardHighlight: ['rgba(255,255,255,0.8)', 'rgba(255,255,255,0)'] as const,
  cardHighlightDark: ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0)'] as const,
};
