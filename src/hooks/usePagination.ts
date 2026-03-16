import { useState, useCallback, useRef } from 'react';

export interface PaginationState<T> {
  /** All loaded items */
  data: T[];
  /** Current page number */
  page: number;
  /** Whether more pages exist */
  hasMore: boolean;
  /** Loading state for initial load */
  isLoading: boolean;
  /** Loading state for loading more */
  isLoadingMore: boolean;
  /** Loading state for refresh */
  isRefreshing: boolean;
  /** Error state */
  error: Error | null;
}

export interface UsePaginationOptions<T> {
  /** Fetch function that returns data and pagination info */
  fetchFn: (page: number) => Promise<{
    data: T[];
    hasMore: boolean;
  }>;
  /** Initial page number */
  initialPage?: number;
  /** Page size for display purposes */
  pageSize?: number;
}

export interface UsePaginationReturn<T> extends PaginationState<T> {
  /** Load the first page */
  loadInitial: () => Promise<void>;
  /** Load the next page */
  loadMore: () => Promise<void>;
  /** Refresh (reload from first page) */
  refresh: () => Promise<void>;
  /** Reset state */
  reset: () => void;
  /** Manually set data */
  setData: (data: T[]) => void;
  /** Add items to the list */
  addItems: (items: T[], prepend?: boolean) => void;
  /** Remove item from the list */
  removeItem: (predicate: (item: T) => boolean) => void;
  /** Update item in the list */
  updateItem: (predicate: (item: T) => boolean, updater: (item: T) => T) => void;
}

/**
 * Hook for paginated data fetching with infinite scroll support
 */
export function usePagination<T>({
  fetchFn,
  initialPage = 1,
}: UsePaginationOptions<T>): UsePaginationReturn<T> {
  const [state, setState] = useState<PaginationState<T>>({
    data: [],
    page: initialPage,
    hasMore: true,
    isLoading: false,
    isLoadingMore: false,
    isRefreshing: false,
    error: null,
  });

  // Prevent duplicate requests
  const isLoadingRef = useRef(false);

  const loadInitial = useCallback(async () => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;

    setState((prev) => ({
      ...prev,
      isLoading: true,
      error: null,
    }));

    try {
      const result = await fetchFn(initialPage);
      setState({
        data: result.data,
        page: initialPage,
        hasMore: result.hasMore,
        isLoading: false,
        isLoadingMore: false,
        isRefreshing: false,
        error: null,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: error as Error,
      }));
    } finally {
      isLoadingRef.current = false;
    }
  }, [fetchFn, initialPage]);

  const loadMore = useCallback(async () => {
    if (isLoadingRef.current || !state.hasMore || state.isLoading || state.isLoadingMore) {
      return;
    }
    isLoadingRef.current = true;

    const nextPage = state.page + 1;
    setState((prev) => ({
      ...prev,
      isLoadingMore: true,
      error: null,
    }));

    try {
      const result = await fetchFn(nextPage);
      setState((prev) => ({
        ...prev,
        data: [...prev.data, ...result.data],
        page: nextPage,
        hasMore: result.hasMore,
        isLoadingMore: false,
      }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isLoadingMore: false,
        error: error as Error,
      }));
    } finally {
      isLoadingRef.current = false;
    }
  }, [fetchFn, state.hasMore, state.isLoading, state.isLoadingMore, state.page]);

  const refresh = useCallback(async () => {
    if (isLoadingRef.current) return;
    isLoadingRef.current = true;

    setState((prev) => ({
      ...prev,
      isRefreshing: true,
      error: null,
    }));

    try {
      const result = await fetchFn(initialPage);
      setState({
        data: result.data,
        page: initialPage,
        hasMore: result.hasMore,
        isLoading: false,
        isLoadingMore: false,
        isRefreshing: false,
        error: null,
      });
    } catch (error) {
      setState((prev) => ({
        ...prev,
        isRefreshing: false,
        error: error as Error,
      }));
    } finally {
      isLoadingRef.current = false;
    }
  }, [fetchFn, initialPage]);

  const reset = useCallback(() => {
    isLoadingRef.current = false;
    setState({
      data: [],
      page: initialPage,
      hasMore: true,
      isLoading: false,
      isLoadingMore: false,
      isRefreshing: false,
      error: null,
    });
  }, [initialPage]);

  const setData = useCallback((data: T[]) => {
    setState((prev) => ({ ...prev, data }));
  }, []);

  const addItems = useCallback((items: T[], prepend = false) => {
    setState((prev) => ({
      ...prev,
      data: prepend ? [...items, ...prev.data] : [...prev.data, ...items],
    }));
  }, []);

  const removeItem = useCallback((predicate: (item: T) => boolean) => {
    setState((prev) => ({
      ...prev,
      data: prev.data.filter((item) => !predicate(item)),
    }));
  }, []);

  const updateItem = useCallback((predicate: (item: T) => boolean, updater: (item: T) => T) => {
    setState((prev) => ({
      ...prev,
      data: prev.data.map((item) => (predicate(item) ? updater(item) : item)),
    }));
  }, []);

  return {
    ...state,
    loadInitial,
    loadMore,
    refresh,
    reset,
    setData,
    addItems,
    removeItem,
    updateItem,
  };
}

/**
 * Utility to create onEndReached handler for FlatList
 */
export function createOnEndReachedHandler(
  loadMore: () => Promise<void>,
  options?: { threshold?: number; minItems?: number; dataLength?: number },
) {
  const { minItems = 5, dataLength = 0 } = options || {};

  return ({ distanceFromEnd }: { distanceFromEnd: number }) => {
    // Don't trigger if we don't have enough items yet
    if (dataLength < minItems) return;

    // Trigger load more
    if (distanceFromEnd >= 0) {
      loadMore();
    }
  };
}

export default usePagination;
