import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseCountdownOptions {
  /** Initial time in seconds */
  initialTime: number;
  /** Callback when countdown reaches 0 */
  onComplete?: () => void;
  /** Auto-start on mount */
  autoStart?: boolean;
  /** Interval in milliseconds (default: 1000) */
  interval?: number;
}

export interface UseCountdownReturn {
  /** Current time remaining in seconds */
  time: number;
  /** Whether countdown is running */
  isRunning: boolean;
  /** Whether countdown has completed */
  isComplete: boolean;
  /** Start the countdown */
  start: () => void;
  /** Pause the countdown */
  pause: () => void;
  /** Reset to initial time */
  reset: () => void;
  /** Restart (reset + start) */
  restart: () => void;
  /** Set a new time */
  setTime: (seconds: number) => void;
  /** Formatted time string (MM:SS) */
  formatted: string;
  /** Formatted time object */
  parts: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
}

/**
 * Hook for countdown timer functionality
 */
export function useCountdown({
  initialTime,
  onComplete,
  autoStart = false,
  interval = 1000,
}: UseCountdownOptions): UseCountdownReturn {
  const [time, setTime] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);

  // Keep callback ref updated
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Main countdown effect
  useEffect(() => {
    if (!isRunning || time <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setTime((prevTime) => {
        const newTime = prevTime - 1;
        if (newTime <= 0) {
          setIsRunning(false);
          setIsComplete(true);
          onCompleteRef.current?.();
          return 0;
        }
        return newTime;
      });
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, interval]);

  const start = useCallback(() => {
    if (time > 0) {
      setIsRunning(true);
      setIsComplete(false);
    }
  }, [time]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsComplete(false);
    setTime(initialTime);
  }, [initialTime]);

  const restart = useCallback(() => {
    setIsComplete(false);
    setTime(initialTime);
    setIsRunning(true);
  }, [initialTime]);

  const setNewTime = useCallback((seconds: number) => {
    setTime(Math.max(0, seconds));
    setIsComplete(seconds <= 0);
  }, []);

  // Format time as MM:SS or HH:MM:SS
  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Get time parts
  const getTimeParts = (seconds: number) => ({
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  });

  return {
    time,
    isRunning,
    isComplete,
    start,
    pause,
    reset,
    restart,
    setTime: setNewTime,
    formatted: formatTime(time),
    parts: getTimeParts(time),
  };
}

/**
 * Simple countdown that returns formatted string
 */
export function useSimpleCountdown(seconds: number, autoStart = true) {
  const { formatted, isComplete, restart } = useCountdown({
    initialTime: seconds,
    autoStart,
  });

  return { formatted, isComplete, restart };
}

/**
 * Countdown with callback for OTP resend timers
 */
export function useResendTimer(delay: number = 60) {
  const [canResend, setCanResend] = useState(false);

  const { time, restart, formatted } = useCountdown({
    initialTime: delay,
    autoStart: true,
    onComplete: () => setCanResend(true),
  });

  const resend = useCallback(
    (onResend: () => void) => {
      if (canResend) {
        onResend();
        setCanResend(false);
        restart();
      }
    },
    [canResend, restart],
  );

  return {
    canResend,
    timeRemaining: time,
    formatted,
    resend,
  };
}

export default useCountdown;
