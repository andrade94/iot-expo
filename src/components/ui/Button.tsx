import { useCallback } from 'react';
import { Text, ActivityIndicator, StyleSheet, View, Pressable } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { gradients, minimalGradients } from '@/src/constants/themes';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const buttonVariants = cva('flex-row items-center justify-center overflow-hidden', {
  variants: {
    variant: {
      default: '',
      secondary: '',
      destructive: '',
      success: '',
      outline: '',
      ghost: '',
    },
    size: {
      default: 'py-4 px-6',
      sm: 'py-3 px-4',
      lg: 'py-5 px-8',
      icon: 'p-3.5',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

export interface ButtonProps extends VariantProps<typeof buttonVariants> {
  label?: string;
  loading?: boolean;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  className?: string;
  textClassName?: string;
  children?: React.ReactNode;
  disabled?: boolean;
  haptic?: boolean;
  onPress?: () => void;
}

export function Button({
  label,
  loading,
  icon,
  iconRight,
  variant = 'default',
  size = 'default',
  disabled,
  className,
  textClassName,
  children,
  haptic = true,
  onPress,
}: ButtonProps) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  // Reanimated shared values for native-thread animations
  const scaleValue = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const handlePressIn = useCallback(() => {
    const targetScale = isGlass ? config.animations.scale.pressed : config.animations.scale.pressed;
    scaleValue.value = withSpring(targetScale, {
      damping: 15,
      stiffness: 250,
      mass: 0.5,
    });
    if (haptic && process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [haptic, isGlass, config.animations.scale.pressed]);

  const handlePressOut = useCallback(() => {
    scaleValue.value = withSpring(1, {
      damping: 12,
      stiffness: 200,
      mass: 0.5,
    });
  }, []);

  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    onPress?.();
  }, [disabled, loading, onPress]);

  // Get colors based on variant and theme
  const getButtonStyles = () => {
    const { colors, spacing, shadows } = config;

    if (variant === 'outline') {
      return {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: spacing.buttonRadius,
        borderCurve: 'continuous' as const,
      };
    }

    if (variant === 'ghost') {
      return {
        backgroundColor: 'transparent',
        borderRadius: spacing.buttonRadius,
        borderCurve: 'continuous' as const,
      };
    }

    // For minimal theme - solid colors
    if (!isGlass) {
      const bgColors: Record<string, string> = {
        default: colors.primary,
        secondary: colors.surfaceHover,
        destructive: colors.error,
        success: colors.primary,
      };
      return {
        backgroundColor: bgColors[variant || 'default'],
        borderRadius: spacing.buttonRadius,
        borderCurve: 'continuous' as const,
        borderWidth: 1,
        borderColor: bgColors[variant || 'default'],
      };
    }

    // For glass theme secondary - semi-transparent with border
    if (variant === 'secondary') {
      const secondaryBg = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)';
      const secondaryBorder = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.12)';
      return {
        backgroundColor: secondaryBg,
        borderRadius: spacing.buttonRadius,
        borderCurve: 'continuous' as const,
        borderWidth: 1,
        borderColor: secondaryBorder,
      };
    }

    // For glass theme - will use gradient
    return {
      borderRadius: spacing.buttonRadius,
      borderCurve: 'continuous' as const,
      ...shadows.button,
    };
  };

  const getTextColor = () => {
    const { colors } = config;

    if (variant === 'outline' || variant === 'ghost') {
      return colors.text;
    }
    if (variant === 'secondary') {
      return colors.text;
    }
    return colors.textInverse;
  };

  const getGradientColors = (): readonly [string, string, ...string[]] => {
    switch (variant) {
      case 'destructive':
        return gradients.error;
      case 'success':
        return gradients.success;
      default:
        return gradients.primary;
    }
  };

  const renderContent = () => (
    <>
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'outline' || variant === 'ghost' ? config.colors.textSecondary : '#FFFFFF'
          }
          size="small"
        />
      ) : (
        <>
          {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
          {label && (
            <Text
              style={[styles.text, { color: getTextColor() }, !isGlass && styles.minimalText]}
              className={textClassName}
            >
              {label}
            </Text>
          )}
          {children}
          {iconRight && <View style={{ marginLeft: 8 }}>{iconRight}</View>}
        </>
      )}
    </>
  );

  const buttonStyle = getButtonStyles();

  // Glass theme with gradient for primary variants
  if (
    isGlass &&
    config.useGradients &&
    !['outline', 'ghost', 'secondary'].includes(variant || '')
  ) {
    return (
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || loading}
        style={[animatedStyle, config.shadows.button, (disabled || loading) && styles.disabled]}
        className={className}
      >
        <LinearGradient
          colors={[...getGradientColors()]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradient,
            { borderRadius: config.spacing.buttonRadius },
            size === 'sm' && styles.sizeSm,
            size === 'lg' && styles.sizeLg,
            size === 'icon' && styles.sizeIcon,
          ]}
        >
          {/* Top highlight for beveled glass effect */}
          <View
            style={[
              styles.buttonTopHighlight,
              {
                borderTopLeftRadius: config.spacing.buttonRadius,
                borderTopRightRadius: config.spacing.buttonRadius,
              },
            ]}
          />
          {renderContent()}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  // Glass theme outline with blur
  if (isGlass && config.useBlur && variant === 'outline') {
    const blurBorderColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.1)';
    const blurInnerBg = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.5)';

    return (
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || loading}
        style={[
          animatedStyle,
          styles.blurWrapper,
          { borderRadius: config.spacing.buttonRadius, borderColor: blurBorderColor },
          (disabled || loading) && styles.disabled,
        ]}
        className={className}
      >
        <BlurView
          intensity={config.colors.blurIntensity}
          tint={config.colors.blurTint}
          style={[
            styles.blur,
            { borderRadius: config.spacing.buttonRadius },
            size === 'sm' && styles.sizeSm,
            size === 'lg' && styles.sizeLg,
          ]}
        >
          <View style={[styles.blurInner, buttonStyle, { backgroundColor: blurInnerBg }]}>
            {renderContent()}
          </View>
        </BlurView>
      </AnimatedPressable>
    );
  }

  // Minimal theme with gradient for primary button
  if (!isGlass && config.useGradients && variant === 'default') {
    return (
      <AnimatedPressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || loading}
        style={[animatedStyle, config.shadows.button, (disabled || loading) && styles.disabled]}
        className={className}
      >
        <LinearGradient
          colors={[...minimalGradients.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradient,
            { borderRadius: config.spacing.buttonRadius },
            size === 'sm' && styles.sizeSm,
            size === 'lg' && styles.sizeLg,
            size === 'icon' && styles.sizeIcon,
          ]}
        >
          {/* Subtle top highlight */}
          <View
            style={[
              styles.minimalButtonHighlight,
              {
                borderTopLeftRadius: config.spacing.buttonRadius,
                borderTopRightRadius: config.spacing.buttonRadius,
              },
            ]}
          />
          {renderContent()}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  // Minimal theme - solid button with shadow
  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || loading}
      style={[
        animatedStyle,
        styles.solid,
        buttonStyle,
        !['outline', 'ghost'].includes(variant || '') && config.shadows.button,
        size === 'sm' && styles.sizeSm,
        size === 'lg' && styles.sizeLg,
        size === 'icon' && styles.sizeIcon,
        (disabled || loading) && styles.disabled,
      ]}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      {renderContent()}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  solid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  blurWrapper: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  blur: {
    overflow: 'hidden',
  },
  blurInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
  },
  minimalText: {
    letterSpacing: 0.5,
  },
  sizeSm: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  sizeLg: {
    paddingVertical: 20,
    paddingHorizontal: 32,
  },
  sizeIcon: {
    padding: 14,
  },
  disabled: {
    opacity: 0.5,
  },
  buttonTopHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  minimalButtonHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
});
