import { useEffect } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';

interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'large';
  className?: string;
}

export function Loading({ message, fullScreen = false, size = 'large', className }: LoadingProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  // Reanimated shared values — all run on native thread
  const glowOpacity = useSharedValue(0.3);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (isGlass) {
      // Pulsing glow
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.3, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );

      // Subtle rotation for the glow orb
      rotation.value = withRepeat(
        withTiming(360, { duration: 8000, easing: Easing.linear }),
        -1,
        false,
      );
    }
  }, [isGlass]);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View
      style={fullScreen ? { backgroundColor: colors.background } : undefined}
      className={cn(
        'items-center justify-center',
        fullScreen && 'flex-1',
        !fullScreen && 'py-8',
        className,
      )}
    >
      <View style={styles.spinnerContainer}>
        {/* Animated glow orb for glass theme */}
        {isGlass && (
          <Animated.View style={[styles.glowOrb, glowStyle]}>
            <LinearGradient
              colors={[`${colors.primary}40`, `${colors.primaryLight}20`, 'transparent']}
              style={styles.glowGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </Animated.View>
        )}

        {/* Subtle shadow ring for minimal theme */}
        {!isGlass && (
          <View
            style={[
              styles.minimalRing,
              {
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                shadowColor: colors.primary,
                shadowOpacity: isDark ? 0.2 : 0.1,
              },
            ]}
          />
        )}

        <ActivityIndicator size={size} color={colors.primary} />
      </View>

      {message && <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>}
    </View>
  );
}

// Spinner-only variant for inline use
export function Spinner({ size = 'small', color }: { size?: 'small' | 'large'; color?: string }) {
  const { config } = useDesignTheme();

  return <ActivityIndicator size={size} color={color ?? config.colors.primary} />;
}

const styles = StyleSheet.create({
  spinnerContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
  },
  glowOrb: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    overflow: 'hidden',
  },
  glowGradient: {
    flex: 1,
    borderRadius: 40,
  },
  minimalRing: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    elevation: 0,
  },
  message: {
    fontSize: 14,
    marginTop: 16,
    fontWeight: '500',
  },
});
