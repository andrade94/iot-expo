import { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { Icon, type IconName } from './Icon';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  error?: boolean;
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
  error = false,
}: CheckboxProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const scale = useSharedValue(1);

  const sizes = {
    sm: { box: 18, icon: 14, label: 14 },
    md: { box: 22, icon: 16, label: 15 },
    lg: { box: 26, icon: 20, label: 16 },
  };

  const currentSize = sizes[size];

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    scale.value = withSequence(
      withTiming(0.85, { duration: 50 }),
      withSpring(1, { damping: 15, stiffness: 200 }),
    );

    onChange(!checked);
  }, [disabled, checked, onChange, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const boxBg = checked
    ? colors.primary
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.08)'
        : 'rgba(15,23,42,0.05)'
      : isDark
        ? colors.surface
        : '#fff';

  const boxBorder = error
    ? colors.error
    : checked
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
      style={[styles.container, disabled && styles.disabled]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
    >
      <Animated.View
        style={[
          styles.checkbox,
          {
            width: currentSize.box,
            height: currentSize.box,
            borderRadius: spacing.buttonRadius / 2,
            backgroundColor: boxBg,
            borderColor: boxBorder,
          },
          animatedStyle,
        ]}
      >
        {checked && <Icon name="check" size={currentSize.icon} color="#fff" />}
      </Animated.View>

      {(label || description) && (
        <View style={styles.textContainer}>
          {label && (
            <Text style={[styles.label, { fontSize: currentSize.label, color: colors.text }]}>
              {label}
            </Text>
          )}
          {description && (
            <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

export interface CheckboxGroupProps {
  options: { value: string; label: string; description?: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

export function CheckboxGroup({
  options,
  selected,
  onChange,
  disabled = false,
}: CheckboxGroupProps) {
  const handleChange = (value: string, checked: boolean) => {
    if (checked) {
      onChange([...selected, value]);
    } else {
      onChange(selected.filter((v) => v !== value));
    }
  };

  return (
    <View style={styles.group}>
      {options.map((option) => (
        <Checkbox
          key={option.value}
          checked={selected.includes(option.value)}
          onChange={(checked) => handleChange(option.value, checked)}
          label={option.label}
          description={option.description}
          disabled={disabled}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  disabled: {
    opacity: 0.5,
  },
  checkbox: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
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
  group: {
    gap: 4,
  },
});
