/**
 * useOfflineSync
 *
 * Syncs the offline write queue when:
 * 1. Network recovers (was offline, now online)
 * 2. App comes to foreground
 *
 * Also provides queue state for UI (pending count).
 */

import { useCallback, useEffect, useState } from 'react';
import { useNetworkStatus } from './useNetworkStatus';
import { useOnForeground } from './useAppState';
import { syncQueue, getQueueCount } from '../lib/offline-queue';

export function useOfflineSync() {
  const { isConnected } = useNetworkStatus();
  const [pendingCount, setPendingCount] = useState(getQueueCount);
  const [syncing, setSyncing] = useState(false);

  const doSync = useCallback(async () => {
    if (!isConnected || syncing) return;

    const count = getQueueCount();
    if (count === 0) return;

    setSyncing(true);
    try {
      await syncQueue();
      setPendingCount(getQueueCount());
    } finally {
      setSyncing(false);
    }
  }, [isConnected, syncing]);

  // Sync on network recovery
  useEffect(() => {
    if (isConnected) {
      doSync();
    }
  }, [isConnected, doSync]);

  // Sync on app foreground
  useOnForeground(doSync);

  // Refresh pending count periodically
  const refreshCount = useCallback(() => {
    setPendingCount(getQueueCount());
  }, []);

  return {
    pendingCount,
    syncing,
    sync: doSync,
    refreshCount,
    isOffline: !isConnected,
  };
}

export default useOfflineSync;
