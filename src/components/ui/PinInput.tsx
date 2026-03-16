import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface PinInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  secureTextEntry?: boolean;
  autoFocus?: boolean;
}

export function PinInput({
  length = 6,
  value,
  onChange,
  onComplete,
  label,
  error,
  disabled = false,
  secureTextEntry = false,
  autoFocus = true,
}: PinInputProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const inputRef = useRef<TextInput>(null);
  const [isFocused, setIsFocused] = useState(false);
  const shakeX = useSharedValue(0);

  // Track which cell index should animate (bump) on next render
  const [animatingIndex, setAnimatingIndex] = useState(-1);

  useEffect(() => {
    if (autoFocus) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [autoFocus]);

  useEffect(() => {
    if (value.length === length) {
      onComplete?.(value);
    }
  }, [value, length, onComplete]);

  useEffect(() => {
    // Trigger animation on the latest filled cell
    if (value.length > 0 && value.length <= length) {
      setAnimatingIndex(value.length - 1);
    }
  }, [value, length]);

  const shake = useCallback(() => {
    shakeX.value = withSequence(
      withTiming(10, { duration: 50 }),
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-10, { duration: 50 }),
      withTiming(0, { duration: 50 }),
    );
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }, [shakeX]);

  useEffect(() => {
    if (error) {
      shake();
    }
  }, [error, shake]);

  const handlePress = () => {
    if (!disabled) {
      inputRef.current?.focus();
    }
  };

  const handleChangeText = (text: string) => {
    // Only allow digits
    const cleaned = text.replace(/\D/g, '').slice(0, length);

    if (cleaned.length > value.length) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    onChange(cleaned);
  };

  const handleKeyPress = (e: any) => {
    if (e.nativeEvent.key === 'Backspace' && value.length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const cellBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#fff';

  const getCellBorder = (index: number) => {
    if (error) return colors.error;
    if (isFocused && index === value.length) return colors.primary;
    if (value[index]) return colors.primary;
    return isGlass ? (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)') : colors.border;
  };

  const shakeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  return (
    <View style={styles.container} accessibilityLabel="PIN input">
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <Pressable onPress={handlePress} disabled={disabled}>
        <Animated.View style={[styles.cellsContainer, shakeAnimatedStyle]}>
          {Array(length)
            .fill(0)
            .map((_, index) => (
              <PinCell
                key={index}
                index={index}
                cellBg={cellBg}
                borderColor={getCellBorder(index)}
                borderRadius={spacing.inputRadius}
                disabled={disabled}
                shouldAnimate={animatingIndex === index}
                onAnimationDone={() => {
                  if (animatingIndex === index) setAnimatingIndex(-1);
                }}
                isFocused={isFocused}
                valueLength={value.length}
                charAtIndex={value[index]}
                secureTextEntry={secureTextEntry}
                textColor={colors.text}
                cursorColor={colors.primary}
              />
            ))}
        </Animated.View>
      </Pressable>

      {/* Hidden input */}
      <TextInput
        ref={inputRef}
        style={styles.hiddenInput}
        value={value}
        onChangeText={handleChangeText}
        onKeyPress={handleKeyPress}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType="number-pad"
        maxLength={length}
        editable={!disabled}
        caretHidden
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
      />

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

// Extracted cell component so each cell owns its own shared value
interface PinCellProps {
  index: number;
  cellBg: string;
  borderColor: string;
  borderRadius: number;
  disabled: boolean;
  shouldAnimate: boolean;
  onAnimationDone: () => void;
  isFocused: boolean;
  valueLength: number;
  charAtIndex: string | undefined;
  secureTextEntry: boolean;
  textColor: string;
  cursorColor: string;
}

function PinCell({
  index,
  cellBg,
  borderColor,
  borderRadius,
  disabled,
  shouldAnimate,
  onAnimationDone,
  isFocused,
  valueLength,
  charAtIndex,
  secureTextEntry,
  textColor,
  cursorColor,
}: PinCellProps) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (shouldAnimate) {
      scale.value = withSequence(
        withTiming(1.1, { duration: 100 }),
        withTiming(1, { duration: 100 }),
      );
      onAnimationDone();
    }
  }, [shouldAnimate, scale, onAnimationDone]);

  const cellAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.cell,
        {
          backgroundColor: cellBg,
          borderColor,
          borderRadius,
          opacity: disabled ? 0.5 : 1,
        },
        cellAnimatedStyle,
      ]}
    >
      {charAtIndex ? (
        <Text style={[styles.cellText, { color: textColor }]}>
          {secureTextEntry ? '●' : charAtIndex}
        </Text>
      ) : (
        isFocused &&
        index === valueLength && <View style={[styles.cursor, { backgroundColor: cursorColor }]} />
      )}
    </Animated.View>
  );
}

// OTP Input with resend functionality
export interface OTPInputProps extends PinInputProps {
  resendDelay?: number;
  onResend?: () => void;
}

export function OTPInput({ resendDelay = 60, onResend, ...props }: OTPInputProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const [countdown, setCountdown] = useState(resendDelay);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleResend = () => {
    if (!canResend) return;
    onResend?.();
    setCountdown(resendDelay);
    setCanResend(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <View>
      <PinInput {...props} />
      <View style={styles.resendContainer}>
        {canResend ? (
          <Pressable onPress={handleResend}>
            <Text style={[styles.resendText, { color: colors.primary }]}>Resend Code</Text>
          </Pressable>
        ) : (
          <Text style={[styles.resendText, { color: colors.textMuted }]}>
            Resend in {countdown}s
          </Text>
        )}
      </View>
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
    marginBottom: 12,
    textAlign: 'center',
  },
  cellsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  cell: {
    width: 48,
    height: 56,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellText: {
    fontSize: 24,
    fontWeight: '600',
  },
  cursor: {
    width: 2,
    height: 24,
    opacity: 0.8,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  error: {
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },
  resendContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  resendText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
