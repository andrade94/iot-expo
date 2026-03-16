import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { gradients } from '@/src/constants/themes';

const badgeVariants = cva('self-start overflow-hidden', {
  variants: {
    variant: {
      default: '',
      success: '',
      warning: '',
      error: '',
      outline: '',
    },
    size: {
      sm: '',
      default: '',
      lg: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  label: string;
  className?: string;
  icon?: React.ReactNode;
}

export function Badge({
  label,
  variant = 'default',
  size = 'default',
  className,
  icon,
}: BadgeProps) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const { colors, spacing } = config;

  // Size styles
  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          paddingHorizontal: 8,
          paddingVertical: 2,
          fontSize: 10,
          borderRadius: spacing.badgeRadius || 4,
        };
      case 'lg':
        return {
          paddingHorizontal: 12,
          paddingVertical: 6,
          fontSize: 14,
          borderRadius: spacing.badgeRadius || 12,
        };
      default:
        return {
          paddingHorizontal: 10,
          paddingVertical: 4,
          fontSize: 12,
          borderRadius: spacing.badgeRadius || 8,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  // Get gradient colors for glass theme
  const getGradientColors = (): readonly [string, string, ...string[]] => {
    switch (variant) {
      case 'success':
        return gradients.success;
      case 'warning':
        return gradients.warning;
      case 'error':
        return gradients.error;
      default:
        return gradients.primary;
    }
  };

  // Get solid color for minimal theme
  const getSolidColor = () => {
    switch (variant) {
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'error':
        return colors.error;
      case 'outline':
        return 'transparent';
      default:
        return colors.primary;
    }
  };

  // Get text color
  const getTextColor = () => {
    if (variant === 'outline') {
      return colors.textSecondary;
    }
    return colors.textInverse;
  };

  // Outline variant
  if (variant === 'outline') {
    return (
      <View
        style={[
          styles.badgeBase,
          {
            borderRadius: sizeStyles.borderRadius,
            borderWidth: 1,
            borderColor: colors.border,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            paddingVertical: sizeStyles.paddingVertical,
          },
        ]}
        className={cn(badgeVariants({ variant, size }), className)}
      >
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[styles.text, { fontSize: sizeStyles.fontSize, color: getTextColor() }]}>
            {label}
          </Text>
        </View>
      </View>
    );
  }

  // Glass theme with gradient
  if (isGlass && config.useGradients) {
    return (
      <View style={styles.shadowContainer} className={className}>
        <LinearGradient
          colors={[...getGradientColors()]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.badgeBase,
            {
              borderRadius: sizeStyles.borderRadius,
              paddingHorizontal: sizeStyles.paddingHorizontal,
              paddingVertical: sizeStyles.paddingVertical,
            },
          ]}
        >
          {/* Inner highlight */}
          <View style={styles.highlight} />
          <View style={styles.contentRow}>
            {icon && <View style={styles.iconContainer}>{icon}</View>}
            <Text style={[styles.text, { fontSize: sizeStyles.fontSize, color: '#FFFFFF' }]}>
              {label}
            </Text>
          </View>
        </LinearGradient>
      </View>
    );
  }

  // Minimal theme - solid color with subtle shadow
  return (
    <View
      style={[
        styles.badgeBase,
        styles.minimalShadow,
        {
          backgroundColor: getSolidColor(),
          borderRadius: sizeStyles.borderRadius,
          paddingHorizontal: sizeStyles.paddingHorizontal,
          paddingVertical: sizeStyles.paddingVertical,
        },
      ]}
      className={cn(badgeVariants({ variant, size }), className)}
    >
      <View style={styles.contentRow}>
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        <Text style={[styles.text, { fontSize: sizeStyles.fontSize, color: getTextColor() }]}>
          {label}
        </Text>
      </View>
    </View>
  );
}

// Dot indicator badge
export function StatusDot({
  status = 'default',
  pulse = false,
}: {
  status?: 'default' | 'success' | 'warning' | 'error' | 'offline';
  pulse?: boolean;
}) {
  const { config } = useDesignTheme();
  const { colors } = config;

  const statusColors = {
    default: colors.primary,
    success: colors.success,
    warning: colors.warning,
    error: colors.error,
    offline: colors.textMuted,
  };

  const dotColor = statusColors[status];

  return (
    <View style={styles.dotContainer}>
      {pulse && <View style={[styles.pulseRing, { backgroundColor: dotColor }]} />}
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  badgeBase: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  shadowContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  minimalShadow: {
    shadowColor: '#1c1917',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  highlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 4,
  },
  text: {
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  dotContainer: {
    position: 'relative',
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pulseRing: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    opacity: 0.3,
  },
});
