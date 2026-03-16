import { View, Text, Pressable } from 'react-native';
import { Link , useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/src/components/layout/Screen';
import { Input, Button, Icon } from '@/src/components/ui';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import useAuth from '@/src/hooks/useAuth';
import { showErrorToast } from '@/src/lib/toast';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const [loading, setLoading] = useState(false);
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const { t } = useTranslation('auth');
  const { register } = useAuth();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', password_confirmation: '' },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await register(data);
      router.replace('/(tabs)');
    } catch (error) {
      const message = error instanceof Error ? error.message : t('pleaseTryAgain');
      showErrorToast(t('registrationFailed'), message);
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
            <Icon name="person-add" size={32} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text }} className="text-2xl font-bold mb-1">
            {t('createAccount')}
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm">
            {t('signUpToGetStarted')}
          </Text>
        </View>

        {/* Form */}
        <View style={{ backgroundColor: colors.surface }} className="rounded-2xl p-6">
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('fullName')}
                icon="person"
                placeholder={t('enterFullName')}
                autoCapitalize="words"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.name?.message}
                editable={!loading}
              />
            )}
          />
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
                placeholder={t('createPassword')}
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.password?.message}
                editable={!loading}
              />
            )}
          />
          <Controller
            control={control}
            name="password_confirmation"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={t('confirmPassword')}
                icon="lock-outline"
                placeholder={t('confirmYourPassword')}
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                error={errors.password_confirmation?.message}
                editable={!loading}
              />
            )}
          />

          <Button
            label={t('createAccount')}
            loading={loading}
            onPress={handleSubmit(onSubmit)}
            className="mt-2"
            icon={!loading ? <Icon name="person-add" size={20} color="#FFFFFF" /> : undefined}
          />
        </View>

        {/* Footer */}
        <View className="flex-row items-center justify-center mt-6">
          <Text style={{ color: colors.textSecondary }} className="text-sm">
            {t('alreadyHaveAccount') + ' '}
          </Text>
          <Link href="/(auth)/login" asChild>
            <Pressable>
              <Text style={{ color: colors.primary }} className="text-sm font-semibold">
                {t('signIn')}
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    </Screen>
  );
}
