import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getDevice } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { DeviceDetail } from '@/src/types/astrea';

export default function DeviceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  const [device, setDevice] = useState<DeviceDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDevice = useCallback(async () => {
    try {
      const data = await getDevice(Number(id));
      setDevice(data);
    } catch {
      showErrorToast('Failed to load device');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDevice();
  }, [fetchDevice]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  if (!device) return null;

  const isOnline = device.online;
  const batteryColor = getBatteryColor(device.battery_pct);
  const signalStrength = getSignalStrength(device.rssi);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title={device.name}
        subtitle={device.model}
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
      />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Status header */}
        <Animated.View entering={FadeInUp.delay(50)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <View style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            backgroundColor: isOnline ? '#059669' : '#dc2626',
          }} />
          <Text style={{ fontSize: 15, fontWeight: '600', color: isOnline ? '#059669' : '#dc2626' }}>
            {isOnline ? 'Online' : 'Offline'}
          </Text>
          {device.last_reading_at && (
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              Last seen {formatTimeAgo(device.last_reading_at)}
            </Text>
          )}
        </Animated.View>

        {/* Vitals grid */}
        <Animated.View entering={FadeInUp.delay(100)} style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          {/* Battery */}
          <VitalCard
            icon="battery-std"
            label="Battery"
            value={device.battery_pct != null ? `${device.battery_pct}%` : '—'}
            valueColor={batteryColor}
            colors={colors}
          />
          {/* Signal */}
          <VitalCard
            icon="signal-cellular-alt"
            label="Signal"
            value={device.rssi != null ? `${device.rssi} dBm` : '—'}
            sub={signalStrength}
            valueColor={colors.text}
            colors={colors}
          />
        </Animated.View>

        {/* Site breadcrumb */}
        {device.site && (
          <Animated.View entering={FadeInUp.delay(150)}>
            <Pressable
              onPress={() => router.push(ROUTES.withParams.site(device.site!.id) as never)}
              style={{
                backgroundColor: colors.cardBackground,
                borderRadius: 12,
                padding: 14,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Icon name="location-on" size={18} color={colors.primary} />
              <Text style={{ fontSize: 14, color: colors.text, flex: 1 }}>{device.site.name}</Text>
              {device.zone && (
                <Text style={{ fontSize: 12, color: colors.textMuted }}>Zone: {device.zone}</Text>
              )}
              <Icon name="chevron-right" size={16} color={colors.textMuted} />
            </Pressable>
          </Animated.View>
        )}

        {/* Info section */}
        <Animated.View entering={FadeInUp.delay(200)}>
          <Section title="Device Info" colors={colors}>
            <InfoRow label="Model" value={device.model} colors={colors} />
            <InfoRow label="DEV EUI" value={device.dev_eui} colors={colors} />
            <InfoRow label="Status" value={device.status} colors={colors} />
            {device.installed_at && (
              <InfoRow label="Installed" value={new Date(device.installed_at).toLocaleDateString()} colors={colors} />
            )}
          </Section>
        </Animated.View>

        {/* Gateway */}
        {device.gateway && (
          <Animated.View entering={FadeInUp.delay(250)}>
            <Section title="Gateway" colors={colors}>
              <InfoRow label="Model" value={device.gateway.model} colors={colors} />
              <InfoRow label="Status" value={device.gateway.status} colors={colors} />
              {device.gateway.last_seen_at && (
                <InfoRow label="Last seen" value={formatTimeAgo(device.gateway.last_seen_at)} colors={colors} />
              )}
            </Section>
          </Animated.View>
        )}

        {/* Recipe */}
        {device.recipe && (
          <Animated.View entering={FadeInUp.delay(300)}>
            <Section title="Recipe" colors={colors}>
              <InfoRow label="Name" value={device.recipe.name} colors={colors} />
            </Section>
          </Animated.View>
        )}

        {/* Latest readings */}
        {device.latest_readings && Object.keys(device.latest_readings).length > 0 && (
          <Animated.View entering={FadeInUp.delay(350)}>
            <Text style={{
              fontSize: 11,
              fontWeight: '600',
              color: colors.textMuted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              marginBottom: 10,
              marginTop: 8,
            }}>
              Latest Readings
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {Object.entries(device.latest_readings).map(([metric, data]) => (
                <ReadingCard
                  key={metric}
                  metric={metric}
                  value={data.value}
                  unit={data.unit}
                  time={data.time}
                  colors={colors}
                />
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────

function VitalCard({ icon, label, value, sub, valueColor, colors }: {
  icon: string; label: string; value: string; sub?: string; valueColor: string; colors: Record<string, string>;
}) {
  return (
    <View style={{
      flex: 1,
      backgroundColor: colors.cardBackground,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Icon name={icon as never} size={18} color={colors.textMuted} />
        <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Text>
      </View>
      <Text style={{ fontSize: 24, fontWeight: '700', color: valueColor, letterSpacing: -0.5 }}>{value}</Text>
      {sub && <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{sub}</Text>}
    </View>
  );
}

function ReadingCard({ metric, value, unit, time, colors }: {
  metric: string; value: number; unit: string; time: string; colors: Record<string, string>;
}) {
  return (
    <View style={{
      width: '48%',
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textMuted, textTransform: 'capitalize', letterSpacing: 0.3, marginBottom: 6 }}>
        {metric}
      </Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.primary, letterSpacing: -0.3 }}>
        {typeof value === 'number' ? value.toFixed(1) : value}
        <Text style={{ fontSize: 12, fontWeight: '500', color: colors.textSecondary }}> {unit}</Text>
      </Text>
      <Text style={{ fontSize: 10, color: colors.textMuted, marginTop: 4 }}>
        {new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: Record<string, string> }) {
  return (
    <View style={{
      backgroundColor: colors.cardBackground,
      borderRadius: 14,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value, colors }: { label: string; value: string; colors: Record<string, string> }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
      <Text style={{ fontSize: 13, color: colors.textSecondary }}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{value}</Text>
    </View>
  );
}

// ── Helpers ──────────────────────────────────────────────────────────────

function getBatteryColor(pct: number | null): string {
  if (pct == null) return '#78716c';
  if (pct > 50) return '#059669';
  if (pct > 20) return '#d97706';
  return '#dc2626';
}

function getSignalStrength(rssi: number | null): string {
  if (rssi == null) return 'Unknown';
  if (rssi >= -50) return 'Excellent';
  if (rssi >= -70) return 'Good';
  if (rssi >= -85) return 'Fair';
  return 'Weak';
}

function formatTimeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}
