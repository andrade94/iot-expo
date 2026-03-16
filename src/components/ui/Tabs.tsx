import { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, LayoutChangeEvent } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Icon, type IconName } from './Icon';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface Tab {
  key: string;
  label: string;
  icon?: IconName;
  badge?: number | string;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  scrollable?: boolean;
  accessibilityLabel?: string;
}

export function Tabs({
  tabs,
  activeKey,
  onChange,
  variant = 'default',
  size = 'md',
  fullWidth = false,
  scrollable = false,
  accessibilityLabel,
}: TabsProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [tabLayouts, setTabLayouts] = useState<{ [key: string]: { x: number; width: number } }>({});
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const sizes = {
    sm: { padding: 8, fontSize: 13, iconSize: 16 },
    md: { padding: 12, fontSize: 14, iconSize: 18 },
    lg: { padding: 16, fontSize: 16, iconSize: 20 },
  };

  const currentSize = sizes[size];

  // Animate indicator when active tab changes
  useEffect(() => {
    const layout = tabLayouts[activeKey];
    if (layout) {
      indicatorX.value = withSpring(layout.x, {
        damping: 20,
        stiffness: 200,
      });
      indicatorWidth.value = withSpring(layout.width, {
        damping: 20,
        stiffness: 200,
      });
    }
  }, [activeKey, tabLayouts, indicatorX, indicatorWidth]);

  const handleTabLayout = useCallback((key: string, event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setTabLayouts((prev) => ({
      ...prev,
      [key]: { x, width },
    }));
  }, []);

  const handleTabPress = useCallback(
    (tab: Tab) => {
      if (tab.disabled || tab.key === activeKey) return;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(tab.key);
    },
    [activeKey, onChange],
  );

  const containerBg =
    variant === 'pills'
      ? isGlass
        ? isDark
          ? 'rgba(255,255,255,0.05)'
          : 'rgba(15,23,42,0.05)'
        : isDark
          ? colors.surface
          : '#f5f5f5'
      : 'transparent';

  const getTabStyle = (tab: Tab) => {
    const isActive = tab.key === activeKey;
    const baseStyle: any = {
      paddingVertical: currentSize.padding,
      paddingHorizontal: currentSize.padding * 1.5,
    };

    if (variant === 'pills' && isActive) {
      baseStyle.backgroundColor = isGlass
        ? isDark
          ? 'rgba(255,255,255,0.1)'
          : 'rgba(255,255,255,0.8)'
        : '#fff';
      baseStyle.borderRadius = spacing.buttonRadius;
      baseStyle.shadowColor = '#000';
      baseStyle.shadowOpacity = 0.1;
      baseStyle.shadowRadius = 4;
      baseStyle.shadowOffset = { width: 0, height: 2 };
      baseStyle.elevation = 2;
    }

    return baseStyle;
  };

  const getTextColor = (tab: Tab) => {
    if (tab.disabled) return colors.textMuted;
    if (tab.key === activeKey) return variant === 'pills' ? colors.text : colors.primary;
    return colors.textSecondary;
  };

  const renderTab = (tab: Tab) => {
    const isActive = tab.key === activeKey;
    return (
      <Pressable
        key={tab.key}
        onPress={() => handleTabPress(tab)}
        onLayout={(e) => handleTabLayout(tab.key, e)}
        style={[styles.tab, getTabStyle(tab), fullWidth && styles.fullWidthTab]}
        disabled={tab.disabled}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={tab.label}
      >
        {tab.icon && (
          <Icon
            name={tab.icon}
            size={currentSize.iconSize}
            color={getTextColor(tab)}
            style={styles.tabIcon}
          />
        )}
        <Text
          style={[
            styles.tabText,
            {
              fontSize: currentSize.fontSize,
              color: getTextColor(tab),
              fontWeight: isActive ? '600' : '500',
            },
          ]}
        >
          {tab.label}
        </Text>
        {tab.badge !== undefined && (
          <View style={[styles.badge, { backgroundColor: colors.error }]}>
            <Text style={styles.badgeText}>
              {typeof tab.badge === 'number' && tab.badge > 99 ? '99+' : tab.badge}
            </Text>
          </View>
        )}
      </Pressable>
    );
  };

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
    width: indicatorWidth.value,
  }));

  const renderIndicator = () => {
    if (variant === 'pills') return null;

    const indicatorStyle =
      variant === 'underline'
        ? {
            position: 'absolute' as const,
            bottom: 0,
            height: 3,
            backgroundColor: colors.primary,
            borderRadius: 1.5,
          }
        : {
            position: 'absolute' as const,
            bottom: 0,
            height: 2,
            backgroundColor: colors.primary,
          };

    return <Animated.View style={[indicatorStyle, indicatorAnimatedStyle]} />;
  };

  const content = (
    <View
      style={[
        styles.tabsContainer,
        {
          backgroundColor: containerBg,
          borderRadius: variant === 'pills' ? spacing.buttonRadius : 0,
          padding: variant === 'pills' ? 4 : 0,
        },
        fullWidth && styles.fullWidthContainer,
      ]}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
    >
      {tabs.map(renderTab)}
      {renderIndicator()}
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {content}
      </ScrollView>
    );
  }

  return content;
}

// Tab panel wrapper
export interface TabPanelProps {
  children: React.ReactNode;
  activeKey: string;
  tabKey: string;
  keepMounted?: boolean;
}

export function TabPanel({ children, activeKey, tabKey, keepMounted = false }: TabPanelProps) {
  const isActive = activeKey === tabKey;

  if (!isActive && !keepMounted) {
    return null;
  }

  return <View style={[styles.panel, !isActive && styles.hiddenPanel]}>{children}</View>;
}

// Complete tab container with panels
export interface TabViewProps {
  tabs: Tab[];
  children: React.ReactNode[];
  defaultActiveKey?: string;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
}

export function TabView({
  tabs,
  children,
  defaultActiveKey,
  variant = 'default',
  size = 'md',
}: TabViewProps) {
  const [activeKey, setActiveKey] = useState(defaultActiveKey || tabs[0]?.key);

  return (
    <View style={styles.tabView}>
      <Tabs
        tabs={tabs}
        activeKey={activeKey}
        onChange={setActiveKey}
        variant={variant}
        size={size}
        fullWidth
      />
      <View style={styles.panelsContainer}>
        {children.map((child, index) => (
          <TabPanel key={tabs[index]?.key} activeKey={activeKey} tabKey={tabs[index]?.key}>
            {child}
          </TabPanel>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 16,
  },
  tabsContainer: {
    flexDirection: 'row',
    position: 'relative',
  },
  fullWidthContainer: {
    width: '100%',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidthTab: {
    flex: 1,
  },
  tabIcon: {
    marginRight: 6,
  },
  tabText: {},
  badge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  tabView: {
    flex: 1,
  },
  panelsContainer: {
    flex: 1,
    marginTop: 16,
  },
  panel: {},
  hiddenPanel: {
    display: 'none',
  },
});
