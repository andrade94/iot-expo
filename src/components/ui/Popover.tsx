import { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  Dimensions,
  LayoutRectangle,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  width?: number;
  maxHeight?: number;
}

export function Popover({
  trigger,
  children,
  position = 'bottom',
  width = 200,
  maxHeight = 300,
}: PopoverProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [visible, setVisible] = useState(false);
  const [triggerLayout, setTriggerLayout] = useState<LayoutRectangle | null>(null);
  const fadeAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(0.95);
  const triggerRef = useRef<View>(null);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ scale: scaleAnim.value }],
  }));

  const showPopover = useCallback(() => {
    triggerRef.current?.measureInWindow((x, y, w, h) => {
      setTriggerLayout({ x, y, width: w, height: h });
      setVisible(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      fadeAnim.value = withTiming(1, { duration: 150 });
      scaleAnim.value = withSpring(1, { damping: 20, stiffness: 200 });
    });
  }, [fadeAnim, scaleAnim]);

  const hidePopover = useCallback(() => {
    fadeAnim.value = withTiming(0, { duration: 100 });
    scaleAnim.value = withTiming(0.95, { duration: 100 });
    // Delay hiding the modal to allow animations to complete
    setTimeout(() => setVisible(false), 100);
  }, [fadeAnim, scaleAnim]);

  const getPopoverPosition = () => {
    if (!triggerLayout) return { top: 0, left: 0 };

    const OFFSET = 8;
    const { x, y, width: tw, height: th } = triggerLayout;

    let top = y;
    let left = x;

    switch (position) {
      case 'top':
        top = y - OFFSET;
        left = x + tw / 2 - width / 2;
        break;
      case 'bottom':
        top = y + th + OFFSET;
        left = x + tw / 2 - width / 2;
        break;
      case 'left':
        top = y + th / 2 - 50;
        left = x - width - OFFSET;
        break;
      case 'right':
        top = y + th / 2 - 50;
        left = x + tw + OFFSET;
        break;
    }

    // Keep within screen bounds
    left = Math.max(8, Math.min(left, SCREEN_WIDTH - width - 8));
    top = Math.max(8, Math.min(top, SCREEN_HEIGHT - maxHeight - 8));

    return { top, left };
  };

  const popoverBg = isGlass
    ? isDark
      ? 'rgba(30,41,59,0.95)'
      : 'rgba(255,255,255,0.95)'
    : isDark
      ? colors.surface
      : '#fff';

  const popoverBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  const popoverPosition = getPopoverPosition();

  return (
    <>
      <Pressable ref={triggerRef} onPress={showPopover}>
        {trigger}
      </Pressable>

      <Modal transparent visible={visible} animationType="none">
        <Pressable style={styles.overlay} onPress={hidePopover}>
          <Animated.View
            accessibilityRole="menu"
            style={[
              styles.popover,
              {
                width,
                maxHeight,
                backgroundColor: popoverBg,
                borderColor: popoverBorder,
                borderRadius: spacing.cardRadius,
                ...popoverPosition,
              },
              animatedStyle,
            ]}
          >
            {isGlass && (
              <BlurView
                intensity={isDark ? 40 : 60}
                tint={isDark ? 'dark' : 'light'}
                style={[StyleSheet.absoluteFill, { borderRadius: spacing.cardRadius }]}
              />
            )}
            <ScrollView style={styles.popoverContent} showsVerticalScrollIndicator={false}>
              {children}
            </ScrollView>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

// Menu component built on Popover
export interface MenuItem {
  key: string;
  label: string;
  icon?: IconName;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface MenuProps {
  trigger: React.ReactNode;
  items: MenuItem[];
  header?: string;
  width?: number;
}

export function Menu({ trigger, items, header, width = 180 }: MenuProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isDark = config.isDark;

  const [visible, setVisible] = useState(false);

  const handleItemPress = (item: MenuItem) => {
    if (item.disabled) return;
    setVisible(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Small delay to allow animation to complete
    setTimeout(() => item.onPress(), 100);
  };

  return (
    <Popover
      trigger={<Pressable onPress={() => setVisible(!visible)}>{trigger}</Pressable>}
      width={width}
    >
      {header && (
        <View style={styles.menuHeader}>
          <Text style={[styles.menuHeaderText, { color: colors.textMuted }]}>{header}</Text>
        </View>
      )}
      {items.map((item, index) => (
        <Pressable
          key={item.key}
          onPress={() => handleItemPress(item)}
          disabled={item.disabled}
          accessibilityRole="menuitem"
          accessibilityLabel={item.label}
          accessibilityState={{ disabled: item.disabled }}
          style={({ pressed }) => [
            styles.menuItem,
            pressed && {
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
            },
            item.disabled && styles.menuItemDisabled,
            index === 0 &&
              !header && {
                borderTopLeftRadius: spacing.cardRadius,
                borderTopRightRadius: spacing.cardRadius,
              },
            index === items.length - 1 && {
              borderBottomLeftRadius: spacing.cardRadius,
              borderBottomRightRadius: spacing.cardRadius,
            },
          ]}
        >
          {item.icon && (
            <Icon
              name={item.icon}
              size={18}
              color={item.destructive ? colors.error : colors.textSecondary}
              style={styles.menuItemIcon}
            />
          )}
          <Text
            style={[
              styles.menuItemText,
              {
                color: item.destructive
                  ? colors.error
                  : item.disabled
                    ? colors.textMuted
                    : colors.text,
              },
            ]}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </Popover>
  );
}

// Dropdown menu with trigger button
export interface DropdownMenuProps extends Omit<MenuProps, 'trigger'> {
  label?: string;
  icon?: IconName;
  variant?: 'default' | 'ghost';
}

export function DropdownMenu({
  label,
  icon = 'more-vert',
  variant = 'default',
  ...menuProps
}: DropdownMenuProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const buttonBg =
    variant === 'ghost'
      ? 'transparent'
      : isGlass
        ? isDark
          ? 'rgba(255,255,255,0.08)'
          : 'rgba(15,23,42,0.05)'
        : isDark
          ? colors.surface
          : '#f5f5f5';

  return (
    <Menu
      {...menuProps}
      trigger={
        <View
          style={[
            styles.dropdownTrigger,
            {
              backgroundColor: buttonBg,
              borderRadius: spacing.buttonRadius,
              paddingHorizontal: label ? 12 : 8,
            },
          ]}
        >
          {label && <Text style={[styles.dropdownLabel, { color: colors.text }]}>{label}</Text>}
          <Icon name={icon} size={20} color={colors.textSecondary} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  popover: {
    position: 'absolute',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
    overflow: 'hidden',
  },
  popoverContent: {
    padding: 4,
  },
  menuHeader: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    marginBottom: 4,
  },
  menuHeaderText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  menuItemDisabled: {
    opacity: 0.5,
  },
  menuItemIcon: {
    marginRight: 10,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  dropdownLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
});
