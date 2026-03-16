import { View, Text, Pressable, Linking, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Card, CardContent, Button, Switch, Separator, Icon } from '@/src/components/ui';
import { ScreenHeader } from '@/src/components/layout/ScreenHeader';
import type { IconName } from '@/src/components/ui/Icon';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { useLanguage } from '@/src/hooks/useLanguage';
import { useState } from 'react';
import Constants from 'expo-constants';
import { gradients, minimalGradients, lightGradients } from '@/src/constants/themes';

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const { config, designStyle, colorMode, setDesignStyle, setColorMode } = useDesignTheme();
  const { colors } = config;
  const { t } = useTranslation('tabs');
  const { t: tc } = useTranslation('common');
  const { currentLanguage, setLanguage } = useLanguage();
  const isDark = colorMode === 'dark';

  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);

  const handleLogout = () => {
    Alert.alert(t('logOut'), t('logoutConfirm'), [
      { text: tc('cancel'), style: 'cancel' },
      {
        text: t('logOut'),
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const isGlass = designStyle === 'glass';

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
      </View>

      {/* Header */}
      <ScreenHeader
        variant="title"
        title={t('settingsTitle', { defaultValue: 'Settings' })}
        subtitle={t('settingsSubtitle', { defaultValue: 'Manage your preferences' })}
      />

      <Animated.ScrollView
        entering={FadeInUp.duration(500).delay(100)}
        style={settingsStyles.scrollView}
        contentContainerStyle={settingsStyles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        <SectionHeader title={t('account')} />
        <Card className="mb-6">
          <CardContent>
            <SettingsRow icon="person" label={t('editProfile')} onPress={() => {}} showChevron />
            <Separator className="my-1" />
            <SettingsRow icon="lock" label={t('changePassword')} onPress={() => {}} showChevron />
            <Separator className="my-1" />
            <SettingsRow icon="security" label={t('privacy')} onPress={() => {}} showChevron />
          </CardContent>
        </Card>

        {/* Preferences Section */}
        <SectionHeader title={tc('preferences')} />
        <Card className="mb-6">
          <CardContent>
            {/* Design Style */}
            <View className="py-3">
              <View className="flex-row items-center mb-3">
                <Icon name="palette" size={22} color={colors.textMuted} />
                <Text style={{ color: colors.text }} className="text-base ml-4 flex-1 font-medium">
                  Design Style
                </Text>
              </View>
              <View className="flex-row gap-2 ml-10">
                <OptionButton
                  label="Minimal"
                  selected={designStyle === 'minimal'}
                  onPress={() => setDesignStyle('minimal')}
                />
                <OptionButton
                  label="Glass"
                  selected={designStyle === 'glass'}
                  onPress={() => setDesignStyle('glass')}
                />
              </View>
            </View>

            <Separator className="my-1" />

            {/* Color Mode */}
            <View className="py-3">
              <View className="flex-row items-center mb-3">
                <Icon
                  name={isDark ? 'dark-mode' : 'light-mode'}
                  size={22}
                  color={colors.textMuted}
                />
                <Text style={{ color: colors.text }} className="text-base ml-4 flex-1 font-medium">
                  {tc('theme')}
                </Text>
              </View>
              <View className="flex-row gap-2 ml-10">
                <OptionButton
                  label={tc('light')}
                  selected={colorMode === 'light'}
                  onPress={() => setColorMode('light')}
                />
                <OptionButton
                  label={tc('dark')}
                  selected={colorMode === 'dark'}
                  onPress={() => setColorMode('dark')}
                />
              </View>
            </View>

            <Separator className="my-1" />

            {/* Language */}
            <View className="py-3">
              <View className="flex-row items-center mb-3">
                <Icon name="language" size={22} color={colors.textMuted} />
                <Text style={{ color: colors.text }} className="text-base ml-4 flex-1 font-medium">
                  {tc('language')}
                </Text>
              </View>
              <View className="flex-row gap-2 ml-10">
                <OptionButton
                  label={tc('english')}
                  selected={currentLanguage === 'en'}
                  onPress={() => setLanguage('en')}
                />
                <OptionButton
                  label={tc('spanish')}
                  selected={currentLanguage === 'es'}
                  onPress={() => setLanguage('es')}
                />
              </View>
            </View>
          </CardContent>
        </Card>

        {/* Notifications Section */}
        <SectionHeader title={t('notifications')} />
        <Card className="mb-6">
          <CardContent>
            <SettingsRow
              icon="notifications"
              label={t('pushNotifications')}
              rightElement={<Switch value={pushEnabled} onValueChange={setPushEnabled} />}
            />
            <Separator className="my-1" />
            <SettingsRow
              icon="email"
              label={t('emailNotifications')}
              rightElement={<Switch value={emailEnabled} onValueChange={setEmailEnabled} />}
            />
          </CardContent>
        </Card>

        {/* Support Section */}
        <SectionHeader title={t('support')} />
        <Card className="mb-6">
          <CardContent>
            <SettingsRow
              icon="help"
              label={t('helpCenter')}
              onPress={() => Linking.openURL('https://github.com')}
              showChevron
            />
            <Separator className="my-1" />
            <SettingsRow
              icon="bug-report"
              label={t('reportBug')}
              onPress={() => Linking.openURL('https://github.com/issues')}
              showChevron
            />
            <Separator className="my-1" />
            <SettingsRow
              icon="description"
              label={t('termsOfService')}
              onPress={() => {}}
              showChevron
            />
            <Separator className="my-1" />
            <SettingsRow
              icon="privacy-tip"
              label={t('privacyPolicy')}
              onPress={() => {}}
              showChevron
            />
          </CardContent>
        </Card>

        {/* About Section */}
        <SectionHeader title={t('about')} />
        <Card className="mb-6">
          <CardContent>
            <SettingsRow icon="info" label={t('appVersion')} value={appVersion} />
            <Separator className="my-1" />
            <SettingsRow icon="code" label={t('buildNumber')} value="1" />
            <Separator className="my-1" />
            <SettingsRow icon="star" label={t('rateApp')} onPress={() => {}} showChevron />
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <View className="gap-4 mb-8">
          <Button
            label={t('logOut')}
            variant="outline"
            icon={<Icon name="logout" size={20} color={colors.textSecondary} />}
            onPress={handleLogout}
          />
          <Button
            label={t('deleteAccount')}
            variant="destructive"
            icon={<Icon name="delete-forever" size={20} color="#FFFFFF" />}
            onPress={() =>
              Alert.alert(t('deleteAccount'), t('deleteAccountConfirm'), [
                { text: tc('cancel'), style: 'cancel' },
              ])
            }
          />
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const settingsStyles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
});

function SectionHeader({ title }: { title: string }) {
  const { config } = useDesignTheme();

  return (
    <Text
      style={{ color: config.colors.textMuted }}
      className="text-xs font-semibold uppercase tracking-wide mb-3 ml-1"
    >
      {title}
    </Text>
  );
}

function SettingsRow({
  icon,
  label,
  value,
  onPress,
  showChevron,
  rightElement,
}: {
  icon: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  rightElement?: React.ReactNode;
}) {
  const { config } = useDesignTheme();
  const { colors } = config;

  const content = (
    <View className="flex-row items-center py-3">
      <Icon name={icon} size={22} color={colors.textMuted} />
      <Text style={{ color: colors.text }} className="text-base ml-4 flex-1 font-medium">
        {label}
      </Text>
      {value && (
        <Text style={{ color: colors.textSecondary }} className="text-base mr-2">
          {value}
        </Text>
      )}
      {rightElement}
      {showChevron && <Icon name="chevron-right" size={22} color={colors.textMuted} />}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} className="active:opacity-70">
        {content}
      </Pressable>
    );
  }

  return content;
}

function OptionButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <Pressable
      onPress={onPress}
      style={{
        backgroundColor: selected ? colors.primary : colors.surface,
        borderWidth: selected ? 0 : 1,
        borderColor: colors.border,
      }}
      className="px-4 py-2.5 rounded-xl"
    >
      <Text
        style={{ color: selected ? colors.textInverse : colors.text }}
        className="text-sm font-semibold"
      >
        {label}
      </Text>
    </Pressable>
  );
}
