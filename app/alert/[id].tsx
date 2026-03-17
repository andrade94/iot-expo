import { View, Text, ScrollView, Alert as RNAlert, ActivityIndicator, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Button, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';
import { ROUTES } from '@/src/constants/routes';
import { getAlert, acknowledgeAlert, resolveAlert } from '@/src/services/astrea';
import { showErrorToast } from '@/src/lib/toast';
import type { AlertDetail } from '@/src/types/astrea';
import { SEVERITY_COLORS, STATUS_COLORS, canAcknowledgeAlerts } from '@/src/types/astrea';

export default function AlertDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();
  const { user } = useAuth();

  const roles = (user as Record<string, unknown>)?.roles as string[] | undefined;
  const canAck = canAcknowledgeAlerts(roles ?? []);

  const [alert, setAlert] = useState<AlertDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const fetchAlert = useCallback(async () => {
    try {
      const data = await getAlert(Number(id));
      setAlert(data);
    } catch {
      showErrorToast('Failed to load alert');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAlert();
  }, [fetchAlert]);

  const handleAcknowledge = () => {
    RNAlert.alert('Acknowledge Alert', 'Mark this alert as acknowledged?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Acknowledge',
        onPress: async () => {
          setActing(true);
          try {
            await acknowledgeAlert(Number(id));
            fetchAlert();
          } catch {
            showErrorToast('Failed to acknowledge alert');
          } finally {
            setActing(false);
          }
        },
      },
    ]);
  };

  const handleResolve = () => {
    RNAlert.alert('Resolve Alert', 'Mark this alert as resolved?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Resolve',
        style: 'destructive',
        onPress: async () => {
          setActing(true);
          try {
            await resolveAlert(Number(id));
            fetchAlert();
          } catch {
            showErrorToast('Failed to resolve alert');
          } finally {
            setActing(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  if (!alert) return null;

  const sevColor = SEVERITY_COLORS[alert.severity];
  const statColor = STATUS_COLORS[alert.status] ?? colors.textMuted;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title="Alert Detail"
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
      />

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Severity & Status Header */}
        <Animated.View entering={FadeInUp.delay(50)} style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          <Pill label={alert.severity} color={sevColor} />
          <Pill label={alert.status} color={statColor} />
        </Animated.View>

        {/* Device Info */}
        <Animated.View entering={FadeInUp.delay(100)}>
          <Pressable
            onPress={() => alert.device && router.push(ROUTES.withParams.device(alert.device.id) as never)}
            disabled={!alert.device}
          >
            <Section title="Device" colors={colors}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>{alert.device?.name ?? 'Unknown'}</Text>
                  {alert.device?.model && (
                    <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>{alert.device.model}</Text>
                  )}
                  {alert.device?.zone && (
                    <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2 }}>Zone: {alert.device.zone}</Text>
                  )}
                </View>
                {alert.device && <Icon name="chevron-right" size={18} color={colors.textMuted} />}
              </View>
            </Section>
          </Pressable>
        </Animated.View>

        {/* Trigger Data */}
        {alert.data && (
          <Animated.View entering={FadeInUp.delay(150)}>
            <Section title="Trigger Data" colors={colors}>
              {Object.entries(alert.data).map(([key, val]) => (
                <View key={key} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                  <Text style={{ fontSize: 14, color: colors.textSecondary, textTransform: 'capitalize' }}>{key}</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{String(val)}</Text>
                </View>
              ))}
            </Section>
          </Animated.View>
        )}

        {/* Rule Info */}
        {alert.rule && (
          <Animated.View entering={FadeInUp.delay(200)}>
            <Section title="Rule" colors={colors}>
              <Text style={{ fontSize: 14, color: colors.text }}>{alert.rule.name}</Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2 }}>Type: {alert.rule.type}</Text>
            </Section>
          </Animated.View>
        )}

        {/* Timeline */}
        <Animated.View entering={FadeInUp.delay(250)}>
          <Section title="Timeline" colors={colors}>
            <TimelineEntry label="Triggered" time={alert.triggered_at} color={sevColor} colors={colors} />
            {alert.acknowledged_at && <TimelineEntry label="Acknowledged" time={alert.acknowledged_at} color="#d97706" colors={colors} />}
            {alert.resolved_at && (
              <TimelineEntry
                label={`Resolved (${alert.resolution_type ?? 'manual'})`}
                time={alert.resolved_at}
                color="#059669"
                colors={colors}
              />
            )}
          </Section>
        </Animated.View>

        {/* Notifications */}
        {alert.notifications.length > 0 && (
          <Animated.View entering={FadeInUp.delay(300)}>
            <Section title="Notifications" colors={colors}>
              {alert.notifications.map((n) => (
                <View key={n.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                  <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                    {n.user?.name ?? 'System'} via {n.channel}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{n.status}</Text>
                </View>
              ))}
            </Section>
          </Animated.View>
        )}

        {/* Actions */}
        {canAck && alert.status !== 'resolved' && alert.status !== 'dismissed' && (
          <Animated.View entering={FadeInUp.delay(350)} style={{ gap: 10, marginTop: 8 }}>
            {alert.status === 'active' && (
              <Button label="Acknowledge" variant="secondary" onPress={handleAcknowledge} loading={acting} icon={<Icon name="check" size={18} color={colors.primary} />} />
            )}
            <Button label="Resolve" variant="success" onPress={handleResolve} loading={acting} icon={<Icon name="check-circle" size={18} color="#fff" />} />
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Pill({ label, color }: { label: string; color: string }) {
  return (
    <View style={{ backgroundColor: color + '20', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color, textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Text>
    </View>
  );
}

function Section({ title, children, colors }: { title: string; children: React.ReactNode; colors: Record<string, string> }) {
  return (
    <View style={{ backgroundColor: colors.cardBackground, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.cardBorder }}>
      <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>{title}</Text>
      {children}
    </View>
  );
}

function TimelineEntry({ label, time, color, colors }: { label: string; time: string; color: string; colors: Record<string, string> }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, color: colors.text, fontWeight: '500' }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 11, color: colors.textMuted }}>{new Date(time).toLocaleString()}</Text>
    </View>
  );
}
