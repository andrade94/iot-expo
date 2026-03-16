import { useCallback, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value: string | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  orientation?: 'vertical' | 'horizontal';
}

export function RadioGroup({
  options,
  value,
  onChange,
  disabled = false,
  size = 'md',
  orientation = 'vertical',
}: RadioGroupProps) {
  return (
    <View
      style={[styles.group, orientation === 'horizontal' && styles.horizontal]}
      accessibilityRole="radiogroup"
    >
      {options.map((option) => (
        <RadioButton
          key={option.value}
          option={option}
          selected={value === option.value}
          onSelect={() => onChange(option.value)}
          disabled={disabled || option.disabled}
          size={size}
        />
      ))}
    </View>
  );
}

interface RadioButtonProps {
  option: RadioOption;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  size: 'sm' | 'md' | 'lg';
}

function RadioButton({ option, selected, onSelect, disabled = false, size }: RadioButtonProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const outerScale = useSharedValue(1);
  const innerScale = useSharedValue(selected ? 1 : 0);

  const sizes = {
    sm: { outer: 18, inner: 8, label: 14 },
    md: { outer: 22, inner: 10, label: 15 },
    lg: { outer: 26, inner: 12, label: 16 },
  };

  const currentSize = sizes[size];

  const handlePress = useCallback(() => {
    if (disabled || selected) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    outerScale.value = withSequence(
      withTiming(0.9, { duration: 50 }),
      withSpring(1, { damping: 15, stiffness: 200 }),
    );

    innerScale.value = withSpring(1, { damping: 15, stiffness: 200 });

    onSelect();
  }, [disabled, selected, onSelect, outerScale, innerScale]);

  // Animate inner dot when selection changes
  useEffect(() => {
    if (!selected) {
      innerScale.value = withTiming(0, { duration: 150 });
    }
  }, [selected, innerScale]);

  const outerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: outerScale.value }],
  }));

  const innerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: innerScale.value }],
  }));

  const outerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.05)'
    : isDark
      ? colors.surface
      : '#fff';

  const outerBorder = selected
    ? colors.primary
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.2)'
        : 'rgba(15,23,42,0.15)'
      : colors.border;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      style={[styles.radioContainer, disabled && styles.disabled]}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      accessibilityLabel={option.label}
    >
      <Animated.View
        style={[
          styles.radioOuter,
          {
            width: currentSize.outer,
            height: currentSize.outer,
            backgroundColor: outerBg,
            borderColor: outerBorder,
          },
          outerAnimatedStyle,
        ]}
      >
        <Animated.View
          style={[
            styles.radioInner,
            {
              width: currentSize.inner,
              height: currentSize.inner,
              backgroundColor: colors.primary,
            },
            innerAnimatedStyle,
          ]}
        />
      </Animated.View>

      {(option.label || option.description) && (
        <View style={styles.textContainer}>
          {option.label && (
            <Text style={[styles.label, { fontSize: currentSize.label, color: colors.text }]}>
              {option.label}
            </Text>
          )}
          {option.description && (
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {option.description}
            </Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 4,
  },
  horizontal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  disabled: {
    opacity: 0.5,
  },
  radioOuter: {
    borderRadius: 999,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    borderRadius: 999,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  label: {
    fontWeight: '500',
  },
  description: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
});
