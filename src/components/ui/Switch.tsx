import { Pressable } from 'react-native';
import { useEffect } from 'react';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { cn } from '@/src/lib/cn';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function Switch({ value, onValueChange, disabled, label, className }: SwitchProps) {
  const translateX = useSharedValue(value ? 20 : 2);
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  useEffect(() => {
    translateX.value = withSpring(value ? 20 : 2, { damping: 15, stiffness: 300 });
  }, [value, translateX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Inactive color adapts to theme style and color mode
  const inactiveColor = isGlass
    ? isDark
      ? 'rgba(100, 116, 139, 0.5)'
      : 'rgba(100, 116, 139, 0.3)'
    : isDark
      ? '#57534e'
      : '#d6d3d1';

  return (
    <Pressable
      onPress={() => !disabled && onValueChange(!value)}
      style={{
        backgroundColor: value ? colors.primary : inactiveColor,
      }}
      className={cn('w-12 h-7 rounded-full justify-center', disabled && 'opacity-50', className)}
      accessibilityRole="switch"
      accessibilityLabel={label ?? 'Toggle switch'}
      accessibilityState={{ checked: value, disabled }}
      accessibilityHint={`Double tap to turn ${value ? 'off' : 'on'}`}
    >
      <Animated.View style={thumbStyle} className="w-5 h-5 rounded-full bg-white shadow-sm" />
    </Pressable>
  );
}
