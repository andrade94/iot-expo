import { useState, useCallback } from 'react';
import { RefreshControlProps } from 'react-native';
import * as Haptics from 'expo-haptics';
import useDesignTheme from './useDesignTheme';

export interface UseRefreshControlOptions {
  onRefresh: () => Promise<void>;
  hapticFeedback?: boolean;
}

export interface UseRefreshControlReturn {
  refreshing: boolean;
  refreshControlProps: RefreshControlProps;
  triggerRefresh: () => Promise<void>;
}

/**
 * Manage pull-to-refresh state with automatic loading handling
 * Returns props ready to spread on RefreshControl component
 */
export function useRefreshControl({
  onRefresh,
  hapticFeedback = true,
}: UseRefreshControlOptions): UseRefreshControlReturn {
  const { config } = useDesignTheme();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;

    setRefreshing(true);

    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, refreshing, hapticFeedback]);

  const refreshControlProps: RefreshControlProps = {
    refreshing,
    onRefresh: handleRefresh,
    tintColor: config.colors.primary,
    colors: [config.colors.primary], // Android
    progressBackgroundColor: config.isDark ? '#1f2937' : '#ffffff', // Android
  };

  return {
    refreshing,
    refreshControlProps,
    triggerRefresh: handleRefresh,
  };
}

/**
 * Simple refresh state management without theming
 */
export function useSimpleRefresh(onRefresh: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, refreshing]);

  return {
    refreshing,
    onRefresh: handleRefresh,
  };
}

export default useRefreshControl;
