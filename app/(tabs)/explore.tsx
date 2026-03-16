import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { SearchInput, Chip, Card, Badge, EmptyState, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { gradients, minimalGradients, lightGradients } from '@/src/constants/themes';

// Mock data for demonstration
const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'templates', label: 'Templates' },
  { id: 'components', label: 'Components' },
  { id: 'hooks', label: 'Hooks' },
  { id: 'utils', label: 'Utils' },
];

const FEATURED_ITEMS = [
  {
    id: '1',
    title: 'Authentication Flow',
    description: 'Complete login, register, and forgot password screens with form validation.',
    category: 'templates',
    badge: 'Popular',
    badgeVariant: 'success' as const,
    icon: 'security',
    gradient: ['#3B82F6', '#1D4ED8'],
  },
  {
    id: '2',
    title: 'UI Component Library',
    description: 'Button, Input, Card, Badge, Avatar, and more with dark mode support.',
    category: 'components',
    badge: 'Core',
    badgeVariant: 'default' as const,
    icon: 'view-quilt',
    gradient: ['#8B5CF6', '#6D28D9'],
  },
  {
    id: '3',
    title: 'useAuth Hook',
    description: 'Zustand-powered authentication state with persistent storage.',
    category: 'hooks',
    badge: 'Essential',
    badgeVariant: 'warning' as const,
    icon: 'code',
    gradient: ['#10B981', '#059669'],
  },
  {
    id: '4',
    title: 'API Service',
    description: 'Axios instance with interceptors, token injection, and error handling.',
    category: 'utils',
    badge: 'New',
    badgeVariant: 'error' as const,
    icon: 'cloud',
    gradient: ['#F59E0B', '#D97706'],
  },
  {
    id: '5',
    title: 'Tab Navigation',
    description: 'Expo Router file-based tabs with theme-aware styling.',
    category: 'templates',
    icon: 'tab',
    gradient: ['#EC4899', '#DB2777'],
  },
  {
    id: '6',
    title: 'i18n Setup',
    description: 'Multi-language support with English and Spanish translations.',
    category: 'utils',
    icon: 'translate',
    gradient: ['#06B6D4', '#0891B2'],
  },
];

export default function ExploreScreen() {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const { t } = useTranslation('tabs');
  const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = useWindowDimensions();
  const styles = createStyles(SCREEN_WIDTH, SCREEN_HEIGHT);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const filteredItems = FEATURED_ITEMS.filter((item) => {
    const matchesSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      {/* Background based on style and color mode */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {/* Background gradient */}
        <LinearGradient
          colors={
            isGlass
              ? isDark
                ? [...gradients.background]
                : [...lightGradients.background]
              : isDark
                ? [...minimalGradients.backgroundDark]
                : [...minimalGradients.background]
          }
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: isGlass ? 1 : 0, y: 1 }}
        />

        {/* Ambient glows for glass dark theme */}
        {isGlass && isDark && (
          <>
            <LinearGradient
              colors={[...gradients.glowCyan]}
              style={[styles.glowOrb, styles.glowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...gradients.glowPurple]}
              style={[styles.glowOrb, styles.glowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...gradients.glowPink]}
              style={[styles.glowOrb, styles.glowCenterBottom]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}

        {/* Subtle glows for glass light theme */}
        {isGlass && !isDark && (
          <>
            <LinearGradient
              colors={[...lightGradients.glowCyan]}
              style={[styles.glowOrb, styles.minimalGlowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...lightGradients.glowPurple]}
              style={[styles.glowOrb, styles.minimalGlowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}

        {/* Subtle glows for minimal theme */}
        {!isGlass && (
          <>
            <LinearGradient
              colors={isDark ? [...minimalGradients.warmGlowDark] : [...minimalGradients.warmGlow]}
              style={[styles.glowOrb, styles.minimalGlowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={isDark ? [...minimalGradients.coolGlowDark] : [...minimalGradients.coolGlow]}
              style={[styles.glowOrb, styles.minimalGlowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}
      </View>

      {/* Header */}
      <ScreenHeader
        variant="title"
        title={t('explore')}
        subtitle={t('discoverTemplate')}
        rightAction={{
          icon: 'filter-list',
          onPress: () => {},
        }}
      >
        <SearchInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t('searchPlaceholder')}
        />
      </ScreenHeader>

      {/* Category Filters */}
      <View className="mb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          <View className="flex-row gap-2">
            {CATEGORIES.map((category) => (
              <Chip
                key={category.id}
                label={category.label}
                selected={selectedCategory === category.id}
                onPress={() => setSelectedCategory(category.id)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {filteredItems.length === 0 ? (
          <EmptyState
            icon="search-off"
            title={t('noResults')}
            description={t('noResultsDesc')}
            actionLabel={t('clearFilters')}
            onAction={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
          />
        ) : (
          <View className="gap-4">
            {filteredItems.map((item) => (
              <FeatureCard key={item.id} item={item} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (screenWidth: number, screenHeight: number) =>
  StyleSheet.create({
    glowOrb: {
      position: 'absolute',
      borderRadius: 999,
    },
    glowTopRight: {
      width: screenWidth * 0.8,
      height: screenWidth * 0.8,
      top: -screenWidth * 0.3,
      right: -screenWidth * 0.3,
    },
    glowBottomLeft: {
      width: screenWidth * 0.7,
      height: screenWidth * 0.7,
      bottom: screenHeight * 0.1,
      left: -screenWidth * 0.35,
    },
    glowCenterBottom: {
      width: screenWidth * 0.5,
      height: screenWidth * 0.5,
      bottom: -screenWidth * 0.1,
      left: screenWidth * 0.3,
    },
    // Minimal theme subtle accents
    minimalGlowTopRight: {
      width: screenWidth * 1.2,
      height: screenWidth * 1.2,
      top: -screenWidth * 0.6,
      right: -screenWidth * 0.4,
    },
    minimalGlowBottomLeft: {
      width: screenWidth * 1.0,
      height: screenWidth * 1.0,
      bottom: -screenWidth * 0.2,
      left: -screenWidth * 0.5,
    },
  });

function FeatureCard({ item }: { item: (typeof FEATURED_ITEMS)[0] }) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <Pressable className="active:opacity-90 active:scale-[0.99]">
      <Card className="overflow-hidden">
        {/* Colored accent bar */}
        <View
          className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
          style={{ backgroundColor: item.gradient[0] }}
        />

        <View className="flex-row">
          {/* Icon */}
          <View
            className="w-12 h-12 rounded-xl items-center justify-center mr-4"
            style={{ backgroundColor: `${item.gradient[0]}15`, borderCurve: 'continuous' }}
          >
            <Icon name={item.icon as any} size={24} color={item.gradient[0]} />
          </View>

          {/* Content */}
          <View className="flex-1">
            <View className="flex-row items-center mb-2">
              <Text style={{ color: colors.text }} className="text-lg font-semibold flex-1">
                {item.title}
              </Text>
              {item.badge && <Badge label={item.badge} variant={item.badgeVariant} size="sm" />}
            </View>
            <Text style={{ color: colors.textSecondary }} className="text-base leading-6">
              {item.description}
            </Text>
          </View>
        </View>

        {/* Action hint */}
        <View
          style={{ borderTopColor: colors.border }}
          className="flex-row items-center justify-end mt-4 pt-3 border-t"
        >
          <Text style={{ color: colors.primary }} className="text-sm font-medium mr-1">
            View details
          </Text>
          <Icon name="arrow-forward" size={16} color={colors.primary} />
        </View>
      </Card>
    </Pressable>
  );
}
