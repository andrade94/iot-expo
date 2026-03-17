import { View, Text, FlatList, RefreshControl, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon, Chip, EmptyState, FAB } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getWorkOrders } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { WorkOrderListItem, WOStatus } from '@/src/types/astrea';
import { getPrimaryRole, canCreateWorkOrders, PRIORITY_COLORS, WO_STATUS_COLORS } from '@/src/types/astrea';

type StatusFilter = WOStatus | 'all';

export default function WorkOrdersScreen() {
  const { user } = useAuth();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const roles = (user as Record<string, unknown>)?.roles as string[] | undefined;
  const role = getPrimaryRole(roles ?? []);
  const showCreate = canCreateWorkOrders(roles ?? []);
  const isTechnician = role === 'technician';

  const [workOrders, setWorkOrders] = useState<WorkOrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(isTechnician ? 'all' : 'all');
  const [myOnly, setMyOnly] = useState(isTechnician);

  const fetchWOs = useCallback(async (p = 1, append = false) => {
    try {
      const filters: Record<string, unknown> = { page: p, per_page: 20 };
      if (statusFilter !== 'all') filters.status = statusFilter;
      if (myOnly) filters.assigned_to = 'me';

      const res = await getWorkOrders(filters as never);
      const items = res.data ?? [];
      setWorkOrders(append ? (prev) => [...prev, ...items] : items);
      setHasMore(p < (res.meta?.last_page ?? 1));
      setPage(p);
    } catch {
      showErrorToast('Failed to load work orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, myOnly]);

  useEffect(() => {
    setLoading(true);
    fetchWOs(1);
  }, [fetchWOs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchWOs(1);
  }, [fetchWOs]);

  const onEndReached = useCallback(() => {
    if (hasMore && !loading) fetchWOs(page + 1, true);
  }, [hasMore, loading, page, fetchWOs]);

  const statuses: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'open', label: 'Open' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'completed', label: 'Done' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader variant="title" title="Work Orders" subtitle={`${workOrders.length} results`} />

      {/* Filters */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {statuses.map((s) => (
            <Chip key={s.key} label={s.label} selected={statusFilter === s.key} onPress={() => setStatusFilter(s.key)} />
          ))}
        </View>
        {isTechnician && (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label="Assigned to me" selected={myOnly} onPress={() => setMyOnly(!myOnly)} />
          </View>
        )}
      </View>

      {loading && workOrders.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
      <FlatList
        data={workOrders}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 20, paddingTop: 0, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          !loading ? <EmptyState icon="assignment-turned-in" title="No work orders" description="Nothing matches your filters." /> : null
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInUp.delay(index * 40).springify()}>
            <WORow wo={item} colors={colors} onPress={() => router.push(ROUTES.withParams.workOrder(item.id) as never)} />
          </Animated.View>
        )}
      />
      )}

      {showCreate && (
        <FAB icon="add" onPress={() => router.push('/create-work-order' as never)} position="bottom-right" size="md" variant="primary" />
      )}
    </SafeAreaView>
  );
}

function WORow({ wo, colors, onPress }: { wo: WorkOrderListItem; colors: Record<string, string>; onPress: () => void }) {
  const statusColor = WO_STATUS_COLORS[wo.status] ?? colors.textMuted;
  const priorityColor = PRIORITY_COLORS[wo.priority] ?? colors.textMuted;

  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: colors.cardBackground,
        borderRadius: 14,
        padding: 16,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: colors.cardBorder,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 4 }} numberOfLines={1}>
            {wo.title}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8 }}>{wo.site.name}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <StatusPill label={wo.status.replace('_', ' ')} color={statusColor} />
            <StatusPill label={wo.priority} color={priorityColor} />
            <StatusPill label={wo.type.replace('_', ' ')} color={colors.textMuted} />
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          {wo.assigned_to && (
            <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: 4 }}>{wo.assigned_to.name}</Text>
          )}
          <Icon name="chevron-right" size={16} color={colors.textMuted} />
        </View>
      </View>
    </Pressable>
  );
}

function StatusPill({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ backgroundColor: color + '18', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
      <Text style={{ fontSize: 10, fontWeight: '600', color, textTransform: 'capitalize', letterSpacing: 0.3 }}>
        {label}
      </Text>
    </View>
  );
}
