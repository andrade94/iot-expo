import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export interface UseAppStateOptions {
  onForeground?: () => void;
  onBackground?: () => void;
  onChange?: (state: AppStateStatus) => void;
}

export interface UseAppStateReturn {
  /** Current app state */
  appState: AppStateStatus;
  /** Whether app is in foreground (active) */
  isActive: boolean;
  /** Whether app is in background */
  isBackground: boolean;
  /** Whether app is inactive (iOS transitioning state) */
  isInactive: boolean;
}

/**
 * Track app foreground/background state
 * Useful for pausing/resuming operations, refreshing data, etc.
 */
export function useAppState(options: UseAppStateOptions = {}): UseAppStateReturn {
  const { onForeground, onBackground, onChange } = options;
  const [appState, setAppState] = useState<AppStateStatus>(AppState.currentState);
  const previousState = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      // Detect transition to foreground
      if (
        (previousState.current === 'background' || previousState.current === 'inactive') &&
        nextAppState === 'active'
      ) {
        onForeground?.();
      }

      // Detect transition to background
      if (previousState.current === 'active' && nextAppState === 'background') {
        onBackground?.();
      }

      onChange?.(nextAppState);
      previousState.current = nextAppState;
      setAppState(nextAppState);
    });

    return () => {
      subscription.remove();
    };
  }, [onForeground, onBackground, onChange]);

  return {
    appState,
    isActive: appState === 'active',
    isBackground: appState === 'background',
    isInactive: appState === 'inactive',
  };
}

/**
 * Run a callback when app comes to foreground
 */
export function useOnForeground(callback: () => void) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        savedCallback.current();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);
}

/**
 * Run a callback when app goes to background
 */
export function useOnBackground(callback: () => void) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    let wasActive = AppState.currentState === 'active';

    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (wasActive && nextAppState === 'background') {
        savedCallback.current();
      }
      wasActive = nextAppState === 'active';
    });

    return () => {
      subscription.remove();
    };
  }, []);
}

/**
 * Track time spent in background
 * Useful for session timeout, data refresh decisions, etc.
 */
export function useBackgroundTime() {
  const [backgroundTime, setBackgroundTime] = useState(0);
  const backgroundStartTime = useRef<number | null>(null);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        backgroundStartTime.current = Date.now();
      } else if (nextAppState === 'active' && backgroundStartTime.current) {
        const elapsed = Date.now() - backgroundStartTime.current;
        setBackgroundTime(elapsed);
        backgroundStartTime.current = null;
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const reset = useCallback(() => {
    setBackgroundTime(0);
  }, []);

  return {
    /** Time spent in background (ms) since last foreground */
    backgroundTime,
    /** Time in seconds */
    backgroundTimeSeconds: Math.floor(backgroundTime / 1000),
    /** Reset the background time counter */
    reset,
  };
}

export default useAppState;
