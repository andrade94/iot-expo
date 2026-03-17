import { useState, useEffect, useRef, useCallback } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { useRouter, type Href } from 'expo-router';
import { APP_CONFIG } from '@/src/constants/app';

/**
 * Notification Data Type
 */
export interface NotificationData {
  type?: string;
  route?: string;
  params?: Record<string, string>;
  [key: string]: unknown;
}

/**
 * Push Notification State
 */
export interface PushNotificationState {
  expoPushToken: string | null;
  notification: Notifications.Notification | null;
  error: string | null;
}

/**
 * Configure notification handler behavior
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Register for push notifications
 * Returns the Expo push token or null if registration fails
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  // Check if push notifications are enabled
  if (!APP_CONFIG.features.enablePushNotifications) {
    console.log('🔔 [Push] Disabled by feature flag');
    return null;
  }

  // Must be a physical device
  if (!Device.isDevice) {
    console.log('🔔 [Push] Must use physical device for push notifications');
    return null;
  }

  try {
    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permission if not granted
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('🔔 [Push] Permission not granted');
      return null;
    }

    // Get the Expo push token
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.warn('🔔 [Push] No EAS project ID found in app.config');
    }

    const token = await Notifications.getExpoPushTokenAsync({
      projectId: projectId ?? undefined,
    });

    console.log('🔔 [Push] Token:', token.data);

    // Configure Android channel
    if (process.env.EXPO_OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0ea5e9',
      });
    }

    return token.data;
  } catch (error) {
    console.error('🔔 [Push] Registration error:', error);
    return null;
  }
}

/**
 * usePushNotifications Hook
 *
 * Manages push notification registration, permissions, and handling
 *
 * @example
 * ```tsx
 * const { expoPushToken, notification, error } = usePushNotifications();
 *
 * useEffect(() => {
 *   if (expoPushToken) {
 *     // Send token to your backend
 *     api.post('/devices', { push_token: expoPushToken });
 *   }
 * }, [expoPushToken]);
 * ```
 */
export function usePushNotifications() {
  const [state, setState] = useState<PushNotificationState>({
    expoPushToken: null,
    notification: null,
    error: null,
  });

  const router = useRouter();
  const notificationListener = useRef<Notifications.EventSubscription>(undefined);
  const responseListener = useRef<Notifications.EventSubscription>(undefined);

  // Handle notification tap — deep link to Astrea screens
  const handleNotificationResponse = useCallback(
    (response: Notifications.NotificationResponse) => {
      const data = response.notification.request.content.data as NotificationData;
      console.log('🔔 [Push] Notification tapped:', data);

      // Deep link based on notification type
      if (data?.type === 'alert' && data.alert_id) {
        router.push(`/alert/${data.alert_id}` as Href);
      } else if (data?.type === 'work_order' && data.work_order_id) {
        router.push(`/work-order/${data.work_order_id}` as Href);
      } else if (data?.route) {
        const params = data.params;
        const query = params
          ? '?' +
            Object.entries(params)
              .map(([k, v]) => `${k}=${v}`)
              .join('&')
          : '';
        router.push((data.route + query) as Href);
      }
    },
    [router],
  );

  useEffect(() => {
    // Register for push notifications
    registerForPushNotificationsAsync()
      .then((token) => {
        setState((prev) => ({ ...prev, expoPushToken: token }));
      })
      .catch((error) => {
        setState((prev) => ({ ...prev, error: error.message }));
      });

    // Listen for incoming notifications (when app is in foreground)
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      console.log('🔔 [Push] Notification received:', notification);
      setState((prev) => ({ ...prev, notification }));
    });

    // Listen for notification taps
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      handleNotificationResponse,
    );

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [handleNotificationResponse]);

  // Schedule a local notification
  const scheduleLocalNotification = useCallback(
    async (
      title: string,
      body: string,
      data?: NotificationData,
      trigger?: Notifications.NotificationTriggerInput,
    ) => {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: trigger ?? null, // null = immediate
      });
      return id;
    },
    [],
  );

  // Cancel a scheduled notification
  const cancelNotification = useCallback(async (notificationId: string) => {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }, []);

  // Cancel all scheduled notifications
  const cancelAllNotifications = useCallback(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }, []);

  // Get badge count
  const getBadgeCount = useCallback(async () => {
    return await Notifications.getBadgeCountAsync();
  }, []);

  // Set badge count
  const setBadgeCount = useCallback(async (count: number) => {
    await Notifications.setBadgeCountAsync(count);
  }, []);

  // Clear badge
  const clearBadge = useCallback(async () => {
    await Notifications.setBadgeCountAsync(0);
  }, []);

  // Request permissions manually
  const requestPermissions = useCallback(async () => {
    const token = await registerForPushNotificationsAsync();
    setState((prev) => ({ ...prev, expoPushToken: token }));
    return token;
  }, []);

  return {
    // State
    expoPushToken: state.expoPushToken,
    notification: state.notification,
    error: state.error,
    isRegistered: !!state.expoPushToken,

    // Actions
    scheduleLocalNotification,
    cancelNotification,
    cancelAllNotifications,
    getBadgeCount,
    setBadgeCount,
    clearBadge,
    requestPermissions,
  };
}

/**
 * Send a test notification (for development)
 */
export async function sendTestNotification(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Test Notification',
      body: 'This is a test notification from your app!',
      data: { type: 'test' },
    },
    trigger: null,
  });
}

/**
 * Send push notification via Expo Push API
 * Use this for server-to-device notifications
 *
 * @example
 * ```typescript
 * // On your backend:
 * await sendPushNotification(
 *   userExpoPushToken,
 *   'New Message',
 *   'You have a new message!',
 *   { route: '/messages', messageId: '123' }
 * );
 * ```
 */
export async function sendPushNotification(
  expoPushToken: string,
  title: string,
  body: string,
  data?: NotificationData,
): Promise<void> {
  const message = {
    to: expoPushToken,
    sound: 'default',
    title,
    body,
    data,
  };

  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message),
  });
}

export default usePushNotifications;
