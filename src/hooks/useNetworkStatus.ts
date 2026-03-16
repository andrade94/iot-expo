import { useEffect, useRef, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { useTranslation } from 'react-i18next';
import { showErrorToast, showSuccessToast } from '@/src/lib/toast';

interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean | null;
}

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    isConnected: true,
    isInternetReachable: null,
  });
  const wasConnected = useRef(true);
  const isFirstEvent = useRef(true);
  const { t } = useTranslation();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      const connected = state.isConnected ?? true;

      setStatus({
        isConnected: connected,
        isInternetReachable: state.isInternetReachable,
      });

      // Skip toast on the initial event
      if (isFirstEvent.current) {
        isFirstEvent.current = false;
        wasConnected.current = connected;
        return;
      }

      if (wasConnected.current && !connected) {
        showErrorToast(t('noInternet'));
      } else if (!wasConnected.current && connected) {
        showSuccessToast(t('backOnline'));
      }

      wasConnected.current = connected;
    });

    return () => unsubscribe();
  }, [t]);

  return status;
}
