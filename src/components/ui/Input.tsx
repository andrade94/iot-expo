import { useState, forwardRef, useCallback, useEffect } from 'react';
import { View, TextInput, Text, Pressable, StyleSheet, type TextInputProps } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  icon?: IconName;
  rightIcon?: IconName;
  onRightIconPress?: () => void;
  containerClassName?: string;
  className?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      hint,
      icon,
      rightIcon,
      onRightIconPress,
      containerClassName,
      className,
      secureTextEntry,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const { config } = useDesignTheme();
    const isGlass = config.style === 'glass';
    const isDark = config.isDark;
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const isPassword = secureTextEntry !== undefined;

    const glowOpacity = useSharedValue(0);
    const labelOpacity = useSharedValue(0);
    const errorOpacity = useSharedValue(0);

    useEffect(() => {
      labelOpacity.value = withTiming(1, { duration: 200 });
    }, [labelOpacity]);

    useEffect(() => {
      errorOpacity.value = withTiming(error ? 1 : 0, { duration: 200 });
    }, [error, errorOpacity]);

    const labelAnimatedStyle = useAnimatedStyle(() => ({
      opacity: labelOpacity.value,
    }));

    const glowAnimatedStyle = useAnimatedStyle(() => ({
      opacity: glowOpacity.value,
    }));

    const errorAnimatedStyle = useAnimatedStyle(() => ({
      opacity: errorOpacity.value,
    }));

    const handleFocus = useCallback(
      (e: any) => {
        setIsFocused(true);
        if (isGlass) {
          glowOpacity.value = withTiming(0.6, { duration: 200 });
        }
        if (process.env.EXPO_OS === 'ios') {
          Haptics.selectionAsync();
        }
        onFocus?.(e);
      },
      [glowOpacity, onFocus, isGlass],
    );

    const handleBlur = useCallback(
      (e: any) => {
        setIsFocused(false);
        glowOpacity.value = withTiming(0, { duration: 200 });
        onBlur?.(e);
      },
      [glowOpacity, onBlur],
    );

    const togglePassword = useCallback(() => {
      setShowPassword((prev) => !prev);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.selectionAsync();
      }
    }, []);

    // Get theme-based styles
    const getInputStyles = () => {
      const { colors, spacing } = config;

      const borderColor = error
        ? colors.error
        : isFocused
          ? colors.inputBorderFocus
          : colors.inputBorder;

      const borderWidth = isFocused || error ? 2 : 1;

      return {
        borderColor,
        borderWidth,
        borderRadius: spacing.inputRadius,
        backgroundColor: colors.inputBackground,
      };
    };

    const inputStyles = getInputStyles();
    const { colors } = config;

    const iconColor = error ? colors.error : isFocused ? colors.inputBorderFocus : colors.textMuted;

    return (
      <View className={cn('mb-5', containerClassName)}>
        {label && (
          <Animated.Text
            style={[styles.label, labelAnimatedStyle, { color: colors.textSecondary }]}
          >
            {label}
          </Animated.Text>
        )}

        <View style={styles.inputWrapper}>
          {/* Focus glow effect - glass theme */}
          {isGlass && (
            <Animated.View
              style={[
                styles.glowEffect,
                glowAnimatedStyle,
                {
                  shadowColor: colors.inputBorderFocus,
                },
              ]}
              pointerEvents="none"
            />
          )}

          {/* Subtle focus shadow - minimal theme */}
          {!isGlass && (
            <Animated.View
              style={[
                styles.minimalFocusEffect,
                glowAnimatedStyle,
                {
                  shadowColor: colors.inputBorderFocus,
                },
              ]}
              pointerEvents="none"
            />
          )}

          <View style={[styles.inputContainer, inputStyles]}>
            {/* Subtle inner gradient - only for glass theme */}
            {isGlass && (
              <LinearGradient
                colors={
                  isDark
                    ? ['rgba(255,255,255,0.03)', 'rgba(255,255,255,0)']
                    : ['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.2)']
                }
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              />
            )}

            {icon && (
              <View style={styles.iconContainer}>
                <Icon name={icon} size={20} color={iconColor} />
              </View>
            )}

            <TextInput
              ref={ref}
              style={[
                styles.textInput,
                {
                  color: colors.text,
                  paddingLeft: icon ? 8 : 16,
                  paddingRight: isPassword || rightIcon ? 48 : 16,
                },
              ]}
              className={className}
              placeholderTextColor={colors.textMuted}
              selectionColor={colors.inputBorderFocus}
              secureTextEntry={isPassword && !showPassword}
              onFocus={handleFocus}
              onBlur={handleBlur}
              accessibilityLabel={label ?? props.placeholder ?? 'Text input'}
              accessibilityHint={hint}
              accessibilityState={{ disabled: !props.editable && props.editable !== undefined }}
              {...props}
            />

            {isPassword && (
              <Pressable
                onPress={togglePassword}
                style={styles.rightIconButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                accessibilityHint="Toggles password visibility"
              >
                <Icon
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={isFocused ? colors.inputBorderFocus : colors.textMuted}
                />
              </Pressable>
            )}

            {rightIcon && !isPassword && (
              <Pressable
                onPress={onRightIconPress}
                style={styles.rightIconButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel={`${rightIcon} action`}
                accessibilityHint="Activates the input action"
              >
                <Icon
                  name={rightIcon}
                  size={20}
                  color={isFocused ? colors.inputBorderFocus : colors.textMuted}
                />
              </Pressable>
            )}
          </View>
        </View>

        {/* Error message */}
        {error && (
          <Animated.View style={[styles.errorContainer, errorAnimatedStyle]}>
            <Icon name="error-outline" size={14} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error }]} accessibilityRole="alert">
              {error}
            </Text>
          </Animated.View>
        )}

        {/* Hint text */}
        {hint && !error && (
          <Text style={[styles.hintText, { color: colors.textMuted }]}>{hint}</Text>
        )}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 0.3,
  },
  inputWrapper: {
    position: 'relative',
  },
  glowEffect: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 20,
    backgroundColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 0,
  },
  minimalFocusEffect: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: 16,
    backgroundColor: 'transparent',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 0,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconContainer: {
    paddingLeft: 16,
  },
  textInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  rightIconButton: {
    paddingRight: 16,
    paddingLeft: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '500',
  },
  hintText: {
    fontSize: 12,
    marginTop: 8,
    marginLeft: 4,
  },
});
