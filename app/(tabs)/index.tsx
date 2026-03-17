import { View, Text, ScrollView, RefreshControl, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon, EmptyState } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { useSimpleRefresh } from '@/src/hooks/useRefreshControl';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getDashboard } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { DashboardResponse, SiteSummaryItem, SiteKPIs } from '@/src/types/astrea';
import { getPrimaryRole } from '@/src/types/astrea';

export default function HomeScreen() {
  const { user } = useAuth();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const roles = (user as Record<string, unknown>)?.roles as string[] | undefined;
  const role = getPrimaryRole(roles ?? []);

  const fetchDashboard = useCallback(async () => {
    try {
      const data = await getDashboard();
      setDashboard(data);
    } catch {
      showErrorToast('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const { refreshing, onRefresh } = useSimpleRefresh(fetchDashboard);

  const kpis = dashboard?.kpis;
  const sites = dashboard?.sites ?? [];

  if (loading && !dashboard) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="greeting"
        userName={user?.name ?? 'User'}
        rightAction={{
          icon: 'notifications',
          onPress: () => router.push('/notifications' as never),
          badge: kpis?.active_alerts ?? 0,
        }}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {/* KPI Row */}
        {kpis && (
          <Animated.View entering={FadeInUp.delay(100)} style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
            <KPICard label="Devices" value={kpis.total_devices} sub={`${kpis.online_pct}% online`} colors={colors} />
            <KPICard label="Alerts" value={kpis.active_alerts} variant={kpis.active_alerts > 0 ? 'warning' : 'default'} colors={colors} />
            <KPICard label="Tasks" value={kpis.open_work_orders} colors={colors} />
          </Animated.View>
        )}

        {/* Site Manager / Org Admin: Multi-site cards */}
        {(role === 'site_manager' || role === 'org_admin' || role === 'super_admin') && (
          <Animated.View entering={FadeInUp.delay(200)}>
            <SectionTitle label="Your Sites" colors={colors} />
            {sites.length === 0 && !loading && (
              <EmptyState icon="location-off" title="No sites" description="No sites assigned to your account." />
            )}
            {sites.map((site) => (
              <SiteCard key={site.id} site={site} colors={colors} isDark={isDark} onPress={() => router.push(ROUTES.withParams.site(site.id) as never)} />
            ))}
          </Animated.View>
        )}

        {/* Site Viewer: Single-site focus */}
        {role === 'site_viewer' && sites.length > 0 && (
          <Animated.View entering={FadeInUp.delay(200)}>
            <SectionTitle label={sites[0].name} colors={colors} />
            <SiteCard site={sites[0]} colors={colors} isDark={isDark} onPress={() => router.push(ROUTES.withParams.site(sites[0].id) as never)} />
          </Animated.View>
        )}

        {/* Site Manager / Org Admin: Quick actions */}
        {(role === 'site_manager' || role === 'org_admin' || role === 'super_admin') && (
          <Animated.View entering={FadeInUp.delay(300)}>
            <SectionTitle label="Quick Actions" colors={colors} />
            <View style={{ gap: 10 }}>
              <ActionRow
                icon="notifications"
                iconBg={colors.primary + '15'}
                iconColor={colors.primary}
                title="View All Alerts"
                subtitle={`${kpis?.active_alerts ?? 0} active alerts`}
                colors={colors}
                onPress={() => router.push(ROUTES.TABS.ALERTS)}
              />
              <ActionRow
                icon="add-task"
                iconBg="#05966915"
                iconColor="#059669"
                title="Create Work Order"
                subtitle="Assign a new task"
                colors={colors}
                onPress={() => router.push('/create-work-order' as never)}
              />
            </View>
          </Animated.View>
        )}

        {/* Technician: Quick actions */}
        {role === 'technician' && (
          <Animated.View entering={FadeInUp.delay(200)}>
            <SectionTitle label="Quick Actions" colors={colors} />
            <View style={{ gap: 10 }}>
              <ActionRow
                icon="assignment"
                iconBg={colors.primary + '15'}
                iconColor={colors.primary}
                title="My Work Orders"
                subtitle="View assigned tasks"
                colors={colors}
                onPress={() => router.push(ROUTES.TABS.WORK_ORDERS)}
              />
              <ActionRow
                icon="notifications-active"
                iconBg="#dc262615"
                iconColor="#dc2626"
                title="Active Alerts"
                subtitle={`${kpis?.active_alerts ?? 0} requiring attention`}
                colors={colors}
                onPress={() => router.push(ROUTES.TABS.ALERTS)}
              />
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────

function SectionTitle({ label, colors }: { label: string; colors: Record<string, string> }) {
  return (
    <Text style={{ fontSize: 17, fontWeight: '600', color: colors.text, marginBottom: 12, letterSpacing: -0.2 }}>
      {label}
    </Text>
  );
}

function KPICard({
  label, value, sub, variant = 'default', colors,
}: {
  label: string; value: number; sub?: string; variant?: 'default' | 'warning'; colors: Record<string, string>;
}) {
  const accent = variant === 'warning' && value > 0 ? '#dc2626' : colors.primary;
  return (
    <View style={{ flex: 1, backgroundColor: colors.cardBackground, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.cardBorder }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textSecondary, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 }}>
        {label}
      </Text>
      <Text style={{ fontSize: 26, fontWeight: '700', color: accent, letterSpacing: -0.5 }}>{value}</Text>
      {sub && <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{sub}</Text>}
    </View>
  );
}

function SiteCard({ site, colors, isDark, onPress }: { site: SiteSummaryItem; colors: Record<string, string>; isDark: boolean; onPress: () => void }) {
  const pct = site.online_pct;
  const barColor = pct >= 80 ? colors.success : pct >= 50 ? '#d97706' : colors.error;
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 18, marginBottom: 10, borderWidth: 1, borderColor: colors.cardBorder }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, letterSpacing: -0.2 }}>{site.name}</Text>
          {site.address && <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }} numberOfLines={1}>{site.address}</Text>}
        </View>
        <Icon name="chevron-right" size={20} color={colors.textMuted} />
      </View>
      <View style={{ height: 4, backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', borderRadius: 2, marginBottom: 12 }}>
        <View style={{ height: 4, width: `${pct}%`, backgroundColor: barColor, borderRadius: 2 }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Stat icon="sensors" label={`${site.online_devices}/${site.total_devices}`} color={colors.textSecondary} />
        {site.active_alerts > 0 && <Stat icon="warning" label={`${site.active_alerts}`} color="#dc2626" />}
        {site.open_work_orders > 0 && <Stat icon="assignment" label={`${site.open_work_orders}`} color={colors.textSecondary} />}
      </View>
    </Pressable>
  );
}

function Stat({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Icon name={icon as never} size={14} color={color} />
      <Text style={{ fontSize: 12, color, fontWeight: '500' }}>{label}</Text>
    </View>
  );
}

function ActionRow({ icon, iconBg, iconColor, title, subtitle, colors, onPress }: {
  icon: string; iconBg: string; iconColor: string; title: string; subtitle: string; colors: Record<string, string>; onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={{ backgroundColor: colors.cardBackground, borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: colors.cardBorder }}>
      <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: iconBg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon as never} size={22} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>{title}</Text>
        <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>{subtitle}</Text>
      </View>
      <Icon name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}
