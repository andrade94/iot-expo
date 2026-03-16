import { useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Icon, type IconName } from './Icon';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface SegmentOption {
  value: string;
  label: string;
  icon?: IconName;
}

export interface SegmentedControlProps {
  options: SegmentOption[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  accessibilityLabel?: string;
}

export function SegmentedControl({
  options,
  value,
  onChange,
  disabled = false,
  size = 'md',
  accessibilityLabel,
}: SegmentedControlProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const translateX = useSharedValue(0);
  const segmentWidths = useRef<number[]>([]);
  const containerWidth = useRef(0);

  const sizes = {
    sm: { height: 32, fontSize: 13, iconSize: 16, padding: 8 },
    md: { height: 40, fontSize: 14, iconSize: 18, padding: 12 },
    lg: { height: 48, fontSize: 15, iconSize: 20, padding: 16 },
  };

  const currentSize = sizes[size];
  const selectedIndex = options.findIndex((opt) => opt.value === value);

  useEffect(() => {
    if (segmentWidths.current.length === options.length && selectedIndex >= 0) {
      let offset = 0;
      for (let i = 0; i < selectedIndex; i++) {
        offset += segmentWidths.current[i];
      }
      translateX.value = withSpring(offset, {
        damping: 20,
        stiffness: 200,
      });
    }
  }, [selectedIndex, translateX, options.length]);

  const handlePress = (option: SegmentOption) => {
    if (disabled || option.value === value) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChange(option.value);
  };

  const handleSegmentLayout = (index: number, event: LayoutChangeEvent) => {
    segmentWidths.current[index] = event.nativeEvent.layout.width;
  };

  const containerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.06)'
    : isDark
      ? colors.surface
      : '#f0f0f0';

  const indicatorBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.15)'
      : 'rgba(255,255,255,0.8)'
    : isDark
      ? colors.background
      : '#fff';

  const indicatorBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : 'transparent';

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: containerBg,
          borderRadius: spacing.buttonRadius,
          height: currentSize.height,
        },
        disabled && styles.disabled,
      ]}
      onLayout={(e) => {
        containerWidth.current = e.nativeEvent.layout.width;
      }}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
    >
      {/* Animated indicator */}
      {selectedIndex >= 0 && (
        <Animated.View
          style={[
            styles.indicator,
            {
              width: `${100 / options.length}%`,
              backgroundColor: indicatorBg,
              borderRadius: spacing.buttonRadius - 2,
              borderWidth: isGlass ? 1 : 0,
              borderColor: indicatorBorder,
            },
            animatedIndicatorStyle,
          ]}
        >
          {isGlass && !isDark && (
            <BlurView
              intensity={20}
              tint="light"
              style={[StyleSheet.absoluteFill, { borderRadius: spacing.buttonRadius - 2 }]}
            />
          )}
        </Animated.View>
      )}

      {/* Segments */}
      {options.map((option, index) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => handlePress(option)}
            onLayout={(e) => handleSegmentLayout(index, e)}
            style={[styles.segment, { paddingHorizontal: currentSize.padding }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={option.label}
          >
            {option.icon && (
              <Icon
                name={option.icon}
                size={currentSize.iconSize}
                color={isSelected ? colors.text : colors.textMuted}
                style={styles.segmentIcon}
              />
            )}
            <Text
              style={[
                styles.segmentText,
                {
                  fontSize: currentSize.fontSize,
                  color: isSelected ? colors.text : colors.textMuted,
                  fontWeight: isSelected ? '600' : '400',
                },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 3,
  },
  disabled: {
    opacity: 0.5,
  },
  indicator: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  segmentIcon: {
    marginRight: 6,
  },
  segmentText: {
    textAlign: 'center',
  },
});
