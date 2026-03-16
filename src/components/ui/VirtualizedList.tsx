import { useCallback, useMemo } from 'react';
import { View, Text, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import { FlashList, FlashListProps } from '@shopify/flash-list';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { EmptyState } from './EmptyState';
import { SkeletonCard } from './Skeleton';

/**
 * VirtualizedList Props
 */
export interface VirtualizedListProps<T> extends Omit<
  FlashListProps<T>,
  'renderItem' | 'estimatedItemSize' | 'ItemSeparatorComponent'
> {
  /**
   * Item renderer function
   */
  renderItem: (item: T, index: number) => React.ReactElement;

  /**
   * Key extractor function
   */
  keyExtractor?: (item: T, index: number) => string;

  /**
   * Loading state
   */
  isLoading?: boolean;

  /**
   * Refreshing state
   */
  isRefreshing?: boolean;

  /**
   * Called when pull-to-refresh is triggered
   */
  onRefresh?: () => void;

  /**
   * Called when end of list is reached (for pagination)
   */
  onEndReached?: () => void;

  /**
   * Loading more state (for pagination)
   */
  isLoadingMore?: boolean;

  /**
   * Empty state configuration
   */
  emptyState?: {
    icon?: string;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
  };

  /**
   * Number of skeleton items to show while loading
   */
  skeletonCount?: number;

  /**
   * Custom skeleton renderer
   */
  renderSkeleton?: () => React.ReactElement;

  /**
   * Header component
   */
  ListHeaderComponent?: React.ReactElement | null;

  /**
   * Footer component (shown above loading more indicator)
   */
  ListFooterComponent?: React.ReactElement | null;

  /**
   * Item separator component
   */
  ItemSeparatorComponent?: React.ReactElement | null;

  /**
   * Estimated item height for better performance
   */
  estimatedItemSize?: number;

  /**
   * Content container style
   */
  contentContainerStyle?: FlashListProps<T>['contentContainerStyle'];
}

/**
 * VirtualizedList Component
 *
 * A wrapper around @shopify/flash-list with built-in:
 * - Pull-to-refresh
 * - Loading states with skeletons
 * - Empty state
 * - Load more indicator
 * - Theme-aware styling
 *
 * @example
 * ```tsx
 * <VirtualizedList
 *   data={items}
 *   renderItem={(item) => <ItemCard item={item} />}
 *   keyExtractor={(item) => item.id}
 *   isLoading={isLoading}
 *   isRefreshing={isRefreshing}
 *   onRefresh={handleRefresh}
 *   onEndReached={handleLoadMore}
 *   isLoadingMore={isLoadingMore}
 *   emptyState={{
 *     icon: 'inbox',
 *     title: 'No items yet',
 *     description: 'Items will appear here',
 *   }}
 * />
 * ```
 */
export function VirtualizedList<T>({
  data,
  renderItem,
  keyExtractor,
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  onEndReached,
  isLoadingMore = false,
  emptyState,
  skeletonCount = 5,
  renderSkeleton,
  ListHeaderComponent,
  ListFooterComponent,
  ItemSeparatorComponent,
  estimatedItemSize = 100,
  contentContainerStyle,
  ...flashListProps
}: VirtualizedListProps<T>) {
  const { config } = useDesignTheme();
  const { colors } = config;

  // Render item wrapper for FlashList
  const flashListRenderItem = useCallback(
    ({ item, index }: { item: T; index: number }) => {
      return renderItem(item, index);
    },
    [renderItem],
  );

  // Default key extractor
  const defaultKeyExtractor = useCallback(
    (item: T, index: number) => {
      if (keyExtractor) {
        return keyExtractor(item, index);
      }
      // Try common id fields
      const anyItem = item as any;
      if (anyItem.id !== undefined) return String(anyItem.id);
      if (anyItem._id !== undefined) return String(anyItem._id);
      if (anyItem.key !== undefined) return String(anyItem.key);
      return String(index);
    },
    [keyExtractor],
  );

  // Refresh control
  const refreshControl = useMemo(() => {
    if (!onRefresh) return undefined;
    return (
      <RefreshControl
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        tintColor={colors.primary}
        colors={[colors.primary]}
      />
    );
  }, [onRefresh, isRefreshing, colors.primary]);

  // Loading more indicator
  const renderLoadingMore = useCallback(() => {
    if (!isLoadingMore) return ListFooterComponent ?? null;

    return (
      <View style={styles.loadingMore}>
        {ListFooterComponent}
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={[styles.loadingMoreText, { color: colors.textMuted }]}>Loading more...</Text>
      </View>
    );
  }, [isLoadingMore, ListFooterComponent, colors]);

  // Skeleton loading state
  if (isLoading && (!data || data.length === 0)) {
    const skeletonItems = Array.from({ length: skeletonCount }, (_, i) => i);

    return (
      <View style={[styles.container, contentContainerStyle]}>
        {ListHeaderComponent}
        {skeletonItems.map((_, index) => (
          <View key={index} style={styles.skeletonItem}>
            {renderSkeleton ? renderSkeleton() : <SkeletonCard />}
          </View>
        ))}
      </View>
    );
  }

  // Empty state
  if (!isLoading && (!data || data.length === 0)) {
    return (
      <View style={[styles.container, styles.emptyContainer, contentContainerStyle]}>
        {ListHeaderComponent}
        <EmptyState
          icon={emptyState?.icon as any}
          title={emptyState?.title ?? 'No items'}
          description={emptyState?.description}
          actionLabel={emptyState?.actionLabel}
          onAction={emptyState?.onAction}
        />
      </View>
    );
  }

  return (
    <FlashList
      data={data}
      renderItem={flashListRenderItem}
      keyExtractor={defaultKeyExtractor}
      refreshControl={refreshControl}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={ListHeaderComponent}
      ListFooterComponent={renderLoadingMore()}
      ItemSeparatorComponent={ItemSeparatorComponent ? () => ItemSeparatorComponent : undefined}
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      {...flashListProps}
    />
  );
}

/**
 * Simple list item separator
 */
export function ListSeparator() {
  const { config } = useDesignTheme();
  return <View style={[styles.separator, { backgroundColor: config.colors.border }]} />;
}

/**
 * Spacer separator (just adds vertical space)
 */
export function SpacerSeparator({ height = 12 }: { height?: number }) {
  return <View style={{ height }} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  skeletonItem: {
    marginHorizontal: 20,
    marginBottom: 12,
  },
  loadingMore: {
    paddingVertical: 20,
    alignItems: 'center',
    gap: 8,
  },
  loadingMoreText: {
    fontSize: 13,
  },
  separator: {
    height: 1,
    marginHorizontal: 20,
  },
});

export default VirtualizedList;
