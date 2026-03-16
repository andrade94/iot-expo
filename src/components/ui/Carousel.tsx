import { useState, useRef, useCallback } from 'react';
import {
  View,
  FlatList,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  type ViewToken,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export interface CarouselProps<T> {
  data: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  /** Width of each item. Defaults to screen width. */
  itemWidth?: number;
  /** Gap between items */
  gap?: number;
  /** Show pagination dots */
  showPagination?: boolean;
  /** Auto-play interval in ms (0 to disable) */
  autoPlay?: number;
  /** Called when active index changes */
  onIndexChange?: (index: number) => void;
}

/**
 * Horizontal carousel/swiper component with pagination dots and optional auto-play.
 *
 * @example
 * ```tsx
 * <Carousel
 *   data={images}
 *   renderItem={(item) => <Image source={{ uri: item.url }} style={{ width: '100%', height: 200 }} />}
 *   showPagination
 *   autoPlay={3000}
 * />
 * ```
 */
export function Carousel<T>({
  data,
  renderItem,
  itemWidth,
  gap = 0,
  showPagination = true,
  autoPlay = 0,
  onIndexChange,
}: CarouselProps<T>) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const { width: screenWidth } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const effectiveWidth = itemWidth ?? screenWidth;

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setActiveIndex(viewableItems[0].index);
      onIndexChange?.(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  // Auto-play
  const startAutoPlay = useCallback(() => {
    if (autoPlay <= 0 || data.length <= 1) return;

    autoPlayRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % data.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, autoPlay);
  }, [autoPlay, data.length]);

  const stopAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current);
      autoPlayRef.current = null;
    }
  }, []);

  const handleScrollBeginDrag = useCallback(() => {
    stopAutoPlay();
  }, [stopAutoPlay]);

  const handleScrollEndDrag = useCallback(() => {
    if (autoPlay > 0) startAutoPlay();
  }, [autoPlay, startAutoPlay]);

  // Start auto-play on mount
  useState(() => {
    if (autoPlay > 0) startAutoPlay();
    return () => stopAutoPlay();
  });

  const goToIndex = useCallback((index: number) => {
    flatListRef.current?.scrollToIndex({ index, animated: true });
    setActiveIndex(index);
  }, []);

  return (
    <View>
      <FlatList
        ref={flatListRef}
        data={data}
        horizontal
        pagingEnabled={!gap}
        snapToInterval={gap ? effectiveWidth + gap : undefined}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        contentContainerStyle={gap ? { gap } : undefined}
        renderItem={({ item, index }) => (
          <View style={{ width: effectiveWidth }}>{renderItem(item, index)}</View>
        )}
        keyExtractor={(_, index) => index.toString()}
      />

      {showPagination && data.length > 1 && (
        <View style={styles.pagination}>
          {data.map((_, index) => (
            <Pressable key={index} onPress={() => goToIndex(index)}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: index === activeIndex ? colors.primary : colors.border,
                    width: index === activeIndex ? 20 : 8,
                  },
                ]}
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
