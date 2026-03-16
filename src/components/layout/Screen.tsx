import {
  View,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { gradients, minimalGradients, lightGradients } from '@/src/constants/themes';

export interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  className?: string;
  contentClassName?: string;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

/**
 * Standard screen wrapper with SafeArea + optional keyboard avoidance + optional scroll.
 * Automatically adapts to the current design style and color mode.
 * Glass theme includes ambient glow effects for premium feel.
 *
 * Uses useWindowDimensions for responsive layouts that update on orientation changes.
 * ScrollView uses contentInsetAdjustmentBehavior="automatic" for proper safe area handling.
 */
export function Screen({
  children,
  scroll = false,
  keyboard = false,
  className,
  contentClassName,
  edges,
}: ScreenProps) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Memoize glow styles to prevent recalculation on every render
  const styles = useMemo(
    () => getGlowStyles(screenWidth, screenHeight),
    [screenWidth, screenHeight],
  );

  const content = scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName={cn('p-5', contentClassName)}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      {children}
    </ScrollView>
  ) : (
    <View className={cn('flex-1 p-5', contentClassName)}>{children}</View>
  );

  const wrapped = keyboard ? (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: config.colors.background }}
      className={className}
      edges={edges}
    >
      {/* Background based on style and color mode */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Background gradient */}
        <LinearGradient
          colors={
            isGlass
              ? isDark
                ? [...gradients.background]
                : [...lightGradients.background]
              : isDark
                ? [...minimalGradients.backgroundDark]
                : [...minimalGradients.background]
          }
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: isGlass ? 1 : 0, y: 1 }}
        />

        {/* Ambient glows for glass dark theme */}
        {isGlass && isDark && (
          <>
            <LinearGradient
              colors={[...gradients.glowCyan]}
              style={[styles.glowOrb, styles.glowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...gradients.glowPurple]}
              style={[styles.glowOrb, styles.glowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...gradients.glowPink]}
              style={[styles.glowOrb, styles.glowCenterBottom]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}

        {/* Subtle glows for glass light theme */}
        {isGlass && !isDark && (
          <>
            <LinearGradient
              colors={[...lightGradients.glowCyan]}
              style={[styles.glowOrb, styles.minimalGlowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...lightGradients.glowPurple]}
              style={[styles.glowOrb, styles.minimalGlowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}

        {/* Subtle glows for minimal theme */}
        {!isGlass && (
          <>
            <LinearGradient
              colors={isDark ? [...minimalGradients.warmGlowDark] : [...minimalGradients.warmGlow]}
              style={[styles.glowOrb, styles.minimalGlowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={isDark ? [...minimalGradients.coolGlowDark] : [...minimalGradients.coolGlow]}
              style={[styles.glowOrb, styles.minimalGlowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}
      </View>
      {wrapped}
    </SafeAreaView>
  );
}

/**
 * Generate glow styles dynamically based on screen dimensions.
 * This supports responsive layouts and orientation changes.
 */
const getGlowStyles = (screenWidth: number, screenHeight: number) => ({
  glowOrb: {
    position: 'absolute' as const,
    borderRadius: 999,
  },
  // Glass theme glows
  glowTopRight: {
    width: screenWidth * 0.8,
    height: screenWidth * 0.8,
    top: -screenWidth * 0.3,
    right: -screenWidth * 0.3,
  },
  glowBottomLeft: {
    width: screenWidth * 0.7,
    height: screenWidth * 0.7,
    bottom: screenHeight * 0.1,
    left: -screenWidth * 0.35,
  },
  glowCenterBottom: {
    width: screenWidth * 0.5,
    height: screenWidth * 0.5,
    bottom: -screenWidth * 0.1,
    left: screenWidth * 0.3,
  },
  // Minimal theme subtle accents
  minimalGlowTopRight: {
    width: screenWidth * 1.2,
    height: screenWidth * 1.2,
    top: -screenWidth * 0.6,
    right: -screenWidth * 0.4,
  },
  minimalGlowBottomLeft: {
    width: screenWidth * 1.0,
    height: screenWidth * 1.0,
    bottom: -screenWidth * 0.2,
    left: -screenWidth * 0.5,
  },
});
