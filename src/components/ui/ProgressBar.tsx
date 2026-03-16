import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedProps,
  withSpring,
  interpolate,
  createAnimatedComponent,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, type CircleProps } from 'react-native-svg';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface ProgressBarProps {
  progress: number; // 0-100
  variant?: 'default' | 'success' | 'warning' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
}

export function ProgressBar({
  progress,
  variant = 'default',
  size = 'md',
  showLabel = false,
  label,
  animated = true,
}: ProgressBarProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const progressValue = useSharedValue(0);
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const sizes = {
    sm: 4,
    md: 8,
    lg: 12,
  };

  const height = sizes[size];

  useEffect(() => {
    if (animated) {
      progressValue.value = withSpring(clampedProgress, { damping: 20, stiffness: 40 });
    } else {
      progressValue.value = clampedProgress;
    }
  }, [clampedProgress, animated, progressValue]);

  const getGradientColors = (): readonly [string, string] => {
    switch (variant) {
      case 'success':
        return ['#10b981', '#059669'];
      case 'warning':
        return ['#f59e0b', '#d97706'];
      case 'error':
        return ['#ef4444', '#dc2626'];
      default:
        return isGlass ? ['#0ea5e9', '#0284c7'] : ['#14b8a6', '#0d9488'];
    }
  };

  const trackBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : isDark
      ? 'rgba(255,255,255,0.15)'
      : '#e5e5e5';

  const fillAnimatedStyle = useAnimatedStyle(() => ({
    width: `${progressValue.value}%` as any,
  }));

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress) }}
      accessibilityLabel={label || 'Progress'}
    >
      {(showLabel || label) && (
        <View style={styles.labelRow}>
          {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
          {showLabel && (
            <Text style={[styles.percentage, { color: colors.textSecondary }]}>
              {Math.round(clampedProgress)}%
            </Text>
          )}
        </View>
      )}
      <View
        style={[
          styles.track,
          {
            height,
            backgroundColor: trackBg,
            borderRadius: height / 2,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              height,
              borderRadius: height / 2,
            },
            fillAnimatedStyle,
          ]}
        >
          <LinearGradient
            colors={[...getGradientColors()]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[StyleSheet.absoluteFill, { borderRadius: height / 2 }]}
          />
          {isGlass && <View style={[styles.glassHighlight, { borderRadius: height / 2 }]} />}
        </Animated.View>
      </View>
    </View>
  );
}

// Circular Progress
const AnimatedCircle = createAnimatedComponent(Circle) as React.ComponentType<
  CircleProps & { animatedProps?: Partial<CircleProps> }
>;

export interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  variant?: 'default' | 'success' | 'warning' | 'error';
  showLabel?: boolean;
  animated?: boolean;
}

export function CircularProgress({
  progress,
  size = 64,
  strokeWidth = 6,
  variant = 'default',
  showLabel = true,
  animated = true,
}: CircularProgressProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const progressValue = useSharedValue(0);
  const clampedProgress = Math.min(100, Math.max(0, progress));

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (animated) {
      progressValue.value = withSpring(clampedProgress, { damping: 20, stiffness: 40 });
    } else {
      progressValue.value = clampedProgress;
    }
  }, [clampedProgress, animated, progressValue]);

  const getVariantColor = () => {
    switch (variant) {
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'error':
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const trackColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : isDark
      ? 'rgba(255,255,255,0.15)'
      : '#e5e5e5';

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(progressValue.value, [0, 100], [circumference, 0]),
  }));

  return (
    <View
      style={[styles.circularContainer, { width: size, height: size }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress) }}
      accessibilityLabel="Circular progress"
    >
      <Svg width={size} height={size}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getVariantColor()}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          animatedProps={animatedProps}
        />
      </Svg>
      {showLabel && (
        <View style={styles.circularLabel}>
          <Text style={[styles.circularText, { color: colors.text, fontSize: size / 4 }]}>
            {Math.round(clampedProgress)}%
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  percentage: {
    fontSize: 13,
    fontWeight: '600',
  },
  track: {
    overflow: 'hidden',
  },
  fill: {
    overflow: 'hidden',
  },
  glassHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  circularContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  circularLabel: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circularText: {
    fontWeight: '600',
  },
});
