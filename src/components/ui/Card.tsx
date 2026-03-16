import { useCallback, useEffect } from 'react';
import { View, StyleSheet, Pressable, type ViewProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface CardProps extends ViewProps {
  className?: string;
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined';
  pressable?: boolean;
  onPress?: () => void;
  animated?: boolean;
}

export function Card({
  className,
  children,
  variant = 'default',
  pressable = false,
  onPress,
  animated = true,
  ...props
}: CardProps) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  // Reanimated shared values — native thread 60fps
  const scaleValue = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    if (pressable) {
      scaleValue.value = withSpring(0.98, {
        damping: 15,
        stiffness: 200,
        mass: 0.5,
      });
    }
  }, [pressable]);

  const handlePressOut = useCallback(() => {
    if (pressable) {
      scaleValue.value = withSpring(1, {
        damping: 12,
        stiffness: 180,
        mass: 0.5,
      });
    }
  }, [pressable]);

  const pressAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const WrapperComponent = pressable ? AnimatedPressable : Animated.View;
  const wrapperProps = pressable
    ? {
        onPressIn: handlePressIn,
        onPressOut: handlePressOut,
        onPress,
      }
    : {};

  // Entering animation using Reanimated layout animations
  const enteringAnimation = animated ? FadeIn.duration(300) : undefined;

  // Get theme-based styles
  const getCardStyles = () => {
    const { colors, spacing, shadows } = config;

    if (variant === 'outlined') {
      return {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.cardBorder,
        borderRadius: spacing.cardRadius,
        borderCurve: 'continuous' as const,
      };
    }

    if (variant === 'elevated') {
      return {
        backgroundColor: colors.cardBackground,
        borderRadius: spacing.cardRadius,
        borderCurve: 'continuous' as const,
        ...shadows.card,
      };
    }

    // Default
    return {
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: spacing.cardRadius,
      borderCurve: 'continuous' as const,
      ...(isGlass ? shadows.card : {}),
    };
  };

  const cardStyles = getCardStyles();

  // Glass theme with enhanced blur and beveled borders
  if (isGlass && config.useBlur && variant !== 'outlined') {
    const glassBgColor = isDark ? 'rgba(15, 23, 42, 0.4)' : 'rgba(255, 255, 255, 0.4)';
    const glassBorderColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)';
    const glassTopBorderColor = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.8)';
    const glassBottomBorderColor = isDark ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)';
    const highlightColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.6)';
    const gradientColors = isDark
      ? (['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0)'] as const)
      : (['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0)'] as const);

    return (
      <WrapperComponent
        entering={enteringAnimation}
        style={[
          styles.glassContainer,
          { borderRadius: config.spacing.cardRadius },
          config.shadows.card,
          pressAnimatedStyle,
        ]}
        className={className}
        {...wrapperProps}
        {...props}
      >
        <BlurView
          intensity={config.colors.blurIntensity}
          tint={config.colors.blurTint}
          style={[styles.blur, { borderRadius: config.spacing.cardRadius }]}
        >
          <View
            style={[
              styles.glassBorder,
              {
                borderRadius: config.spacing.cardRadius,
                backgroundColor: glassBgColor,
                borderColor: glassBorderColor,
                borderTopColor: glassTopBorderColor,
                borderBottomColor: glassBottomBorderColor,
              },
            ]}
          >
            {/* Top highlight border - beveled glass effect */}
            <View
              style={[
                styles.topHighlight,
                {
                  borderTopLeftRadius: config.spacing.cardRadius,
                  borderTopRightRadius: config.spacing.cardRadius,
                  backgroundColor: highlightColor,
                },
              ]}
            />

            {/* Inner gradient overlay for depth */}
            <LinearGradient
              colors={[...gradientColors]}
              style={[StyleSheet.absoluteFill, { borderRadius: config.spacing.cardRadius }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />

            <View style={{ padding: config.spacing.cardPadding }}>{children}</View>
          </View>
        </BlurView>
      </WrapperComponent>
    );
  }

  // Minimal theme - refined solid card with subtle shadow
  const minimalHighlightColors = isDark
    ? ([...minimalGradients.cardHighlightDark] as const)
    : ([...minimalGradients.cardHighlight] as const);

  return (
    <WrapperComponent
      entering={enteringAnimation}
      style={[cardStyles, config.shadows.card, pressAnimatedStyle]}
      className={className}
      {...wrapperProps}
      {...props}
    >
      {/* Subtle top highlight for depth */}
      {variant !== 'outlined' && (
        <LinearGradient
          colors={[...minimalHighlightColors]}
          style={[
            styles.minimalTopHighlight,
            {
              borderTopLeftRadius: config.spacing.cardRadius,
              borderTopRightRadius: config.spacing.cardRadius,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
      )}
      <View style={{ padding: config.spacing.cardPadding }}>{children}</View>
    </WrapperComponent>
  );
}

export function CardHeader({ className, children, ...props }: Omit<CardProps, 'variant'>) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const borderColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.06)'
    : config.colors.borderLight;

  return (
    <View
      style={[styles.header, { borderBottomColor: borderColor }]}
      className={className}
      {...props}
    >
      {children}
    </View>
  );
}

export function CardContent({ className, children, ...props }: Omit<CardProps, 'variant'>) {
  return (
    <View className={className} {...props}>
      {children}
    </View>
  );
}

export function CardFooter({ className, children, ...props }: Omit<CardProps, 'variant'>) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const borderColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.06)'
    : config.colors.borderLight;

  return (
    <View style={[styles.footer, { borderTopColor: borderColor }]} className={className} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  glassContainer: {
    overflow: 'hidden',
  },
  blur: {
    overflow: 'hidden',
  },
  glassBorder: {
    borderWidth: 1,
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  minimalTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  header: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  footer: {
    marginTop: 16,
    paddingTop: 12,
    flexDirection: 'row',
    borderTopWidth: 1,
  },
});
