import { Stack, useSegments, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { QueryClientProvider } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../global.css';
import '@/src/lib/i18n';
import useAuth, { initializeAuth } from '@/src/hooks/useAuth';
import { initializeTheme } from '@/src/hooks/useTheme';
import { initializeStorage } from '@/src/lib/storage';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { Loading, NetworkBanner, ToastProvider } from '@/src/components/ui';
import { queryClient } from '@/src/lib/query-client';
import useDesignTheme from '@/src/hooks/useDesignTheme';

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const { config } = useDesignTheme();
  const { colors } = config;
  const isDark = config.isDark;
  const { t } = useTranslation();
  const [storageReady, setStorageReady] = useState(false);

  // Load custom fonts — add your font files to assets/fonts/ and register them here
  const [fontsLoaded] = useFonts({
    // Example: Uncomment and add your font files
    // 'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
    // 'Inter-Bold': require('../assets/fonts/Inter-Bold.ttf'),
  });

  useEffect(() => {
    async function init() {
      await initializeStorage();
      initializeTheme();
      initializeAuth();
      setStorageReady(true);
    }
    init();
  }, []);

  useEffect(() => {
    if (!isLoading && storageReady && fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [isLoading, storageReady, fontsLoaded]);

  // Handle auth-based navigation
  useEffect(() => {
    if (isLoading || !storageReady || !fontsLoaded) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, isLoading, storageReady, segments, router]);

  if (isLoading || !storageReady || !fontsLoaded) {
    return <Loading fullScreen message={t('loading')} />;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NetworkBanner />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="alert/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="work-order/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="site/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="device/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="zone" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="notifications" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="create-work-order" options={{ headerShown: false, animation: 'slide_from_bottom', presentation: 'modal' }} />
        <Stack.Screen name="+not-found" options={{ title: t('notFound') }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <RootLayoutNav />
          </ToastProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
