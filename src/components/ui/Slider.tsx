import { useState, useRef } from 'react';
import { View, Text, StyleSheet, PanResponder, LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  onSlidingComplete?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  disabled?: boolean;
  showMarks?: boolean;
  marks?: number[];
}

export function Slider({
  value,
  onValueChange,
  onSlidingComplete,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  formatValue = (v) => v.toString(),
  disabled = false,
  showMarks = false,
  marks,
}: SliderProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [sliderWidth, setSliderWidth] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const scaleAnim = useSharedValue(1);

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const clamp = (val: number, minVal: number, maxVal: number) =>
    Math.min(Math.max(val, minVal), maxVal);

  const getValueFromPosition = (x: number) => {
    const ratio = clamp(x / sliderWidth, 0, 1);
    const rawValue = min + ratio * (max - min);
    const steppedValue = Math.round(rawValue / step) * step;
    return clamp(steppedValue, min, max);
  };

  const getPositionFromValue = (val: number) => {
    if (sliderWidth === 0) return 0;
    return ((val - min) / (max - min)) * sliderWidth;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (_, gestureState) => {
        setIsSliding(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        scaleAnim.value = withSpring(1.2, { damping: 8, stiffness: 100 });

        const newValue = getValueFromPosition(gestureState.x0);
        if (newValue !== value) {
          onValueChange(newValue);
        }
      },
      onPanResponderMove: (_, gestureState) => {
        const newValue = getValueFromPosition(gestureState.x0 + gestureState.dx);
        if (newValue !== value) {
          onValueChange(newValue);
          // Light haptic at step boundaries
          Haptics.selectionAsync();
        }
      },
      onPanResponderRelease: () => {
        setIsSliding(false);
        onSlidingComplete?.(value);
        scaleAnim.value = withSpring(1, { damping: 8, stiffness: 100 });
      },
    }),
  ).current;

  const handleLayout = (event: LayoutChangeEvent) => {
    setSliderWidth(event.nativeEvent.layout.width);
  };

  const trackBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : isDark
      ? 'rgba(255,255,255,0.15)'
      : '#E5E7EB';

  const filledTrackBg = disabled ? colors.textMuted : colors.primary;
  const thumbPosition = getPositionFromValue(value);
  const filledWidth = `${((value - min) / (max - min)) * 100}%`;

  const markPositions = marks || (showMarks ? [min, (min + max) / 2, max] : []);

  return (
    <View
      style={[styles.container, disabled && styles.disabled]}
      accessibilityRole="adjustable"
      accessibilityLabel={label || 'Slider'}
      accessibilityValue={{ min, max, now: Math.round(value) }}
    >
      {(label || showValue) && (
        <View style={styles.header}>
          {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
          {showValue && (
            <Text style={[styles.value, { color: colors.primary }]}>{formatValue(value)}</Text>
          )}
        </View>
      )}

      <View style={styles.sliderContainer} onLayout={handleLayout} {...panResponder.panHandlers}>
        {/* Track */}
        <View
          style={[
            styles.track,
            {
              backgroundColor: trackBg,
              borderRadius: 4,
            },
          ]}
        >
          {/* Filled track */}
          <View
            style={[
              styles.filledTrack,
              {
                width: filledWidth as any,
                backgroundColor: filledTrackBg,
                borderRadius: 4,
              },
            ]}
          />
        </View>

        {/* Marks */}
        {markPositions.map((mark, index) => {
          const position = getPositionFromValue(mark);
          const isActive = value >= mark;
          return (
            <View
              key={index}
              style={[
                styles.mark,
                {
                  left: position - 3,
                  backgroundColor: isActive ? colors.primary : trackBg,
                },
              ]}
            />
          );
        })}

        {/* Thumb */}
        <Animated.View
          style={[
            styles.thumb,
            {
              left: thumbPosition - 12,
              backgroundColor: isGlass ? (isDark ? '#fff' : colors.primary) : colors.primary,
              borderColor: isGlass
                ? isDark
                  ? 'rgba(255,255,255,0.2)'
                  : 'transparent'
                : 'transparent',
              shadowColor: colors.primary,
              shadowOpacity: isSliding ? 0.4 : 0.2,
            },
            thumbAnimatedStyle,
          ]}
        />
      </View>

      {/* Min/Max labels */}
      {showMarks && (
        <View style={styles.minMaxLabels}>
          <Text style={[styles.minMaxText, { color: colors.textMuted }]}>{formatValue(min)}</Text>
          <Text style={[styles.minMaxText, { color: colors.textMuted }]}>{formatValue(max)}</Text>
        </View>
      )}
    </View>
  );
}

// Range slider with two thumbs
export interface RangeSliderProps {
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  formatValue?: (value: number) => string;
  disabled?: boolean;
}

export function RangeSlider({
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  formatValue = (v) => v.toString(),
  disabled = false,
}: RangeSliderProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [sliderWidth, setSliderWidth] = useState(0);
  const [activeThumb, setActiveThumb] = useState<'min' | 'max' | null>(null);

  const clamp = (val: number, minVal: number, maxVal: number) =>
    Math.min(Math.max(val, minVal), maxVal);

  const getValueFromPosition = (x: number) => {
    const ratio = clamp(x / sliderWidth, 0, 1);
    const rawValue = min + ratio * (max - min);
    const steppedValue = Math.round(rawValue / step) * step;
    return clamp(steppedValue, min, max);
  };

  const getPositionFromValue = (val: number) => {
    if (sliderWidth === 0) return 0;
    return ((val - min) / (max - min)) * sliderWidth;
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    setSliderWidth(event.nativeEvent.layout.width);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderGrant: (_, gestureState) => {
        const touchX = gestureState.x0;
        const minPos = getPositionFromValue(value[0]);
        const maxPos = getPositionFromValue(value[1]);

        // Determine which thumb is closer
        const distToMin = Math.abs(touchX - minPos);
        const distToMax = Math.abs(touchX - maxPos);
        setActiveThumb(distToMin < distToMax ? 'min' : 'max');
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
      onPanResponderMove: (_, gestureState) => {
        const newValue = getValueFromPosition(gestureState.x0 + gestureState.dx);

        if (activeThumb === 'min') {
          const clampedValue = clamp(newValue, min, value[1] - step);
          if (clampedValue !== value[0]) {
            onValueChange([clampedValue, value[1]]);
            Haptics.selectionAsync();
          }
        } else if (activeThumb === 'max') {
          const clampedValue = clamp(newValue, value[0] + step, max);
          if (clampedValue !== value[1]) {
            onValueChange([value[0], clampedValue]);
            Haptics.selectionAsync();
          }
        }
      },
      onPanResponderRelease: () => {
        setActiveThumb(null);
      },
    }),
  ).current;

  const trackBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : isDark
      ? 'rgba(255,255,255,0.15)'
      : '#E5E7EB';

  const minPos = getPositionFromValue(value[0]);
  const maxPos = getPositionFromValue(value[1]);

  return (
    <View
      style={[styles.container, disabled && styles.disabled]}
      accessibilityRole="adjustable"
      accessibilityLabel={label || 'Range slider'}
      accessibilityValue={{ min, max, now: Math.round(value[0]) }}
    >
      {label && (
        <View style={styles.header}>
          <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
          <Text style={[styles.value, { color: colors.primary }]}>
            {formatValue(value[0])} - {formatValue(value[1])}
          </Text>
        </View>
      )}

      <View style={styles.sliderContainer} onLayout={handleLayout} {...panResponder.panHandlers}>
        <View style={[styles.track, { backgroundColor: trackBg, borderRadius: 4 }]}>
          {/* Filled range */}
          <View
            style={[
              styles.rangeTrack,
              {
                left: minPos,
                width: maxPos - minPos,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>

        {/* Min thumb */}
        <View
          style={[
            styles.thumb,
            {
              left: minPos - 12,
              backgroundColor: colors.primary,
              transform: [{ scale: activeThumb === 'min' ? 1.2 : 1 }],
            },
          ]}
        />

        {/* Max thumb */}
        <View
          style={[
            styles.thumb,
            {
              left: maxPos - 12,
              backgroundColor: colors.primary,
              transform: [{ scale: activeThumb === 'max' ? 1.2 : 1 }],
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  disabled: {
    opacity: 0.5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
  sliderContainer: {
    height: 40,
    justifyContent: 'center',
  },
  track: {
    height: 8,
  },
  filledTrack: {
    height: '100%',
    position: 'absolute',
    left: 0,
  },
  rangeTrack: {
    height: '100%',
    position: 'absolute',
    borderRadius: 4,
  },
  thumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  mark: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    top: 17,
  },
  minMaxLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  minMaxText: {
    fontSize: 12,
  },
});
