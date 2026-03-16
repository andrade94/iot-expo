import { View, Text, Pressable } from 'react-native';
import { useRouter, Link, Redirect } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { Input, Button, Separator, Icon } from '@/src/components/ui';
import useAuth from '@/src/hooks/useAuth';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { showErrorToast } from '@/src/lib/toast';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user, login } = useAuth();
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const { t } = useTranslation('auth');

  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: __DEV__ ? 'demo@example.com' : '',
      password: __DEV__ ? 'password' : '',
    },
  });

  if (user) {
    return <Redirect href="/(tabs)" />;
  }

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      router.replace('/(tabs)');
    } catch (error: any) {
      showErrorToast(t('loginFailed'), error.message || t('checkCredentials'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll keyboard>
      <View className="flex-1 justify-center py-10">
        {/* Branding */}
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
            <Icon name="phone-android" size={32} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text }} className="text-2xl font-bold mb-1">
            {t('welcomeBack')}
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm">
            {t('signInToContinue')}
          </Text>
        </View>

        {/* Login Card */}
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

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('password')}
                icon="lock"
                placeholder={t('enterPassword')}
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.password?.message}
                editable={!loading}
              />
            )}
          />

          <Button
            label={t('signIn')}
            loading={loading}
            onPress={handleSubmit(onSubmit)}
            className="mt-2"
            icon={!loading ? <Icon name="login" size={20} color="#FFFFFF" /> : undefined}
          />

          <Link href="/(auth)/forgot-password" asChild>
            <Pressable className="items-center py-3 mt-2">
              <Text style={{ color: colors.primary }} className="text-sm font-medium">
                {t('forgotPassword')}
              </Text>
            </Pressable>
          </Link>
        </View>

        <Separator className="my-6" />

        {/* Register CTA */}
        <View className="flex-row items-center justify-center">
          <Text style={{ color: colors.textSecondary }} className="text-sm">
            {t('noAccount') + ' '}
          </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <Text style={{ color: colors.primary }} className="text-sm font-semibold">
                {t('signUp')}
              </Text>
            </Pressable>
          </Link>
        </View>

        {/* Dev Tools */}
        {__DEV__ && (
          <View
            style={{
              backgroundColor: isDark ? 'rgba(245, 158, 11, 0.1)' : '#fef3c7',
              borderColor: isDark ? 'rgba(245, 158, 11, 0.3)' : '#fcd34d',
            }}
            className="border rounded-xl p-4 mt-6"
          >
            <View className="flex-row items-center mb-3">
              <Icon name="developer-mode" size={16} color="#F59E0B" />
              <Text
                style={{ color: isDark ? '#fcd34d' : '#b45309' }}
                className="text-xs font-semibold ml-2"
              >
                {t('developmentMode')}
              </Text>
            </View>
            <Text
              style={{ color: isDark ? '#fde68a' : '#d97706' }}
              className="text-xs text-center mb-3"
            >
              {t('apiLabel')}: {process.env.EXPO_PUBLIC_API_URL || 'Not configured'}
            </Text>
            <Button
              label={t('fillDemoCredentials')}
              variant="ghost"
              size="sm"
              icon={<Icon name="person" size={14} color="#F59E0B" />}
              textClassName="text-amber-600"
              onPress={() => {
                setValue('email', 'demo@example.com');
                setValue('password', 'password');
              }}
            />
          </View>
        )}
      </View>
    </Screen>
  );
}
