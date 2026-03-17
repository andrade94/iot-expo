import { View, Text, FlatList, RefreshControl, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon, EmptyState } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getZone } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { ZoneDetail, DeviceListItem } from '@/src/types/astrea';

export default function ZoneDetailScreen() {
  const { siteId, zoneName } = useLocalSearchParams<{ siteId: string; zoneName: string }>();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const [zone, setZone] = useState<ZoneDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchZone = useCallback(async () => {
    try {
      const data = await getZone(Number(siteId), decodeURIComponent(zoneName ?? ''));
      setZone(data);
    } catch {
      showErrorToast('Failed to load zone');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [siteId, zoneName]);

  useEffect(() => {
    fetchZone();
  }, [fetchZone]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  if (!zone) return null;

  const onlinePct = zone.device_count > 0 ? Math.round((zone.online_count / zone.device_count) * 100) : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title={zone.zone}
        subtitle={zone.site.name}
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
      />

      {/* KPI Row */}
      <Animated.View entering={FadeInUp.delay(50)} style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 16 }}>
        <KPIBox label="Devices" value={String(zone.device_count)} colors={colors} />
        <KPIBox label="Online" value={String(zone.online_count)} colors={colors} />
        <KPIBox label="Online %" value={`${onlinePct}%`} variant={onlinePct < 50 ? 'warning' : 'default'} colors={colors} />
      </Animated.View>

      <FlatList
        data={zone.devices}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 20, paddingTop: 0, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchZone(); }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState icon="sensors-off" title="No devices" description="This zone has no devices." />
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInUp.delay(index * 40).springify()}>
            <DeviceRow device={item} colors={colors} onPress={() => router.push(ROUTES.withParams.device(item.id) as never)} />
          </Animated.View>
        )}
      />
    </SafeAreaView>
  );
}

function KPIBox({ label, value, variant = 'default', colors }: {
  label: string; value: string; variant?: 'default' | 'warning'; colors: Record<string, string>;
}) {
  const accent = variant === 'warning' ? '#dc2626' : colors.primary;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.cardBorder }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textSecondary, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>{label}</Text>
      <Text style={{ fontSize: 22, fontWeight: '700', color: accent, letterSpacing: -0.5 }}>{value}</Text>
    </View>
  );
}

function DeviceRow({ device, colors, onPress }: { device: DeviceListItem; colors: Record<string, string>; onPress: () => void }) {
  const batteryColor = device.battery_pct != null
    ? device.battery_pct > 50 ? '#059669' : device.battery_pct > 20 ? '#d97706' : '#dc2626'
    : '#78716c';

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
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: device.online ? '#059669' : '#dc2626' }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }} numberOfLines={1}>{device.name}</Text>
        <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{device.model}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        {device.battery_pct != null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="battery-std" size={12} color={batteryColor} />
            <Text style={{ fontSize: 11, color: batteryColor, fontWeight: '500' }}>{device.battery_pct}%</Text>
          </View>
        )}
        {device.rssi != null && (
          <Text style={{ fontSize: 10, color: colors.textMuted }}>{device.rssi} dBm</Text>
        )}
      </View>
      <Icon name="chevron-right" size={16} color={colors.textMuted} />
    </Pressable>
  );
}
