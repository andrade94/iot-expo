import { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { BottomSheet } from './Modal';
import { Icon, type IconName } from './Icon';

export interface SelectOption {
  value: string;
  label: string;
  icon?: IconName;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  searchable?: boolean;
}

export function Select({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  label,
  error,
  disabled = false,
}: SelectProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find((opt) => opt.value === value);

  const handleOpen = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(true);
  }, [disabled]);

  const handleSelect = useCallback(
    (option: SelectOption) => {
      if (option.disabled) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onChange(option.value);
      setIsOpen(false);
    },
    [onChange],
  );

  const triggerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const triggerBorder = error
    ? colors.error
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.15)'
        : 'rgba(15,23,42,0.1)'
      : colors.border;

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        accessibilityRole="combobox"
        accessibilityLabel={label || placeholder}
        accessibilityState={{ expanded: isOpen, disabled }}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: triggerBg,
            borderColor: triggerBorder,
            borderRadius: spacing.inputRadius,
            opacity: pressed ? 0.8 : disabled ? 0.5 : 1,
          },
        ]}
      >
        {selectedOption?.icon && (
          <Icon
            name={selectedOption.icon}
            size={20}
            color={colors.textSecondary}
            style={styles.triggerIcon}
          />
        )}
        <Text
          style={[
            styles.triggerText,
            {
              color: selectedOption ? colors.text : colors.textMuted,
            },
          ]}
          numberOfLines={1}
        >
          {selectedOption?.label || placeholder}
        </Text>
        <Icon name="keyboard-arrow-down" size={24} color={colors.textMuted} />
      </Pressable>

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}

      <BottomSheet
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title={label || 'Select'}
        showHandle
        scrollable
      >
        <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => handleSelect(option)}
              disabled={option.disabled}
              accessibilityRole="button"
              accessibilityLabel={option.label}
              accessibilityState={{
                selected: option.value === value,
                disabled: option.disabled,
              }}
              style={({ pressed }) => [
                styles.option,
                {
                  backgroundColor: pressed
                    ? isDark
                      ? 'rgba(255,255,255,0.05)'
                      : 'rgba(0,0,0,0.03)'
                    : option.value === value
                      ? isDark
                        ? 'rgba(255,255,255,0.08)'
                        : 'rgba(0,0,0,0.05)'
                      : 'transparent',
                  opacity: option.disabled ? 0.5 : 1,
                  borderRadius: spacing.buttonRadius,
                },
              ]}
            >
              {option.icon && (
                <Icon
                  name={option.icon}
                  size={22}
                  color={option.value === value ? colors.primary : colors.textSecondary}
                  style={styles.optionIcon}
                />
              )}
              <Text
                style={[
                  styles.optionText,
                  {
                    color: option.value === value ? colors.primary : colors.text,
                    fontWeight: option.value === value ? '600' : '400',
                  },
                ]}
              >
                {option.label}
              </Text>
              {option.value === value && <Icon name="check" size={20} color={colors.primary} />}
            </Pressable>
          ))}
        </ScrollView>
      </BottomSheet>
    </View>
  );
}

// Multi-select variant
export interface MultiSelectProps {
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  maxSelected?: number;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = 'Select options',
  label,
  error,
  disabled = false,
  maxSelected,
}: MultiSelectProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [isOpen, setIsOpen] = useState(false);

  const selectedOptions = options.filter((opt) => value.includes(opt.value));

  const handleOpen = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(true);
  }, [disabled]);

  const handleToggle = useCallback(
    (option: SelectOption) => {
      if (option.disabled) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (value.includes(option.value)) {
        onChange(value.filter((v) => v !== option.value));
      } else {
        if (maxSelected && value.length >= maxSelected) return;
        onChange([...value, option.value]);
      }
    },
    [value, onChange, maxSelected],
  );

  const triggerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const triggerBorder = error
    ? colors.error
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.15)'
        : 'rgba(15,23,42,0.1)'
      : colors.border;

  const displayText =
    selectedOptions.length === 0
      ? placeholder
      : selectedOptions.length === 1
        ? selectedOptions[0].label
        : `${selectedOptions.length} selected`;

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        accessibilityRole="combobox"
        accessibilityLabel={label || placeholder}
        accessibilityState={{ expanded: isOpen, disabled }}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: triggerBg,
            borderColor: triggerBorder,
            borderRadius: spacing.inputRadius,
            opacity: pressed ? 0.8 : disabled ? 0.5 : 1,
          },
        ]}
      >
        <Text
          style={[
            styles.triggerText,
            {
              color: selectedOptions.length > 0 ? colors.text : colors.textMuted,
            },
          ]}
          numberOfLines={1}
        >
          {displayText}
        </Text>
        <Icon name="keyboard-arrow-down" size={24} color={colors.textMuted} />
      </Pressable>

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}

      <BottomSheet
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title={label || 'Select'}
        showHandle
        scrollable
      >
        <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
          {options.map((option) => {
            const isSelected = value.includes(option.value);
            const isDisabledByMax = maxSelected && value.length >= maxSelected && !isSelected;

            return (
              <Pressable
                key={option.value}
                onPress={() => handleToggle(option)}
                disabled={option.disabled || !!isDisabledByMax}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{
                  selected: isSelected,
                  disabled: option.disabled || !!isDisabledByMax,
                }}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: pressed
                      ? isDark
                        ? 'rgba(255,255,255,0.05)'
                        : 'rgba(0,0,0,0.03)'
                      : isSelected
                        ? isDark
                          ? 'rgba(255,255,255,0.08)'
                          : 'rgba(0,0,0,0.05)'
                        : 'transparent',
                    opacity: option.disabled || isDisabledByMax ? 0.5 : 1,
                    borderRadius: spacing.buttonRadius,
                  },
                ]}
              >
                <View
                  style={[
                    styles.multiCheckbox,
                    {
                      backgroundColor: isSelected ? colors.primary : 'transparent',
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {isSelected && <Icon name="check" size={14} color="#fff" />}
                </View>
                <Text
                  style={[
                    styles.optionText,
                    {
                      color: isSelected ? colors.primary : colors.text,
                      fontWeight: isSelected ? '600' : '400',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>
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
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
  },
  triggerIcon: {
    marginRight: 10,
  },
  triggerText: {
    flex: 1,
    fontSize: 15,
  },
  error: {
    fontSize: 12,
    marginTop: 6,
  },
  optionsList: {
    maxHeight: 300,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  optionIcon: {
    marginRight: 12,
  },
  optionText: {
    flex: 1,
    fontSize: 16,
  },
  multiCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
