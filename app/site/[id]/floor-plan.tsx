import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { Icon, Button } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { minimalGradients } from '@/src/constants/themes';

export default function FloorPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { config } = useDesignTheme();
  const { colors, isDark } = config;
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <LinearGradient
        colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
        style={{ position: 'absolute', width: '100%', height: '100%' }}
      />

      <ScreenHeader
        variant="title"
        title="Floor Plan"
        leftAction={{ icon: 'arrow-back', onPress: () => router.back() }}
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <Animated.View entering={FadeInUp.delay(100)} style={{ alignItems: 'center' }}>
          {/* Blueprint-style icon area */}
          <View style={{
            width: 120,
            height: 120,
            borderRadius: 24,
            backgroundColor: isDark ? 'rgba(13, 148, 136, 0.1)' : 'rgba(13, 148, 136, 0.08)',
            borderWidth: 1.5,
            borderColor: isDark ? 'rgba(13, 148, 136, 0.2)' : 'rgba(13, 148, 136, 0.15)',
            borderStyle: 'dashed',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 28,
          }}>
            <Icon name="grid-view" size={48} color={colors.primary} />
          </View>

          <Text style={{
            fontSize: 20,
            fontWeight: '700',
            color: colors.text,
            marginBottom: 8,
            letterSpacing: -0.3,
          }}>
            Floor Plan View
          </Text>

          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
            textAlign: 'center',
            lineHeight: 20,
            marginBottom: 28,
            maxWidth: 280,
          }}>
            Interactive floor plans with device placement and live status overlays are coming in a future update.
          </Text>

          <Button
            label="Back to Site"
            variant="secondary"
            onPress={() => router.back()}
            icon={<Icon name="arrow-back" size={18} color={colors.textSecondary} />}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}
