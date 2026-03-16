import { View, Text, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { Input, Button, Icon } from '@/src/components/ui';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import authService from '@/src/services/auth';
import { showErrorToast } from '@/src/lib/toast';

const forgotSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export default function ForgotPasswordScreen() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const { t } = useTranslation('auth');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotFormData) => {
    setLoading(true);
    try {
      await authService.forgotPassword(data.email);
      setSent(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : t('pleaseTryAgain');
      showErrorToast(t('error', { ns: 'common' }), message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll keyboard>
      <View className="flex-1 justify-center py-10">
        {/* Header */}
        <View className="items-center mb-8">
          <View
            style={{
              backgroundColor: isGlass
                ? isDark
                  ? 'rgba(14, 165, 233, 0.15)'
                  : 'rgba(14, 165, 233, 0.12)'
                : isDark
                  ? 'rgba(20, 184, 166, 0.2)'
                  : '#ccfbf1',
              borderColor: isGlass
                ? isDark
                  ? 'rgba(14, 165, 233, 0.3)'
                  : 'rgba(14, 165, 233, 0.25)'
                : isDark
                  ? 'rgba(20, 184, 166, 0.4)'
                  : '#99f6e4',
            }}
            className="w-16 h-16 rounded-full items-center justify-center mb-4 border-2"
          >
            <Icon name={sent ? 'mark-email-read' : 'lock-reset'} size={32} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text }} className="text-2xl font-bold mb-1">
            {sent ? t('checkYourEmail') : t('resetPassword')}
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm text-center px-4">
            {sent ? t('resetLinkSent') : t('enterEmailForReset')}
          </Text>
        </View>

        {!sent ? (
          <View style={{ backgroundColor: colors.surface }} className="rounded-2xl p-6">
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={t('emailAddress')}
                  icon="email"
                  placeholder={t('enterEmail')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  error={errors.email?.message}
                  editable={!loading}
                />
              )}
            />

            <Button
              label={t('sendResetLink')}
              loading={loading}
              onPress={handleSubmit(onSubmit)}
              icon={!loading ? <Icon name="send" size={20} color="#FFFFFF" /> : undefined}
            />
          </View>
        ) : (
          <View
            style={{
              backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : '#dcfce7',
              borderColor: isDark ? 'rgba(34, 197, 94, 0.3)' : '#86efac',
            }}
            className="border rounded-2xl p-6 items-center"
          >
            <Icon name="check-circle" size={48} color="#22C55E" />
            <Text
              style={{ color: isDark ? '#86efac' : '#15803d' }}
              className="text-sm text-center mt-3"
            >
              {t('resetConfirmation')}
            </Text>
          </View>
        )}

        {/* Back to login */}
        <View className="flex-row items-center justify-center mt-6">
          <Link href="/(auth)/login" asChild>
            <Pressable className="flex-row items-center">
              <Icon name="arrow-back" size={16} color={colors.primary} />
              <Text style={{ color: colors.primary }} className="text-sm font-semibold ml-1">
                {t('backToSignIn')}
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </Screen>
  );
}
