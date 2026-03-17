import { View, Text, FlatList, RefreshControl, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon, Chip, EmptyState } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getAlerts } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { AlertListItem, AlertSeverity } from '@/src/types/astrea';
import { SEVERITY_COLORS } from '@/src/types/astrea';

type FilterSeverity = AlertSeverity | 'all';

export default function AlertsScreen() {
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const [alerts, setAlerts] = useState<AlertListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [severity, setSeverity] = useState<FilterSeverity>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'all'>('active');

  const fetchAlerts = useCallback(async (p = 1, append = false) => {
    try {
      const filters: Record<string, unknown> = { page: p, per_page: 20 };
      if (severity !== 'all') filters.severity = severity;
      if (statusFilter !== 'all') filters.status = statusFilter;

      const res = await getAlerts(filters as never);
      const items = res.data ?? [];
      setAlerts(append ? (prev) => [...prev, ...items] : items);
      setHasMore(p < (res.meta?.last_page ?? 1));
      setPage(p);
    } catch {
      showErrorToast('Failed to load alerts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [severity, statusFilter]);

  useEffect(() => {
    setLoading(true);
    fetchAlerts(1);
  }, [fetchAlerts]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAlerts(1);
  }, [fetchAlerts]);

  const onEndReached = useCallback(() => {
    if (hasMore && !loading) fetchAlerts(page + 1, true);
  }, [hasMore, loading, page, fetchAlerts]);

  const severities: { key: FilterSeverity; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'critical', label: 'Critical' },
    { key: 'high', label: 'High' },
    { key: 'medium', label: 'Medium' },
    { key: 'low', label: 'Low' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader variant="title" title="Alerts" subtitle={`${alerts.length} results`} />

      {/* Filters */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {severities.map((s) => (
            <Chip key={s.key} label={s.label} selected={severity === s.key} onPress={() => setSeverity(s.key)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Active" selected={statusFilter === 'active'} onPress={() => setStatusFilter('active')} />
          <Chip label="All Statuses" selected={statusFilter === 'all'} onPress={() => setStatusFilter('all')} />
        </View>
      </View>

      {loading && alerts.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
      <FlatList
        data={alerts}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 20, paddingTop: 0, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          !loading ? <EmptyState icon="check-circle" title="No alerts" description="All clear — no matching alerts." /> : null
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInUp.delay(index * 40).springify()}>
            <AlertRow alert={item} colors={colors} onPress={() => router.push(ROUTES.withParams.alert(item.id) as never)} />
          </Animated.View>
        )}
      />
      )}
    </SafeAreaView>
  );
}

function AlertRow({ alert, colors, onPress }: { alert: AlertListItem; colors: Record<string, string>; onPress: () => void }) {
  const severityColor = SEVERITY_COLORS[alert.severity];
  const timeAgo = formatTimeAgo(alert.triggered_at);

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
        borderLeftWidth: 3,
        borderLeftColor: severityColor,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, marginRight: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <View style={{ backgroundColor: severityColor + '20', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
              <Text style={{ fontSize: 10, fontWeight: '700', color: severityColor, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {alert.severity}
              </Text>
            </View>
            <Text style={{ fontSize: 10, fontWeight: '500', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {alert.status}
            </Text>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 2 }} numberOfLines={1}>
            {alert.device?.name ?? 'Unknown device'}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textSecondary }}>{alert.site.name}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontSize: 11, color: colors.textMuted }}>{timeAgo}</Text>
          <Icon name="chevron-right" size={16} color={colors.textMuted} style={{ marginTop: 8 }} />
        </View>
      </View>
    </Pressable>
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
