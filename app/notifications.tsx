import { View, Text, FlatList, RefreshControl, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon, EmptyState } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getNotifications, markAllNotificationsRead } from '@/src/services/astrea';
import { showErrorToast, showSuccessToast } from '@/src/lib/toast';
import type { NotificationItem } from '@/src/types/astrea';

export default function NotificationsScreen() {
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [markingRead, setMarkingRead] = useState(false);

  const fetchNotifications = useCallback(async (p = 1, append = false) => {
    try {
      const res = await getNotifications(p);
      const items = res.data ?? [];
      setNotifications(append ? (prev) => [...prev, ...items] : items);
      setHasMore(p < res.meta.last_page);
      setPage(p);
    } catch {
      showErrorToast('Failed to load notifications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(1);
  }, [fetchNotifications]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications(1);
  }, [fetchNotifications]);

  const onEndReached = useCallback(() => {
    if (hasMore && !loading) fetchNotifications(page + 1, true);
  }, [hasMore, loading, page, fetchNotifications]);

  const handleMarkAllRead = async () => {
    setMarkingRead(true);
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
      showSuccessToast('All marked as read');
    } catch {
      showErrorToast('Failed to mark as read');
    } finally {
      setMarkingRead(false);
    }
  };

  const handleTap = (item: NotificationItem) => {
    // Mark as read locally
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read_at: n.read_at ?? new Date().toISOString() } : n)),
    );

    // Deep link based on notification type
    const dataType = item.data?.type;
    if (dataType === 'alert' && item.data.alert_id) {
      router.push(ROUTES.withParams.alert(item.data.alert_id) as never);
    } else if (dataType === 'work_order' && item.data.work_order_id) {
      router.push(ROUTES.withParams.workOrder(item.data.work_order_id) as never);
    }
  };

  const getNotificationIcon = (type?: string): string => {
    switch (type) {
      case 'alert': return 'warning';
      case 'work_order': return 'assignment';
      default: return 'notifications';
    }
  };

  const getNotificationIconColor = (type?: string): string => {
    switch (type) {
      case 'alert': return '#dc2626';
      case 'work_order': return '#2563eb';
      default: return colors.primary;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : undefined}
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
        rightAction={
          unreadCount > 0
            ? { icon: 'done-all', onPress: handleMarkAllRead }
            : undefined
        }
      />

      {loading && notifications.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <EmptyState icon="notifications-none" title="No notifications" description="You're all caught up." />
          }
          renderItem={({ item, index }) => {
            const iconName = getNotificationIcon(item.data?.type);
            const iconColor = getNotificationIconColor(item.data?.type);
            const isUnread = !item.read_at;

            return (
              <Animated.View entering={FadeInUp.delay(index * 40).springify()}>
                <Pressable
                  onPress={() => handleTap(item)}
                  style={{
                    backgroundColor: isUnread ? colors.primary + '08' : colors.cardBackground,
                    borderRadius: 14,
                    padding: 16,
                    marginBottom: 8,
                    borderWidth: 1,
                    borderColor: isUnread ? colors.primary + '20' : colors.cardBorder,
                    flexDirection: 'row',
                    gap: 12,
                  }}
                >
                  <View style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: iconColor + '15',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <Icon name={iconName as never} size={20} color={iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      {isUnread && (
                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
                      )}
                      <Text style={{ fontSize: 14, fontWeight: isUnread ? '600' : '500', color: colors.text, flex: 1 }} numberOfLines={1}>
                        {item.data?.title ?? 'Notification'}
                      </Text>
                    </View>
                    {item.data?.body && (
                      <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 3, lineHeight: 18 }} numberOfLines={2}>
                        {item.data.body}
                      </Text>
                    )}
                    <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 4 }}>
                      {formatTimeAgo(item.created_at)}
                    </Text>
                  </View>
                  <Icon name="chevron-right" size={16} color={colors.textMuted} style={{ alignSelf: 'center' }} />
                </Pressable>
              </Animated.View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

function formatTimeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
