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
import { minimalGradients } from '@/src/constants/themes';
import { getPrimaryRole } from '@/src/types/astrea';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { config, colorMode, toggleColorMode } = useDesignTheme();
  const { colors } = config;
  const { t } = useTranslation('tabs');
  const { t: tc } = useTranslation('common');
  const isDark = colorMode === 'dark';
  const { currentLanguage, toggleLanguage } = useLanguage();

  const astreaUser = user as Record<string, unknown> | null;
  const roles = (astreaUser?.roles as string[]) ?? [];
  const role = getPrimaryRole(roles);
  const orgName = (astreaUser?.organization as Record<string, string> | undefined)?.name;

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const roleLabel: Record<string, string> = {
    super_admin: 'Super Admin',
    org_admin: 'Org Admin',
    site_manager: 'Site Manager',
    site_viewer: 'Site Viewer',
    technician: 'Technician',
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient
          colors={isDark ? [...minimalGradients.backgroundDark] : [...minimalGradients.background]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <ScreenHeader variant="profile" userName={user?.name} subtitle={user?.email} />

      <Animated.ScrollView
        entering={FadeInUp.duration(500).delay(100)}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Role & Organization */}
        <Card className="mb-5">
          <CardContent>
            <Text style={{ color: colors.textMuted }} className="text-xs font-semibold uppercase tracking-wide mb-4">
              Role & Organization
            </Text>
            <InfoRow icon="badge" label="Role" value={roleLabel[role] ?? role} colors={colors} />
            <Separator className="my-2" />
            <InfoRow icon="business" label="Organization" value={orgName ?? '—'} colors={colors} />
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="mb-5">
          <CardContent>
            <Text style={{ color: colors.textMuted }} className="text-xs font-semibold uppercase tracking-wide mb-4">
              {tc('preferences')}
            </Text>

            <Pressable onPress={toggleColorMode} className="flex-row items-center py-3">
              <Icon name={isDark ? 'dark-mode' : 'light-mode'} size={22} color={colors.textMuted} />
              <Text style={{ color: colors.textSecondary }} className="text-base ml-4 w-28">{tc('theme')}</Text>
              <Text style={{ color: colors.text }} className="text-base flex-1 font-medium">
                {isDark ? tc('dark') : tc('light')}
              </Text>
              <Icon name="chevron-right" size={22} color={colors.textMuted} />
            </Pressable>

            <Separator className="my-2" />

            <Pressable onPress={toggleLanguage} className="flex-row items-center py-3">
              <Icon name="language" size={22} color={colors.textMuted} />
              <Text style={{ color: colors.textSecondary }} className="text-base ml-4 w-28">{tc('language')}</Text>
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
            <Text style={{ color: colors.textMuted }} className="text-xs font-semibold uppercase tracking-wide mb-4">
              {t('accountInfo')}
            </Text>
            <InfoRow icon="person" label={t('fullName')} value={user?.name ?? '—'} colors={colors} />
            <Separator className="my-2" />
            <InfoRow icon="email" label={t('email')} value={user?.email ?? '—'} colors={colors} />
            <Separator className="my-2" />
            <InfoRow icon="verified" label={t('verified')} value={user?.email_verified_at ? t('yes') : t('no')} colors={colors} />
          </CardContent>
        </Card>

        {/* Actions */}
        <View className="gap-4">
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

function InfoRow({ icon, label, value, colors }: { icon: IconName; label: string; value: string; colors: Record<string, string> }) {
  return (
    <View className="flex-row items-center py-3">
      <Icon name={icon} size={22} color={colors.textMuted} />
      <Text style={{ color: colors.textSecondary }} className="text-base ml-4 w-28">{label}</Text>
      <Text style={{ color: colors.text }} className="text-base flex-1 font-medium">{value}</Text>
    </View>
  );
}
