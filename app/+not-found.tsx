import { View, Text } from 'react-native';
import { Link, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Button, Icon } from '@/src/components/ui';
import useDesignTheme from '@/src/hooks/useDesignTheme';

export default function NotFoundScreen() {
  const { t } = useTranslation();
  const { config } = useDesignTheme();
  const { colors } = config;

  return (
    <>
      <Stack.Screen options={{ title: t('notFound') }} />
      <View
        style={{ backgroundColor: colors.background }}
        className="flex-1 items-center justify-center p-5"
      >
        <Icon name="error" size={64} color="#EF4444" />
        <Text style={{ color: colors.text }} className="text-4xl font-bold mt-4 mb-2">
          {t('404')}
        </Text>
        <Text style={{ color: colors.textSecondary }} className="text-base text-center mb-8">
          {t('pageNotFound')}
        </Text>
        <Link href="/(tabs)" asChild>
          <Button label={t('goHome')} />
        </Link>
      </View>
    </>
  );
}
