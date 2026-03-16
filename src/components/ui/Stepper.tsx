import { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { Icon, type IconName } from './Icon';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  formatValue?: (value: number) => string;
  accessibilityLabel?: string;
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  disabled = false,
  size = 'md',
  showValue = true,
  formatValue = (v) => v.toString(),
  accessibilityLabel,
}: StepperProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const scaleAnim = useSharedValue(1);

  const sizes = {
    sm: { button: 32, icon: 18, fontSize: 14, gap: 8 },
    md: { button: 40, icon: 22, fontSize: 16, gap: 12 },
    lg: { button: 48, icon: 26, fontSize: 18, gap: 16 },
  };

  const currentSize = sizes[size];
  const canDecrement = value > min;
  const canIncrement = value < max;

  const animatePress = () => {
    scaleAnim.value = withSequence(
      withTiming(0.95, { duration: 50 }),
      withTiming(1, { duration: 100 }),
    );
  };

  const handleDecrement = useCallback(() => {
    if (!canDecrement || disabled) return;
    const newValue = Math.max(min, value - step);
    onChange(newValue);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    animatePress();
  }, [canDecrement, disabled, min, value, step, onChange]);

  const handleIncrement = useCallback(() => {
    if (!canIncrement || disabled) return;
    const newValue = Math.min(max, value + step);
    onChange(newValue);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    animatePress();
  }, [canIncrement, disabled, max, value, step, onChange]);

  const animatedScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const buttonBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.05)'
    : isDark
      ? colors.surface
      : '#f5f5f5';

  const buttonBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  const getButtonStyle = (enabled: boolean) => ({
    backgroundColor: enabled ? buttonBg : 'transparent',
    borderColor: buttonBorder,
    opacity: enabled && !disabled ? 1 : 0.4,
  });

  return (
    <View
      style={styles.container}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityValue={{
        min,
        max,
        now: value,
        text: formatValue(value),
      }}
    >
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <Animated.View style={[styles.stepper, animatedScaleStyle]}>
        <Pressable
          onPress={handleDecrement}
          disabled={!canDecrement || disabled}
          accessibilityRole="button"
          accessibilityLabel="Decrement"
          style={[
            styles.button,
            {
              width: currentSize.button,
              height: currentSize.button,
              borderRadius: currentSize.button / 2,
            },
            getButtonStyle(canDecrement),
          ]}
        >
          <Icon
            name="remove"
            size={currentSize.icon}
            color={canDecrement && !disabled ? colors.text : colors.textMuted}
          />
        </Pressable>

        {showValue && (
          <View style={[styles.valueContainer, { minWidth: currentSize.button * 1.5 }]}>
            <Text
              style={[
                styles.value,
                {
                  color: disabled ? colors.textMuted : colors.text,
                  fontSize: currentSize.fontSize,
                },
              ]}
            >
              {formatValue(value)}
            </Text>
          </View>
        )}

        <Pressable
          onPress={handleIncrement}
          disabled={!canIncrement || disabled}
          accessibilityRole="button"
          accessibilityLabel="Increment"
          style={[
            styles.button,
            {
              width: currentSize.button,
              height: currentSize.button,
              borderRadius: currentSize.button / 2,
            },
            getButtonStyle(canIncrement),
          ]}
        >
          <Icon
            name="add"
            size={currentSize.icon}
            color={canIncrement && !disabled ? colors.text : colors.textMuted}
          />
        </Pressable>
      </Animated.View>
    </View>
  );
}

// Inline stepper for compact layouts
export interface InlineStepperProps extends Omit<StepperProps, 'label'> {
  prefix?: string;
  suffix?: string;
}

export function InlineStepper({ prefix, suffix, ...props }: InlineStepperProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const containerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const containerBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  return (
    <View
      style={[
        styles.inlineContainer,
        {
          backgroundColor: containerBg,
          borderColor: containerBorder,
          borderRadius: spacing.inputRadius,
        },
      ]}
    >
      {prefix && <Text style={[styles.prefix, { color: colors.textSecondary }]}>{prefix}</Text>}
      <Stepper {...props} size="sm" />
      {suffix && <Text style={[styles.suffix, { color: colors.textSecondary }]}>{suffix}</Text>}
    </View>
  );
}

// Quantity stepper with delete at 0
export interface QuantityStepperProps extends Omit<StepperProps, 'min'> {
  onDelete?: () => void;
  showDeleteAtZero?: boolean;
}

export function QuantityStepper({
  value,
  onChange,
  onDelete,
  showDeleteAtZero = true,
  ...props
}: QuantityStepperProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  const handleChange = (newValue: number) => {
    if (newValue <= 0 && showDeleteAtZero && onDelete) {
      onDelete();
    } else {
      onChange(Math.max(1, newValue));
    }
  };

  return (
    <View style={styles.quantityContainer}>
      {showDeleteAtZero && value === 1 ? (
        <Pressable
          onPress={onDelete}
          style={styles.deleteButton}
          accessibilityRole="button"
          accessibilityLabel="Delete item"
        >
          <Icon name="delete-outline" size={20} color={colors.error} />
        </Pressable>
      ) : null}
      <Stepper {...props} value={value} onChange={handleChange} min={showDeleteAtZero ? 0 : 1} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  valueContainer: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  value: {
    fontWeight: '600',
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  prefix: {
    fontSize: 14,
    marginRight: 8,
  },
  suffix: {
    fontSize: 14,
    marginLeft: 8,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    padding: 8,
    marginRight: 8,
  },
});
