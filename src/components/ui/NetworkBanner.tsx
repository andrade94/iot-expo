import { Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useNetworkStatus } from '@/src/hooks/useNetworkStatus';
import { useEffect } from 'react';
import { Icon } from './Icon';

export function NetworkBanner() {
  const { isConnected } = useNetworkStatus();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const slideAnim = useSharedValue(-100);

  useEffect(() => {
    if (isConnected === false) {
      // Slide in
      slideAnim.value = withSpring(0, { damping: 8, stiffness: 50 });
    } else {
      // Slide out
      slideAnim.value = withTiming(-100, { duration: 200 });
    }
  }, [isConnected, slideAnim]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: slideAnim.value }],
  }));

  // Always render but animate position
  if (isConnected !== false) return null;

  return (
    <Animated.View
      style={[
        {
          paddingTop: insets.top,
        },
        animatedStyle,
      ]}
      className="bg-red-600 px-4 pb-2 flex-row items-center justify-center absolute top-0 left-0 right-0 z-50"
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
    >
      <Icon name="wifi-off" size={16} color="#FFFFFF" />
      <Text className="text-white text-sm font-semibold ml-2">{t('noInternet')}</Text>
    </Animated.View>
  );
}
