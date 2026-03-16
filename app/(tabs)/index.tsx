import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Card, CardHeader, CardContent, Badge, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { gradients, minimalGradients, lightGradients } from '@/src/constants/themes';

export default function HomeScreen() {
  const { user } = useAuth();
  const { t } = useTranslation('tabs');
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      {/* Background */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient
          colors={
            isGlass
              ? isDark
                ? [...gradients.background]
                : [...lightGradients.background]
              : isDark
                ? [...minimalGradients.backgroundDark]
                : [...minimalGradients.background]
          }
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: isGlass ? 1 : 0, y: 1 }}
        />
        {isGlass && isDark && (
          <>
            <LinearGradient
              colors={[...gradients.glowCyan]}
              style={[styles.glowOrb, styles.glowTopRight]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
            <LinearGradient
              colors={[...gradients.glowPurple]}
              style={[styles.glowOrb, styles.glowBottomLeft]}
              start={{ x: 0.5, y: 0.5 }}
              end={{ x: 1, y: 1 }}
            />
          </>
        )}
      </View>

      {/* Custom Header with Greeting */}
      <ScreenHeader
        variant="greeting"
        userName={user?.name ?? 'User'}
        rightAction={{
          icon: 'notifications',
          onPress: () => {},
          badge: 3,
        }}
      />

      {/* Content */}
      <Animated.ScrollView
        entering={FadeInUp.duration(600).delay(100)}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Today's Summary Card */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: isGlass
                ? isDark
                  ? 'rgba(255,255,255,0.04)'
                  : 'rgba(255,255,255,0.7)'
                : colors.cardBackground,
              borderColor: isGlass
                ? isDark
                  ? 'rgba(255,255,255,0.08)'
                  : 'rgba(0,0,0,0.06)'
                : colors.cardBorder,
            },
          ]}
        >
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
            {t('todaySummary')}
          </Text>
          <View style={styles.statsRow}>
            <StatItem icon="check-circle" value={t('active')} label={t('status')} color="#22c55e" />
            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
            <StatItem icon="star" value={t('freeTier')} label={t('plan')} color={colors.primary} />
          </View>
        </View>

        {/* Getting Started */}
        <Card className="mb-5">
          <CardHeader>
            <View style={styles.cardHeaderRow}>
              <Icon name="rocket-launch" size={20} color={colors.primary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>{t('gettingStarted')}</Text>
            </View>
          </CardHeader>
          <CardContent>
            <View className="gap-4">
              <StepItem step={1} text={t('step1')} />
              <StepItem step={2} text={t('step2')} />
              <StepItem step={3} text={t('step3')} />
              <StepItem step={4} text={t('step4')} />
            </View>
          </CardContent>
        </Card>

        {/* Tech Stack */}
        <Card className="mb-5">
          <CardHeader>
            <View style={styles.cardHeaderRow}>
              <Icon name="code" size={20} color={colors.primary} />
              <Text style={[styles.cardTitle, { color: colors.text }]}>{t('techStack')}</Text>
            </View>
          </CardHeader>
          <CardContent>
            <View className="flex-row flex-wrap gap-2">
              <Badge label="Expo SDK 54" />
              <Badge label="React 19" />
              <Badge label="TypeScript" />
              <Badge label="NativeWind v4" />
              <Badge label="Zustand" />
              <Badge label="React Query" />
              <Badge label="MMKV" />
            </View>
          </CardContent>
        </Card>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

function StatItem({
  icon,
  value,
  label,
  color,
}: {
  icon: string;
  value: string;
  label: string;
  color: string;
}) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <View style={styles.statItem}>
      <View style={[styles.statIcon, { backgroundColor: `${color}15` }]}>
        <Icon name={icon as any} size={18} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

function StepItem({ step, text }: { step: number; text: string }) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const stepBgColor = isGlass
    ? isDark
      ? 'rgba(14, 165, 233, 0.2)'
      : 'rgba(14, 165, 233, 0.15)'
    : isDark
      ? 'rgba(20, 184, 166, 0.2)'
      : '#ccfbf1';

  return (
    <View className="flex-row items-start">
      <View
        style={{
          backgroundColor: stepBgColor,
          borderCurve: 'continuous',
        }}
        className="w-8 h-8 rounded-full items-center justify-center mr-4"
      >
        <Text
          style={{ color: colors.primary, fontVariant: ['tabular-nums'] }}
          className="text-sm font-bold"
        >
          {step}
        </Text>
      </View>
      <Text style={{ color: colors.textSecondary }} className="text-base flex-1 pt-1">
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  glowOrb: {
    position: 'absolute',
    borderRadius: 999,
  },
  glowTopRight: {
    width: 300,
    height: 300,
    top: -100,
    right: -100,
  },
  glowBottomLeft: {
    width: 250,
    height: 250,
    bottom: 100,
    left: -120,
  },
  summaryCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 20,
    borderCurve: 'continuous',
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderCurve: 'continuous',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 50,
    marginHorizontal: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
});
