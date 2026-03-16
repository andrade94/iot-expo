import React, { useCallback, useEffect } from 'react';
import { View, Pressable, StyleSheet, Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from '@/src/components/ui';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_BAR_HORIZONTAL_MARGIN = 20;
const TAB_BAR_WIDTH = SCREEN_WIDTH - TAB_BAR_HORIZONTAL_MARGIN * 2;
const TAB_BAR_HEIGHT = 64;
const INDICATOR_HEIGHT = 44;
const INDICATOR_HORIZONTAL_PADDING = 6;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Individual tab item with animated icon
function TabItem({
  route,
  descriptor,
  index,
  isFocused,
  onPress,
  onLongPress,
  totalTabs,
}: {
  route: BottomTabBarProps['state']['routes'][0];
  descriptor: BottomTabBarProps['descriptors'][string];
  index: number;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
  totalTabs: number;
}) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';

  const scale = useSharedValue(1);
  const iconScale = useSharedValue(isFocused ? 1.12 : 1);

  useEffect(() => {
    iconScale.value = withSpring(isFocused ? 1.12 : 1, {
      damping: 12,
      stiffness: 180,
      mass: 0.6,
    });
  }, [isFocused]);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.88, { damping: 15, stiffness: 250 });
  }, []);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });
  }, []);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const { options } = descriptor;
  const label = options.title ?? route.name;
  const iconName = getTabIcon(route.name);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.tabItem, { width: TAB_BAR_WIDTH / totalTabs }, animatedContainerStyle]}
    >
      <Animated.View style={animatedIconStyle}>
        <Icon
          name={iconName}
          size={24}
          color={isFocused ? (isGlass ? colors.primary : colors.primary) : colors.textMuted}
        />
      </Animated.View>
      <Animated.Text
        style={[
          styles.tabLabel,
          {
            color: isFocused ? colors.text : colors.textMuted,
            fontWeight: isFocused ? '600' : '500',
            opacity: isFocused ? 1 : 0.7,
          },
        ]}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
    </AnimatedPressable>
  );
}

function getTabIcon(routeName: string): IconName {
  switch (routeName) {
    case 'index':
      return 'home';
    case 'explore':
      return 'explore';
    case 'profile':
      return 'account-circle';
    case 'settings':
      return 'settings';
    case 'showcase':
      return 'palette';
    default:
      return 'home';
  }
}

export function AnimatedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const insets = useSafeAreaInsets();

  const totalTabs = state.routes.length;
  const tabWidth = TAB_BAR_WIDTH / totalTabs;
  const indicatorWidth = tabWidth - INDICATOR_HORIZONTAL_PADDING * 2;

  // Animated indicator position
  const indicatorTranslateX = useSharedValue(state.index * tabWidth + INDICATOR_HORIZONTAL_PADDING);

  useEffect(() => {
    indicatorTranslateX.value = withSpring(state.index * tabWidth + INDICATOR_HORIZONTAL_PADDING, {
      damping: 18,
      stiffness: 160,
      mass: 0.7,
    });
  }, [state.index, tabWidth]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorTranslateX.value }],
    width: indicatorWidth,
  }));

  const handleTabPress = useCallback(
    (route: (typeof state.routes)[0], index: number) => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!event.defaultPrevented && state.index !== index) {
        navigation.navigate(route.name, route.params);
        if (Platform.OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
      }
    },
    [navigation, state.index],
  );

  const handleTabLongPress = useCallback(
    (route: (typeof state.routes)[0]) => {
      navigation.emit({
        type: 'tabLongPress',
        target: route.key,
      });
      if (Platform.OS === 'ios') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    },
    [navigation],
  );

  // Theme-based colors
  const barBg = isGlass
    ? isDark
      ? 'rgba(15, 23, 42, 0.75)'
      : 'rgba(248, 250, 252, 0.65)'
    : isDark
      ? colors.backgroundSecondary
      : '#ffffff';

  const barBorder = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.12)'
      : 'rgba(15,23,42,0.08)'
    : isDark
      ? 'rgba(255,255,255,0.06)'
      : 'rgba(0,0,0,0.04)';

  const indicatorBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(15,23,42,0.06)'
    : isDark
      ? 'rgba(255,255,255,0.08)'
      : 'rgba(0,0,0,0.05)';

  const bottomPadding = insets.bottom > 0 ? insets.bottom : 12;

  return (
    <View style={[styles.container, { paddingBottom: bottomPadding }]}>
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: isGlass ? 'transparent' : barBg,
            borderColor: barBorder,
            borderWidth: 1,
            ...(!isGlass && {
              shadowColor: isDark ? '#000' : '#1c1917',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: isDark ? 0.4 : 0.08,
              shadowRadius: 24,
              elevation: 12,
            }),
            ...(isGlass && {
              shadowColor: isDark ? '#000' : '#0f172a',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: isDark ? 0.5 : 0.1,
              shadowRadius: 32,
              elevation: 16,
            }),
          },
        ]}
      >
        {/* Background */}
        {isGlass ? (
          <View style={[StyleSheet.absoluteFill, { borderRadius: 28, overflow: 'hidden' }]}>
            <BlurView
              intensity={isDark ? 50 : 60}
              tint={isDark ? 'dark' : 'light'}
              style={[StyleSheet.absoluteFill, { backgroundColor: barBg }]}
            />
            {/* Top edge glow */}
            <LinearGradient
              colors={
                isDark
                  ? ['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.03)', 'transparent']
                  : ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.4)', 'transparent']
              }
              style={styles.topGlow}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />
          </View>
        ) : (
          <View style={[StyleSheet.absoluteFill, { borderRadius: 28, overflow: 'hidden' }]}>
            <LinearGradient
              colors={
                isDark ? [colors.backgroundSecondary, colors.background] : ['#ffffff', '#fafaf9']
              }
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />
            {/* Subtle top highlight */}
            <View
              style={[
                styles.topLine,
                {
                  backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.8)',
                },
              ]}
            />
          </View>
        )}

        {/* Sliding indicator */}
        <Animated.View
          style={[
            styles.indicator,
            {
              height: INDICATOR_HEIGHT,
              backgroundColor: indicatorBg,
              borderRadius: INDICATOR_HEIGHT / 2,
              top: (TAB_BAR_HEIGHT - INDICATOR_HEIGHT) / 2,
            },
            indicatorStyle,
          ]}
        >
          {isGlass && (
            <LinearGradient
              colors={
                isDark
                  ? [`${colors.primary}15`, `${colors.primary}05`]
                  : [`${colors.primary}12`, `${colors.primary}04`]
              }
              style={[StyleSheet.absoluteFill, { borderRadius: INDICATOR_HEIGHT / 2 }]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
            />
          )}
        </Animated.View>

        {/* Tab items */}
        <View style={styles.tabsRow}>
          {state.routes.map((route, index) => (
            <TabItem
              key={route.key}
              route={route}
              descriptor={descriptors[route.key]}
              index={index}
              isFocused={state.index === index}
              totalTabs={totalTabs}
              onPress={() => handleTabPress(route, index)}
              onLongPress={() => handleTabLongPress(route)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: TAB_BAR_HORIZONTAL_MARGIN,
  },
  tabBar: {
    width: TAB_BAR_WIDTH,
    height: TAB_BAR_HEIGHT,
    borderRadius: 28,
    overflow: 'hidden',
    position: 'relative',
  },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  topLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
  },
  indicator: {
    position: 'absolute',
    left: 0,
    overflow: 'hidden',
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
