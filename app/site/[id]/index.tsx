import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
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
import { getSite } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { SiteDetail, ZoneSummary, AlertSummary } from '@/src/types/astrea';
import { SEVERITY_COLORS } from '@/src/types/astrea';

export default function SiteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const [site, setSite] = useState<SiteDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSite = useCallback(async () => {
    try {
      const data = await getSite(Number(id));
      setSite(data);
    } catch {
      showErrorToast('Failed to load site');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSite();
  }, [fetchSite]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  if (!site) return null;

  const kpis = site.kpis;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title={site.name}
        subtitle={site.address ?? undefined}
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
      />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* KPI Row */}
        <Animated.View entering={FadeInUp.delay(50)} style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
          <KPIBox label="Devices" value={`${kpis.online_devices}/${kpis.total_devices}`} sub={`${kpis.online_pct}% online`} colors={colors} />
          <KPIBox label="Alerts" value={String(kpis.active_alerts)} variant={kpis.active_alerts > 0 ? 'warning' : 'default'} colors={colors} />
          <KPIBox label="Tasks" value={String(kpis.open_work_orders)} colors={colors} />
        </Animated.View>

        {/* Zones */}
        <Animated.View entering={FadeInUp.delay(150)}>
          <Text style={{ fontSize: 17, fontWeight: '600', color: colors.text, marginBottom: 12, letterSpacing: -0.2 }}>
            Zones
          </Text>
          {site.zones.length === 0 && (
            <EmptyState icon="grid-view" title="No zones" description="Devices are not grouped into zones." variant="compact" />
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {site.zones.map((zone) => (
              <ZoneCard key={zone.name} zone={zone} colors={colors} isDark={isDark} router={router} siteId={Number(id)} />
            ))}
          </View>
        </Animated.View>

        {/* Floor Plan button */}
        <Animated.View entering={FadeInUp.delay(200)} style={{ marginTop: 16, marginBottom: 8 }}>
          <Pressable
            onPress={() => router.push(ROUTES.withParams.floorPlan(Number(id)) as never)}
            style={{
              backgroundColor: colors.cardBackground,
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: colors.cardBorder,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <View style={{
              width: 40, height: 40, borderRadius: 10,
              backgroundColor: colors.primary + '12',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name="grid-view" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>Floor Plan</Text>
              <Text style={{ fontSize: 12, color: colors.textMuted }}>View device placement</Text>
            </View>
            <Icon name="chevron-right" size={16} color={colors.textMuted} />
          </Pressable>
        </Animated.View>

        {/* Active Alerts */}
        {site.active_alerts && site.active_alerts.length > 0 && (
          <Animated.View entering={FadeInUp.delay(250)} style={{ marginTop: 24 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: colors.text, marginBottom: 12, letterSpacing: -0.2 }}>
              Active Alerts
            </Text>
            {site.active_alerts.map((alert) => (
              <Pressable
                key={alert.id}
                onPress={() => router.push(ROUTES.withParams.alert(alert.id) as never)}
                style={{
                  backgroundColor: colors.cardBackground,
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                  borderLeftWidth: 3,
                  borderLeftColor: SEVERITY_COLORS[alert.severity],
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{alert.device_name ?? 'Device'}</Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 2 }}>
                    {alert.severity.toUpperCase()} — {new Date(alert.triggered_at).toLocaleString()}
                  </Text>
                </View>
                <Icon name="chevron-right" size={16} color={colors.textMuted} />
              </Pressable>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function KPIBox({ label, value, sub, variant = 'default', colors }: {
  label: string; value: string; sub?: string; variant?: 'default' | 'warning'; colors: Record<string, string>;
}) {
  const accent = variant === 'warning' && value !== '0' ? '#dc2626' : colors.primary;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.cardBorder }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textSecondary, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>{label}</Text>
      <Text style={{ fontSize: 22, fontWeight: '700', color: accent, letterSpacing: -0.5 }}>{value}</Text>
      {sub && <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{sub}</Text>}
    </View>
  );
}

function ZoneCard({ zone, colors, isDark, router, siteId }: { zone: ZoneSummary; colors: Record<string, string>; isDark: boolean; router: ReturnType<typeof useRouter>; siteId: number }) {
  const pct = zone.device_count > 0 ? Math.round((zone.online_count / zone.device_count) * 100) : 0;
  const barColor = pct >= 80 ? colors.success : pct >= 50 ? '#d97706' : colors.error;

  return (
    <Pressable
      onPress={() => router.push(ROUTES.withParams.zone(siteId, zone.name) as never)}
      style={{
      width: '48%',
      backgroundColor: colors.cardBackground,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 }} numberOfLines={1}>{zone.name}</Text>
      <View style={{ height: 3, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', borderRadius: 2, marginBottom: 8 }}>
        <View style={{ height: 3, width: `${pct}%`, backgroundColor: barColor, borderRadius: 2 }} />
      </View>
      <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 6 }}>
        {zone.online_count}/{zone.device_count} online
      </Text>
      {zone.devices.slice(0, 3).map((d) => (
        <Pressable
          key={d.id}
          onPress={() => router.push(ROUTES.withParams.device(d.id) as never)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 3 }}
        >
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: d.online ? '#059669' : '#dc2626' }} />
          <Text style={{ fontSize: 11, color: colors.textSecondary, flex: 1 }} numberOfLines={1}>{d.name}</Text>
        </Pressable>
      ))}
      {zone.devices.length > 3 && (
        <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 2 }}>
          +{zone.devices.length - 3} more
        </Text>
      )}
    </Pressable>
  );
}
