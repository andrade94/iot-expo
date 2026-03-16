import { useState, useCallback } from 'react';
import { View, TextInput, Pressable, StyleSheet, type TextInputProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';

export interface SearchInputProps extends Omit<TextInputProps, 'className'> {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  containerClassName?: string;
}

export function SearchInput({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search...',
  containerClassName,
  onFocus,
  onBlur,
  ...props
}: SearchInputProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [isFocused, setIsFocused] = useState(false);
  const glowOpacity = useSharedValue(0);
  const iconScale = useSharedValue(1);

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const handleFocus = useCallback(
    (e: any) => {
      setIsFocused(true);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.selectionAsync();
      }
      glowOpacity.value = withTiming(0.6, { duration: 200 });
      iconScale.value = withSpring(1.1, { damping: 8, stiffness: 100 });
      onFocus?.(e);
    },
    [glowOpacity, iconScale, onFocus],
  );

  const handleBlur = useCallback(
    (e: any) => {
      setIsFocused(false);
      glowOpacity.value = withTiming(0, { duration: 200 });
      iconScale.value = withSpring(1, { damping: 8, stiffness: 100 });
      onBlur?.(e);
    },
    [glowOpacity, iconScale, onBlur],
  );

  const handleClear = useCallback(() => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onChangeText('');
    onClear?.();
  }, [onChangeText, onClear]);

  // Dynamic border color
  const borderColor = isFocused ? colors.primary : colors.inputBorder;
  const borderWidth = isFocused ? 2 : 1;

  // Background color based on theme
  const backgroundColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.04)'
      : 'rgba(255,255,255,0.8)'
    : colors.inputBackground;

  // Icon color
  const iconColor = isFocused ? colors.primary : colors.textMuted;

  return (
    <View className={cn('relative', containerClassName)} accessibilityRole="search">
      {/* Focus glow effect - glass theme */}
      {isGlass && (
        <Animated.View
          style={[
            styles.glowEffect,
            glowAnimatedStyle,
            {
              shadowColor: colors.primary,
              borderRadius: spacing.inputRadius,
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
              shadowColor: colors.primary,
              borderRadius: spacing.inputRadius,
            },
          ]}
          pointerEvents="none"
        />
      )}

      <View
        style={[
          styles.container,
          {
            backgroundColor,
            borderColor,
            borderWidth,
            borderRadius: spacing.inputRadius,
          },
        ]}
      >
        {/* Inner gradient for glass theme */}
        {isGlass && (
          <LinearGradient
            colors={
              isDark
                ? ['rgba(255,255,255,0.03)', 'rgba(255,255,255,0)']
                : ['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.2)']
            }
            style={[StyleSheet.absoluteFill, { borderRadius: spacing.inputRadius }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          />
        )}

        <Animated.View style={iconAnimatedStyle}>
          <Icon name="search" size={20} color={iconColor} />
        </Animated.View>

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={handleFocus}
          onBlur={handleBlur}
          selectionColor={colors.primary}
          {...props}
        />

        {value.length > 0 && (
          <Pressable
            onPress={handleClear}
            hitSlop={8}
            style={({ pressed }) => [
              styles.clearButton,
              {
                backgroundColor: pressed
                  ? isDark
                    ? 'rgba(255,255,255,0.1)'
                    : 'rgba(0,0,0,0.05)'
                  : 'transparent',
              },
            ]}
          >
            <Icon name="close" size={16} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 48,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowEffect: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    backgroundColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 0,
  },
  minimalFocusEffect: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: 'transparent',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 0,
  },
});
