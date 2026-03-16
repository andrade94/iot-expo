import { useEffect, useRef } from 'react';

/**
 * Hook that sets up an interval that is properly cleaned up on unmount.
 * Pass `null` as the delay to pause the interval.
 *
 * @example
 * ```tsx
 * const [count, setCount] = useState(0);
 * useInterval(() => setCount(c => c + 1), 1000);
 *
 * // Pause by passing null
 * useInterval(() => setCount(c => c + 1), isPaused ? null : 1000);
 * ```
 */
export function useInterval(callback: () => void, delay: number | null): void {
  const savedCallback = useRef(callback);

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Set up the interval
  useEffect(() => {
    if (delay === null) return;

    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

export default useInterval;
