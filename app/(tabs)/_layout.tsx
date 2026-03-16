import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from '@/src/components/ui';
import { AnimatedTabBar } from '@/src/components/layout/AnimatedTabBar';

export default function TabLayout() {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const { t } = useTranslation('tabs');
  const { t: tc } = useTranslation('common');

  return (
    <Tabs
      tabBar={(props) => <AnimatedTabBar {...props} />}
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerStyle: {
          backgroundColor: isGlass
            ? isDark
              ? 'rgba(15, 23, 42, 0.95)'
              : 'rgba(248, 250, 252, 0.95)'
            : colors.background,
          ...(!isGlass && {
            shadowColor: isDark ? '#000000' : '#1c1917',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.2 : 0.04,
            shadowRadius: 8,
            elevation: 4,
          }),
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: '600',
          letterSpacing: isGlass ? 0.3 : 0,
        },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('home'),
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="home" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: t('explore'),
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="explore" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile'),
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="account-circle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: tc('settings'),
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="settings" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="showcase"
        options={{
          title: 'Styles',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="palette" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
