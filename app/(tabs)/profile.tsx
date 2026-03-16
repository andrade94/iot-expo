import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Card, CardContent, Button, Separator, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import type { IconName } from '@/src/components/ui/Icon';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { useLanguage } from '@/src/hooks/useLanguage';
import { gradients, minimalGradients, lightGradients } from '@/src/constants/themes';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { config, colorMode, toggleColorMode } = useDesignTheme();
  const { colors } = config;
  const { t } = useTranslation('tabs');
  const { t: tc } = useTranslation('common');
  const isDark = colorMode === 'dark';
  const isGlass = config.style === 'glass';
  const { currentLanguage, toggleLanguage } = useLanguage();

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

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
          <LinearGradient
            colors={[...gradients.glowPurple]}
            style={styles.profileGlow}
            start={{ x: 0.5, y: 0.5 }}
            end={{ x: 1, y: 1 }}
          />
        )}
      </View>

      {/* Profile Header */}
      <ScreenHeader variant="profile" userName={user?.name} subtitle={user?.email} />

      <Animated.ScrollView
        entering={FadeInUp.duration(500).delay(100)}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Preferences */}
        <Card className="mb-5">
          <CardContent>
            <Text
              style={{ color: colors.textMuted }}
              className="text-xs font-semibold uppercase tracking-wide mb-4"
            >
              {tc('preferences')}
            </Text>

            {/* Theme Toggle */}
            <Pressable onPress={toggleColorMode} className="flex-row items-center py-3">
              <Icon name={isDark ? 'dark-mode' : 'light-mode'} size={22} color={colors.textMuted} />
              <Text style={{ color: colors.textSecondary }} className="text-base ml-4 w-28">
                {tc('theme')}
              </Text>
              <Text style={{ color: colors.text }} className="text-base flex-1 font-medium">
                {isDark ? tc('dark') : tc('light')}
              </Text>
              <Icon name="chevron-right" size={22} color={colors.textMuted} />
            </Pressable>

            <Separator className="my-2" />

            {/* Language Switcher */}
            <Pressable onPress={toggleLanguage} className="flex-row items-center py-3">
              <Icon name="language" size={22} color={colors.textMuted} />
              <Text style={{ color: colors.textSecondary }} className="text-base ml-4 w-28">
                {tc('language')}
              </Text>
              <Text style={{ color: colors.text }} className="text-base flex-1 font-medium">
                {currentLanguage === 'en' ? tc('english') : tc('spanish')}
              </Text>
              <Icon name="chevron-right" size={22} color={colors.textMuted} />
            </Pressable>
          </CardContent>
        </Card>

        {/* Account Info */}
        <Card className="mb-5">
          <CardContent>
            <Text
              style={{ color: colors.textMuted }}
              className="text-xs font-semibold uppercase tracking-wide mb-4"
            >
              {t('accountInfo')}
            </Text>
            <InfoRow icon="person" label={t('fullName')} value={user?.name ?? '—'} />
            <Separator className="my-2" />
            <InfoRow icon="email" label={t('email')} value={user?.email ?? '—'} />
            <Separator className="my-2" />
            <InfoRow
              icon="verified"
              label={t('verified')}
              value={user?.email_verified_at ? t('yes') : t('no')}
            />
            <Separator className="my-2" />
            <InfoRow
              icon="calendar-today"
              label={t('memberSince')}
              value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
            />
          </CardContent>
        </Card>

        {/* Actions */}
        <View className="gap-4">
          <Button
            label={tc('settings')}
            variant="secondary"
            icon={<Icon name="settings" size={20} color={colors.textSecondary} />}
            onPress={() => router.push('/(tabs)/settings')}
          />
          <Button
            label={t('logOut')}
            variant="destructive"
            icon={<Icon name="logout" size={20} color="#FFFFFF" />}
            onPress={handleLogout}
          />
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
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
  profileGlow: {
    position: 'absolute',
    width: 300,
    height: 300,
    top: -50,
    left: '50%',
    marginLeft: -150,
    borderRadius: 999,
  },
});

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <View className="flex-row items-center py-3">
      <Icon name={icon} size={22} color={colors.textMuted} />
      <Text style={{ color: colors.textSecondary }} className="text-base ml-4 w-28">
        {label}
      </Text>
      <Text style={{ color: colors.text }} className="text-base flex-1 font-medium">
        {value}
      </Text>
    </View>
  );
}
