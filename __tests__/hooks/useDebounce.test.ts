/**
 * useDebounce Hook Tests
 */
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '@/src/hooks/useDebounce';

// Mock timers
jest.useFakeTimers();

describe('useDebounce Hook', () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('debounces value changes', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: 'initial', delay: 500 },
    });

    expect(result.current).toBe('initial');

    // Update value
    rerender({ value: 'updated', delay: 500 });

    // Value should still be initial (not yet debounced)
    expect(result.current).toBe('initial');

    // Fast forward time
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Value should now be updated
    expect(result.current).toBe('updated');
  });

  it('resets timer on rapid changes', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: 'a', delay: 500 },
    });

    // Rapid updates
    rerender({ value: 'b', delay: 500 });
    act(() => {
      jest.advanceTimersByTime(200);
    });

    rerender({ value: 'c', delay: 500 });
    act(() => {
      jest.advanceTimersByTime(200);
    });

    rerender({ value: 'd', delay: 500 });

    // Value should still be 'a' (timer keeps resetting)
    expect(result.current).toBe('a');

    // Fast forward past debounce delay
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Value should be the latest
    expect(result.current).toBe('d');
  });

  it('handles different delay values', () => {
    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: 'test', delay: 1000 },
    });

    rerender({ value: 'changed', delay: 1000 });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Should not update yet (1000ms delay)
    expect(result.current).toBe('test');

    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Now it should update
    expect(result.current).toBe('changed');
  });

  it('works with objects', () => {
    const obj1 = { name: 'John' };
    const obj2 = { name: 'Jane' };

    const { result, rerender } = renderHook(({ value, delay }) => useDebounce(value, delay), {
      initialProps: { value: obj1, delay: 500 },
    });

    expect(result.current).toBe(obj1);

    rerender({ value: obj2, delay: 500 });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    expect(result.current).toBe(obj2);
  });
});
