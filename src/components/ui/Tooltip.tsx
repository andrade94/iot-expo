import { useState, useRef, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, Modal, LayoutRectangle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string | React.ReactNode;
  children: React.ReactNode;
  position?: TooltipPosition;
  delay?: number;
  disabled?: boolean;
  maxWidth?: number;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  delay = 0,
  disabled = false,
  maxWidth = 200,
}: TooltipProps) {
  const { config } = useDesignTheme();
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [visible, setVisible] = useState(false);
  const [triggerLayout, setTriggerLayout] = useState<LayoutRectangle | null>(null);
  const fadeAnim = useSharedValue(0);
  const triggerRef = useRef<View>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
  }));

  const showTooltip = useCallback(() => {
    if (disabled) return;

    triggerRef.current?.measureInWindow((x, y, width, height) => {
      setTriggerLayout({ x, y, width, height });

      if (delay > 0) {
        timeoutRef.current = setTimeout(() => {
          setVisible(true);
          fadeAnim.value = withTiming(1, { duration: 150 });
        }, delay);
      } else {
        setVisible(true);
        fadeAnim.value = withTiming(1, { duration: 150 });
      }
    });
  }, [disabled, delay, fadeAnim]);

  const hideTooltip = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    fadeAnim.value = withTiming(0, { duration: 100 });
    // Delay hiding the modal to allow animations to complete
    setTimeout(() => setVisible(false), 100);
  }, [fadeAnim]);

  const getTooltipPosition = () => {
    if (!triggerLayout) return { top: 0, left: 0 };

    const ARROW_SIZE = 8;
    const OFFSET = 8;
    const { x, y, width, height } = triggerLayout;

    switch (position) {
      case 'top':
        return {
          top: y - OFFSET - ARROW_SIZE,
          left: x + width / 2,
          transform: [{ translateX: -maxWidth / 2 }, { translateY: -50 }],
        };
      case 'bottom':
        return {
          top: y + height + OFFSET + ARROW_SIZE,
          left: x + width / 2,
          transform: [{ translateX: -maxWidth / 2 }],
        };
      case 'left':
        return {
          top: y + height / 2,
          left: x - OFFSET - ARROW_SIZE,
          transform: [{ translateX: -maxWidth }, { translateY: -25 }],
        };
      case 'right':
        return {
          top: y + height / 2,
          left: x + width + OFFSET + ARROW_SIZE,
          transform: [{ translateY: -25 }],
        };
      default:
        return { top: 0, left: 0 };
    }
  };

  const getArrowPosition = () => {
    switch (position) {
      case 'top':
        return styles.arrowBottom;
      case 'bottom':
        return styles.arrowTop;
      case 'left':
        return styles.arrowRight;
      case 'right':
        return styles.arrowLeft;
      default:
        return {};
    }
  };

  const tooltipBg = isGlass
    ? isDark
      ? 'rgba(30,41,59,0.95)'
      : 'rgba(15,23,42,0.9)'
    : isDark
      ? '#1f2937'
      : '#1f2937';

  const tooltipPosition = getTooltipPosition();

  return (
    <>
      <Pressable
        ref={triggerRef}
        onPressIn={showTooltip}
        onPressOut={hideTooltip}
        onLongPress={showTooltip}
      >
        {children}
      </Pressable>

      <Modal transparent visible={visible} animationType="none">
        <Pressable style={styles.overlay} onPress={hideTooltip}>
          <Animated.View
            accessibilityRole="summary"
            accessibilityLabel={typeof content === 'string' ? content : undefined}
            style={[
              styles.tooltip,
              {
                backgroundColor: tooltipBg,
                maxWidth,
                ...tooltipPosition,
              },
              animatedStyle,
            ]}
          >
            {/* Arrow */}
            <View style={[styles.arrow, getArrowPosition(), { borderBottomColor: tooltipBg }]} />

            {typeof content === 'string' ? (
              <Text style={styles.tooltipText}>{content}</Text>
            ) : (
              content
            )}
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

// Info tooltip with icon
export interface InfoTooltipProps {
  content: string;
  iconSize?: number;
}

export function InfoTooltip({ content, iconSize = 18 }: InfoTooltipProps) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <Tooltip content={content}>
      <View style={styles.infoIcon}>
        <Text style={[styles.infoIconText, { color: colors.textMuted, fontSize: iconSize }]}>
          ⓘ
        </Text>
      </View>
    </Tooltip>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  tooltip: {
    position: 'absolute',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tooltipText: {
    color: '#fff',
    fontSize: 13,
    lineHeight: 18,
  },
  arrow: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  arrowTop: {
    top: -8,
    alignSelf: 'center',
    transform: [{ rotate: '180deg' }],
  },
  arrowBottom: {
    bottom: -8,
    alignSelf: 'center',
  },
  arrowLeft: {
    left: -12,
    top: '50%',
    transform: [{ rotate: '90deg' }, { translateY: -4 }],
  },
  arrowRight: {
    right: -12,
    top: '50%',
    transform: [{ rotate: '-90deg' }, { translateY: -4 }],
  },
  infoIcon: {
    padding: 4,
  },
  infoIconText: {
    fontWeight: '500',
  },
});
