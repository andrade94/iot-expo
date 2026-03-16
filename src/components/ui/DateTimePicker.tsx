import { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, Modal } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { format } from 'date-fns';
import { Icon, type IconName } from './Icon';

export interface DatePickerProps {
  label?: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  mode?: 'date' | 'time' | 'datetime';
  placeholder?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
  error?: string;
  format?: string;
}

export function DatePicker({
  label,
  value,
  onChange,
  mode = 'date',
  placeholder,
  minimumDate,
  maximumDate,
  disabled = false,
  error,
  format: dateFormat,
}: DatePickerProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(value || new Date());

  const getDefaultFormat = () => {
    switch (mode) {
      case 'time':
        return 'h:mm a';
      case 'datetime':
        return 'MMM d, yyyy h:mm a';
      default:
        return 'MMM d, yyyy';
    }
  };

  const formatValue = (date: Date | null) => {
    if (!date) return '';
    return format(date, dateFormat || getDefaultFormat());
  };

  const getIcon = (): IconName => {
    switch (mode) {
      case 'time':
        return 'schedule';
      case 'datetime':
        return 'event';
      default:
        return 'calendar-today';
    }
  };

  const handlePress = useCallback(() => {
    if (disabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTempDate(value || new Date());
    setShow(true);
  }, [disabled, value]);

  const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (process.env.EXPO_OS === 'android') {
      setShow(false);
      if (event.type === 'set' && selectedDate) {
        onChange(selectedDate);
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const handleConfirm = () => {
    onChange(tempDate);
    setShow(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleCancel = () => {
    setShow(false);
  };

  const handleClear = () => {
    onChange(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const inputBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const inputBorder = error
    ? colors.error
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.1)'
        : 'rgba(15,23,42,0.08)'
      : colors.border;

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <Pressable
        onPress={handlePress}
        disabled={disabled}
        accessibilityLabel={label || `Select ${mode}`}
        style={[
          styles.input,
          {
            backgroundColor: inputBg,
            borderColor: inputBorder,
            borderRadius: spacing.inputRadius,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <Icon name={getIcon()} size={20} color={colors.textMuted} style={styles.icon} />
        <Text style={[styles.value, { color: value ? colors.text : colors.textMuted }]}>
          {value ? formatValue(value) : placeholder || `Select ${mode}`}
        </Text>
        {value && !disabled && (
          <Pressable onPress={handleClear} hitSlop={8}>
            <Icon name="close" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </Pressable>

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}

      {/* iOS Modal Picker */}
      {process.env.EXPO_OS === 'ios' && show && (
        <Modal transparent animationType="fade" visible={show}>
          <Pressable style={styles.overlay} onPress={handleCancel}>
            {isGlass ? (
              <BlurView
                intensity={isDark ? 40 : 60}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.5)' }]} />
            )}
          </Pressable>
          <View style={styles.pickerContainer}>
            <View
              style={[
                styles.pickerContent,
                {
                  backgroundColor: isGlass
                    ? isDark
                      ? 'rgba(30,41,59,0.95)'
                      : 'rgba(255,255,255,0.95)'
                    : isDark
                      ? colors.surface
                      : '#fff',
                  borderColor: isGlass
                    ? isDark
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(15,23,42,0.08)'
                    : colors.border,
                },
              ]}
            >
              <View style={styles.pickerHeader}>
                <Pressable onPress={handleCancel}>
                  <Text style={[styles.pickerButton, { color: colors.textMuted }]}>Cancel</Text>
                </Pressable>
                <Text style={[styles.pickerTitle, { color: colors.text }]}>
                  {mode === 'time'
                    ? 'Select Time'
                    : mode === 'datetime'
                      ? 'Select Date & Time'
                      : 'Select Date'}
                </Text>
                <Pressable onPress={handleConfirm}>
                  <Text style={[styles.pickerButton, { color: colors.primary }]}>Done</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={tempDate}
                mode={mode === 'datetime' ? 'datetime' : mode}
                display="spinner"
                onChange={handleChange}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                textColor={colors.text}
                themeVariant={isDark ? 'dark' : 'light'}
              />
            </View>
          </View>
        </Modal>
      )}

      {/* Android Picker */}
      {process.env.EXPO_OS === 'android' && show && (
        <DateTimePicker
          value={tempDate}
          mode={mode === 'datetime' ? 'date' : mode}
          display="default"
          onChange={handleChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}
    </View>
  );
}

// Time-only picker convenience component
export function TimePicker(props: Omit<DatePickerProps, 'mode'>) {
  return <DatePicker {...props} mode="time" />;
}

// DateTime picker convenience component
export function DateTimePickerFull(props: Omit<DatePickerProps, 'mode'>) {
  return <DatePicker {...props} mode="datetime" />;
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
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
  },
  icon: {
    marginRight: 12,
  },
  value: {
    flex: 1,
    fontSize: 16,
  },
  error: {
    fontSize: 12,
    marginTop: 6,
  },
  overlay: {
    flex: 1,
  },
  pickerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  pickerContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingBottom: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  pickerButton: {
    fontSize: 16,
    fontWeight: '500',
  },
});
