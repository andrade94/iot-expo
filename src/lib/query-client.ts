import { QueryClient, onlineManager } from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';

// Sync React Query with network status
// Queries automatically pause when offline and resume when online
onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected ?? true);
  });
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes — default for most queries
      gcTime: 1000 * 60 * 30, // 30 minutes — keep in cache for offline
      retry: 2,
      refetchOnWindowFocus: false,
      refetchOnReconnect: 'always',
    },
    mutations: {
      retry: 1,
    },
  },
});

/**
 * Query key factory for consistent cache keys
 */
export const queryKeys = {
  dashboard: ['dashboard'] as const,
  sites: ['sites'] as const,
  site: (id: number) => ['site', id] as const,
  alerts: (filters: Record<string, unknown>) => ['alerts', filters] as const,
  alert: (id: number) => ['alert', id] as const,
  workOrders: (filters: Record<string, unknown>) => ['workOrders', filters] as const,
  workOrder: (id: number) => ['workOrder', id] as const,
  device: (id: number) => ['device', id] as const,
  notifications: ['notifications'] as const,
  user: ['user'] as const,
};

/**
 * Per-query staleTime configuration for Astrea data
 *
 * Usage in screens:
 *   useQuery({ queryKey: queryKeys.dashboard, staleTime: STALE_TIMES.dashboard, ... })
 */
export const STALE_TIMES = {
  dashboard: 5 * 60 * 1000, // 5 min — KPIs refresh frequently
  alerts: 2 * 60 * 1000, // 2 min — alerts are time-sensitive
  workOrders: 5 * 60 * 1000, // 5 min
  sites: 5 * 60 * 1000, // 5 min
  device: 5 * 60 * 1000, // 5 min
  user: Infinity, // until logout
} as const;
