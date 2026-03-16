import { useEffect } from 'react';
import { View, Text, Pressable, Modal, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

export interface DrawerItem {
  label: string;
  icon?: IconName;
  onPress: () => void;
  active?: boolean;
}

export interface DrawerSection {
  title?: string;
  items: DrawerItem[];
}

export interface DrawerProps {
  visible: boolean;
  onClose: () => void;
  sections: DrawerSection[];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  /** Side to slide from */
  side?: 'left' | 'right';
  /** Width as percentage of screen (0-1) */
  width?: number;
}

/**
 * Navigation drawer that slides in from left or right.
 *
 * @example
 * ```tsx
 * <Drawer
 *   visible={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   sections={[{
 *     title: 'Navigation',
 *     items: [
 *       { label: 'Home', icon: 'home', onPress: () => navigate('Home'), active: true },
 *       { label: 'Settings', icon: 'settings', onPress: () => navigate('Settings') },
 *     ],
 *   }]}
 * />
 * ```
 */
export function Drawer({
  visible,
  onClose,
  sections,
  header,
  footer,
  side = 'left',
  width = 0.8,
}: DrawerProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const drawerWidth = screenWidth * width;

  const slideAnim = useSharedValue(side === 'left' ? -drawerWidth : drawerWidth);
  const overlayAnim = useSharedValue(0);

  const drawerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slideAnim.value }],
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayAnim.value,
  }));

  useEffect(() => {
    if (visible) {
      slideAnim.value = withTiming(0, { duration: 250 });
      overlayAnim.value = withTiming(1, { duration: 250 });
    } else {
      slideAnim.value = withTiming(side === 'left' ? -drawerWidth : drawerWidth, { duration: 200 });
      overlayAnim.value = withTiming(0, { duration: 200 });
    }
  }, [visible, drawerWidth, side, slideAnim, overlayAnim]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.container}>
        {/* Overlay */}
        <Animated.View style={[styles.overlay, overlayAnimatedStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        {/* Drawer */}
        <Animated.View
          accessibilityRole="menu"
          accessibilityViewIsModal={true}
          style={[
            styles.drawer,
            {
              width: drawerWidth,
              backgroundColor: colors.background,
              [side]: 0,
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
            },
            drawerAnimatedStyle,
          ]}
        >
          {header && (
            <View style={[styles.header, { borderBottomColor: colors.border }]}>{header}</View>
          )}

          <View style={styles.content}>
            {sections.map((section, sIndex) => (
              <View key={sIndex} style={styles.section}>
                {section.title && (
                  <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>
                    {section.title}
                  </Text>
                )}
                {section.items.map((item, iIndex) => (
                  <Pressable
                    key={iIndex}
                    accessibilityRole="menuitem"
                    accessibilityLabel={item.label}
                    accessibilityState={{ selected: item.active }}
                    style={[styles.item, item.active && { backgroundColor: colors.primary + '15' }]}
                    onPress={() => {
                      item.onPress();
                      onClose();
                    }}
                  >
                    {item.icon && (
                      <Icon
                        name={item.icon}
                        size={22}
                        color={item.active ? colors.primary : colors.textSecondary}
                      />
                    )}
                    <Text
                      style={[
                        styles.itemLabel,
                        {
                          color: item.active ? colors.primary : colors.text,
                          fontWeight: item.active ? '600' : '400',
                        },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ))}
          </View>

          {footer && (
            <View style={[styles.footer, { borderTopColor: colors.border }]}>{footer}</View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  header: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  content: {
    flex: 1,
    paddingVertical: 8,
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    marginHorizontal: 8,
    borderRadius: 8,
  },
  itemLabel: {
    fontSize: 15,
  },
  footer: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
