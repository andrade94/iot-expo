import { useEffect, useRef, useCallback } from 'react';

/**
 * Hook that sets up a timeout that is properly cleaned up on unmount.
 * Pass `null` as the delay to disable the timeout.
 *
 * @example
 * ```tsx
 * // Auto-hide a notification after 3 seconds
 * useTimeout(() => setVisible(false), visible ? 3000 : null);
 * ```
 */
export function useTimeout(callback: () => void, delay: number | null): void {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const id = setTimeout(() => savedCallback.current(), delay);
    return () => clearTimeout(id);
  }, [delay]);
}

/**
 * Hook that returns a function to set a timeout imperatively.
 * The timeout is automatically cleaned up on unmount.
 *
 * @example
 * ```tsx
 * const { set, clear, isActive } = useTimeoutFn();
 * set(() => console.log('fired'), 2000);
 * ```
 */
export function useTimeoutFn() {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const set = useCallback(
    (fn: () => void, delay: number) => {
      clear();
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        fn();
      }, delay);
    },
    [clear],
  );

  useEffect(() => clear, [clear]);

  return { set, clear };
}

export default useTimeout;
