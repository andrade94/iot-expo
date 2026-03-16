import { useCallback, useEffect } from 'react';
import { StyleSheet, Pressable, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface FABProps {
  icon?: IconName;
  label?: string;
  onPress: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  visible?: boolean;
}

export function FAB({
  icon = 'add',
  label,
  onPress,
  position = 'bottom-right',
  size = 'md',
  variant = 'primary',
  disabled = false,
  visible = true,
}: FABProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const insets = useSafeAreaInsets();

  const scaleAnim = useSharedValue(visible ? 1 : 0);

  const sizes = {
    sm: { button: 48, icon: 20, fontSize: 13 },
    md: { button: 56, icon: 24, fontSize: 14 },
    lg: { button: 64, icon: 28, fontSize: 15 },
  };

  const currentSize = sizes[size];

  // Animate visibility
  useEffect(() => {
    if (visible) {
      scaleAnim.value = withSpring(1, { damping: 15, stiffness: 200 });
    } else {
      scaleAnim.value = withTiming(0, { duration: 150 });
    }
  }, [visible, scaleAnim]);

  const handlePressIn = useCallback(() => {
    scaleAnim.value = withSpring(0.9, { damping: 15, stiffness: 200 });
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    scaleAnim.value = withSpring(1, { damping: 15, stiffness: 200 });
  }, [scaleAnim]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    if (process.env.EXPO_OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  }, [disabled, onPress]);

  const getPositionStyle = () => {
    const base = {
      bottom: insets.bottom + 16,
    };
    switch (position) {
      case 'bottom-left':
        return { ...base, left: 16 };
      case 'bottom-center':
        return { ...base, alignSelf: 'center' as const };
      default:
        return { ...base, right: 16 };
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const isPrimary = variant === 'primary';
  const isExtended = !!label;

  const bgColor = isPrimary
    ? colors.primary
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.15)'
        : 'rgba(255,255,255,0.9)'
      : isDark
        ? colors.surface
        : '#fff';

  const iconColor = isPrimary ? '#fff' : colors.text;

  const accessibilityLabel = label ? `${label}` : `${icon} action`;

  const renderContent = () => (
    <>
      <Icon name={icon} size={currentSize.icon} color={iconColor} />
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: iconColor,
              fontSize: currentSize.fontSize,
              marginLeft: 8,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </>
  );

  // Primary with gradient
  if (isPrimary && isGlass) {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        accessibilityHint="Floating action button"
        style={[
          styles.fab,
          getPositionStyle(),
          animatedStyle,
          {
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <LinearGradient
          colors={['#0ea5e9', '#0284c7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.fabInner,
            {
              height: currentSize.button,
              minWidth: currentSize.button,
              borderRadius: isExtended ? currentSize.button / 2 : currentSize.button / 2,
              paddingHorizontal: isExtended ? 20 : 0,
            },
          ]}
        >
          {renderContent()}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  // Secondary with blur
  if (!isPrimary && isGlass) {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        accessibilityHint="Floating action button"
        style={[
          styles.fab,
          getPositionStyle(),
          styles.fabBlur,
          animatedStyle,
          {
            height: currentSize.button,
            minWidth: currentSize.button,
            borderRadius: isExtended ? currentSize.button / 2 : currentSize.button / 2,
            borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.1)',
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <BlurView
          intensity={isDark ? 40 : 60}
          tint={isDark ? 'dark' : 'light'}
          style={[
            styles.fabInner,
            {
              height: currentSize.button,
              minWidth: currentSize.button,
              borderRadius: isExtended ? currentSize.button / 2 : currentSize.button / 2,
              paddingHorizontal: isExtended ? 20 : 0,
            },
          ]}
        >
          {renderContent()}
        </BlurView>
      </AnimatedPressable>
    );
  }

  // Solid style
  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      accessibilityHint="Floating action button"
      style={[
        styles.fab,
        getPositionStyle(),
        styles.fabSolid,
        animatedStyle,
        {
          height: currentSize.button,
          minWidth: currentSize.button,
          borderRadius: isExtended ? currentSize.button / 2 : currentSize.button / 2,
          backgroundColor: bgColor,
          paddingHorizontal: isExtended ? 20 : 0,
          opacity: disabled ? 0.5 : 1,
          boxShadow: isPrimary
            ? `0 4px 8px rgba(${parseInt(colors.primary.slice(1, 3), 16)}, ${parseInt(colors.primary.slice(3, 5), 16)}, ${parseInt(colors.primary.slice(5, 7), 16)}, 0.3)`
            : '0 4px 8px rgba(0, 0, 0, 0.15)',
        },
      ]}
    >
      {renderContent()}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    zIndex: 100,
  },
  fabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fabSolid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
  },
  fabBlur: {
    overflow: 'hidden',
    borderWidth: 1,
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.15)',
  },
  label: {
    fontWeight: '600',
  },
});
