/**
 * usePagination Hook Tests
 */
import { renderHook, act } from '@testing-library/react';
import { usePagination, createOnEndReachedHandler } from '@/src/hooks/usePagination';

describe('usePagination Hook', () => {
  const createMockFetchFn = (pages: { data: string[]; hasMore: boolean }[]) => {
    return jest.fn(async (page: number) => {
      await new Promise((resolve) => setTimeout(resolve, 10)); // Small delay
      return pages[page - 1] || { data: [], hasMore: false };
    });
  };

  it('initializes with default state', () => {
    const fetchFn = createMockFetchFn([]);
    const { result } = renderHook(() => usePagination({ fetchFn }));

    expect(result.current.data).toEqual([]);
    expect(result.current.page).toBe(1);
    expect(result.current.hasMore).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isLoadingMore).toBe(false);
    expect(result.current.isRefreshing).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('loads initial data', async () => {
    const fetchFn = createMockFetchFn([{ data: ['item1', 'item2'], hasMore: true }]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    expect(result.current.data).toEqual(['item1', 'item2']);
    expect(result.current.page).toBe(1);
    expect(result.current.hasMore).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('loads more data', async () => {
    const fetchFn = createMockFetchFn([
      { data: ['item1', 'item2'], hasMore: true },
      { data: ['item3', 'item4'], hasMore: false },
    ]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    await act(async () => {
      await result.current.loadMore();
    });

    expect(result.current.data).toEqual(['item1', 'item2', 'item3', 'item4']);
    expect(result.current.page).toBe(2);
    expect(result.current.hasMore).toBe(false);
  });

  it('does not load more when hasMore is false', async () => {
    const fetchFn = createMockFetchFn([{ data: ['item1'], hasMore: false }]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    const callCount = fetchFn.mock.calls.length;

    await act(async () => {
      await result.current.loadMore();
    });

    // Should not have called fetchFn again
    expect(fetchFn).toHaveBeenCalledTimes(callCount);
  });

  it('refreshes data', async () => {
    const fetchFn = createMockFetchFn([
      { data: ['item1', 'item2'], hasMore: true },
      { data: ['item3', 'item4'], hasMore: false },
    ]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    await act(async () => {
      await result.current.loadMore();
    });

    expect(result.current.data).toEqual(['item1', 'item2', 'item3', 'item4']);

    // Update mock to return new data
    fetchFn.mockImplementation(async () => ({
      data: ['new1', 'new2'],
      hasMore: true,
    }));

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.data).toEqual(['new1', 'new2']);
    expect(result.current.page).toBe(1);
  });

  it('resets state', async () => {
    const fetchFn = createMockFetchFn([{ data: ['item1', 'item2'], hasMore: true }]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    expect(result.current.data.length).toBeGreaterThan(0);

    act(() => {
      result.current.reset();
    });

    expect(result.current.data).toEqual([]);
    expect(result.current.page).toBe(1);
    expect(result.current.hasMore).toBe(true);
  });

  it('handles errors', async () => {
    const error = new Error('Network error');
    const fetchFn = jest.fn().mockRejectedValue(error);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    expect(result.current.error).toEqual(error);
    expect(result.current.isLoading).toBe(false);
  });

  it('sets data manually', async () => {
    const fetchFn = createMockFetchFn([]);
    const { result } = renderHook(() => usePagination({ fetchFn }));

    act(() => {
      result.current.setData(['manual1', 'manual2']);
    });

    expect(result.current.data).toEqual(['manual1', 'manual2']);
  });

  it('adds items', async () => {
    const fetchFn = createMockFetchFn([{ data: ['item1'], hasMore: true }]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    act(() => {
      result.current.addItems(['item2', 'item3']);
    });

    expect(result.current.data).toEqual(['item1', 'item2', 'item3']);

    // Prepend items
    act(() => {
      result.current.addItems(['item0'], true);
    });

    expect(result.current.data).toEqual(['item0', 'item1', 'item2', 'item3']);
  });

  it('removes items', async () => {
    const fetchFn = createMockFetchFn([{ data: ['item1', 'item2', 'item3'], hasMore: false }]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    act(() => {
      result.current.removeItem((item) => item === 'item2');
    });

    expect(result.current.data).toEqual(['item1', 'item3']);
  });

  it('updates items', async () => {
    const fetchFn = createMockFetchFn([{ data: ['item1', 'item2', 'item3'], hasMore: false }]);

    const { result } = renderHook(() => usePagination({ fetchFn }));

    await act(async () => {
      await result.current.loadInitial();
    });

    act(() => {
      result.current.updateItem(
        (item) => item === 'item2',
        () => 'updated-item2',
      );
    });

    expect(result.current.data).toEqual(['item1', 'updated-item2', 'item3']);
  });
});

describe('createOnEndReachedHandler', () => {
  it('calls loadMore when conditions are met', () => {
    const loadMore = jest.fn().mockResolvedValue(undefined);
    const handler = createOnEndReachedHandler(loadMore, { dataLength: 10 });

    handler({ distanceFromEnd: 0 });

    expect(loadMore).toHaveBeenCalled();
  });

  it('does not call loadMore when dataLength is below minItems', () => {
    const loadMore = jest.fn().mockResolvedValue(undefined);
    const handler = createOnEndReachedHandler(loadMore, { dataLength: 3, minItems: 5 });

    handler({ distanceFromEnd: 0 });

    expect(loadMore).not.toHaveBeenCalled();
  });
});
