import { useState, useEffect, useCallback } from 'react';
import * as Updates from 'expo-updates';

export interface UseAppUpdateReturn {
  /** Whether an update is available */
  isUpdateAvailable: boolean;
  /** Whether the update is currently downloading */
  isDownloading: boolean;
  /** Whether the app is checking for updates */
  isChecking: boolean;
  /** Error if update check or download failed */
  error: Error | null;
  /** Manually check for updates */
  checkForUpdate: () => Promise<void>;
  /** Download and apply the update (will restart the app) */
  downloadAndApply: () => Promise<void>;
  /** Dismiss the update notification */
  dismiss: () => void;
}

/**
 * Hook for handling OTA updates via expo-updates.
 * Automatically checks for updates on mount and provides controls.
 *
 * @example
 * ```tsx
 * const { isUpdateAvailable, downloadAndApply, dismiss } = useAppUpdate();
 *
 * if (isUpdateAvailable) {
 *   return <UpdateBanner onUpdate={downloadAndApply} onDismiss={dismiss} />;
 * }
 * ```
 */
export function useAppUpdate(): UseAppUpdateReturn {
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const checkForUpdate = useCallback(async () => {
    // Skip in development or when updates aren't enabled
    if (__DEV__) return;

    setIsChecking(true);
    setError(null);

    try {
      const result = await Updates.checkForUpdateAsync();
      setIsUpdateAvailable(result.isAvailable);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to check for updates'));
    } finally {
      setIsChecking(false);
    }
  }, []);

  const downloadAndApply = useCallback(async () => {
    if (__DEV__) return;

    setIsDownloading(true);
    setError(null);

    try {
      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to download update'));
      setIsDownloading(false);
    }
  }, []);

  const dismiss = useCallback(() => {
    setIsUpdateAvailable(false);
  }, []);

  // Check for updates on mount
  useEffect(() => {
    checkForUpdate();
  }, [checkForUpdate]);

  return {
    isUpdateAvailable,
    isDownloading,
    isChecking,
    error,
    checkForUpdate,
    downloadAndApply,
    dismiss,
  };
}

export default useAppUpdate;
