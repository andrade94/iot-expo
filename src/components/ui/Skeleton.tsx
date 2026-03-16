import { View, StyleSheet, type ViewProps, type DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { useEffect } from 'react';

interface SkeletonProps extends ViewProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  className?: string;
  variant?: 'default' | 'circular' | 'text' | 'card';
}

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius,
  className,
  variant = 'default',
  style,
  ...props
}: SkeletonProps) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  // Reanimated shimmer — runs on native thread for 60fps
  const shimmerTranslate = useSharedValue(-300);

  useEffect(() => {
    shimmerTranslate.value = withRepeat(
      withTiming(300, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1, // infinite
      false, // no reverse
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerTranslate.value }],
  }));

  const getVariantStyles = (): { width: DimensionValue; height: number; borderRadius: number } => {
    const defaultRadius = borderRadius ?? config.spacing.cardRadius / 2;

    switch (variant) {
      case 'circular':
        return {
          width: height,
          height,
          borderRadius: height / 2,
        };
      case 'text':
        return {
          width: width ?? '100%',
          height: 14,
          borderRadius: 4,
        };
      case 'card':
        return {
          width: width ?? '100%',
          height: height || 120,
          borderRadius: config.spacing.cardRadius,
        };
      default:
        return {
          width: width ?? '100%',
          height,
          borderRadius: defaultRadius,
        };
    }
  };

  const variantStyles = getVariantStyles();

  // Get shimmer colors based on theme
  const getShimmerColors = (): readonly [string, string, string] => {
    if (isGlass) {
      return isDark
        ? ['rgba(71, 85, 105, 0)', 'rgba(100, 116, 139, 0.3)', 'rgba(71, 85, 105, 0)']
        : ['rgba(200, 200, 200, 0)', 'rgba(255, 255, 255, 0.8)', 'rgba(200, 200, 200, 0)'];
    }
    // Minimal theme
    return isDark
      ? ['rgba(100, 100, 100, 0)', 'rgba(120, 120, 120, 0.4)', 'rgba(100, 100, 100, 0)']
      : ['rgba(200, 200, 200, 0)', 'rgba(180, 180, 180, 0.5)', 'rgba(200, 200, 200, 0)'];
  };

  // Get base color
  const getBaseColor = () => {
    if (isGlass) {
      return isDark ? 'rgba(30, 41, 59, 0.6)' : 'rgba(148, 163, 184, 0.25)';
    }
    return isDark ? 'rgba(68, 64, 60, 0.6)' : '#e8e8e8';
  };

  return (
    <View
      style={[styles.container, variantStyles, { backgroundColor: getBaseColor() }, style]}
      className={className}
      {...props}
    >
      <Animated.View style={[styles.shimmerContainer, shimmerStyle]}>
        <LinearGradient
          colors={[...getShimmerColors()]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.shimmer}
        />
      </Animated.View>
    </View>
  );
}

// Preset skeleton patterns
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <View className={cn('gap-3', className)}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} variant="text" width={index === lines - 1 ? '60%' : '100%'} />
      ))}
    </View>
  );
}

export function SkeletonAvatar({ size = 48, className }: { size?: number; className?: string }) {
  return <Skeleton variant="circular" height={size} className={className} />;
}

export function SkeletonCard({ className }: { className?: string }) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const cardStyle = {
    backgroundColor: isGlass
      ? isDark
        ? 'rgba(30, 41, 59, 0.4)'
        : 'rgba(241, 245, 249, 0.8)'
      : isDark
        ? 'rgba(41, 37, 36, 0.6)'
        : '#f5f5f5',
    borderRadius: config.spacing.cardRadius,
    borderWidth: 1,
    borderColor: isGlass
      ? isDark
        ? 'rgba(255,255,255,0.1)'
        : 'rgba(15,23,42,0.08)'
      : isDark
        ? 'rgba(255,255,255,0.1)'
        : '#e8e8e8',
  };

  return (
    <View style={[styles.cardContainer, cardStyle]} className={className}>
      <View style={styles.cardHeader}>
        <SkeletonAvatar size={40} />
        <View style={styles.cardHeaderText}>
          <Skeleton height={14} width="50%" />
          <View style={{ height: 8 }} />
          <Skeleton height={12} width="30%" />
        </View>
      </View>
      <SkeletonText lines={2} />
      <View style={styles.cardFooter}>
        <Skeleton height={32} width={80} borderRadius={16} />
        <View style={{ width: 8 }} />
        <Skeleton height={32} width={80} borderRadius={16} />
      </View>
    </View>
  );
}

export function SkeletonList({ count = 3, className }: { count?: number; className?: string }) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const itemStyle = {
    backgroundColor: isGlass
      ? isDark
        ? 'rgba(30, 41, 59, 0.4)'
        : 'rgba(241, 245, 249, 0.8)'
      : isDark
        ? 'rgba(41, 37, 36, 0.6)'
        : '#f5f5f5',
    borderRadius: config.spacing.cardRadius * 0.6,
    borderWidth: 1,
    borderColor: isGlass
      ? isDark
        ? 'rgba(255,255,255,0.1)'
        : 'rgba(15,23,42,0.08)'
      : isDark
        ? 'rgba(255,255,255,0.1)'
        : '#e8e8e8',
  };

  return (
    <View className={cn('gap-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={[styles.listItem, itemStyle]}>
          <SkeletonAvatar size={48} />
          <View style={styles.listItemContent}>
            <Skeleton height={16} width="70%" />
            <View style={{ height: 8 }} />
            <Skeleton height={12} width="40%" />
          </View>
          <Skeleton height={24} width={24} borderRadius={12} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  shimmerContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 150,
  },
  shimmer: {
    flex: 1,
  },
  cardContainer: {
    padding: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardHeaderText: {
    marginLeft: 12,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    marginTop: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  listItemContent: {
    marginLeft: 16,
    flex: 1,
  },
});
