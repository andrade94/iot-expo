import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';
import { registerInAppToast } from '@/src/lib/toast';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = 60;

// Toast types
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastConfig {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onPress: () => void;
  };
}

interface ToastContextType {
  show: (config: Omit<ToastConfig, 'id'>) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

// Toast icon mapping
const TOAST_ICONS: Record<ToastType, IconName> = {
  success: 'check-circle',
  error: 'error',
  warning: 'warning',
  info: 'info',
};

// Individual Toast component with Reanimated + Gesture API swipe-to-dismiss
function ToastItem({ toast, onDismiss }: { toast: ToastConfig; onDismiss: (id: string) => void }) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const insets = useSafeAreaInsets();

  const translateY = useSharedValue(-100);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);
  const progressWidth = useSharedValue(100);

  // Get colors based on toast type
  const getTypeColors = () => {
    switch (toast.type) {
      case 'success':
        return { icon: colors.success, bg: colors.successLight };
      case 'error':
        return { icon: colors.error, bg: colors.errorLight };
      case 'warning':
        return { icon: colors.warning, bg: colors.warningLight };
      case 'info':
      default:
        return { icon: colors.primary, bg: colors.primaryLight };
    }
  };

  const typeColors = getTypeColors();
  const duration = toast.duration ?? 4000;

  const dismiss = useCallback(() => {
    onDismiss(toast.id);
  }, [toast.id, onDismiss]);

  const handleDismissAnimation = useCallback(() => {
    translateY.value = withTiming(-100, { duration: 200 });
    opacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(dismiss)();
    });
  }, [dismiss]);

  useEffect(() => {
    // Enter animation
    translateY.value = withSpring(0, { damping: 18, stiffness: 160, mass: 0.7 });
    opacity.value = withTiming(1, { duration: 200 });
    scale.value = withSpring(1, { damping: 14, stiffness: 180 });

    // Progress bar countdown
    progressWidth.value = withTiming(0, { duration });

    // Auto dismiss
    const timer = setTimeout(() => {
      handleDismissAnimation();
    }, duration);

    return () => clearTimeout(timer);
  }, []);

  // Swipe-to-dismiss using new Gesture API (Reanimated v4 compatible)
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      // Allow horizontal swipe
      translateX.value = event.translationX;
      // Allow upward swipe
      if (event.translationY < 0) {
        translateY.value = event.translationY;
      }
      // Fade out based on distance
      const distance = Math.max(Math.abs(event.translationX), Math.abs(event.translationY));
      opacity.value = interpolate(
        distance,
        [0, SWIPE_THRESHOLD * 2],
        [1, 0.3],
        Extrapolation.CLAMP,
      );
    })
    .onEnd((event) => {
      const shouldDismissX = Math.abs(event.translationX) > SWIPE_THRESHOLD;
      const shouldDismissY = event.translationY < -SWIPE_THRESHOLD;

      if (shouldDismissX || shouldDismissY) {
        // Dismiss with velocity
        if (shouldDismissX) {
          translateX.value = withTiming(event.translationX > 0 ? SCREEN_WIDTH : -SCREEN_WIDTH, {
            duration: 200,
          });
        } else {
          translateY.value = withTiming(-200, { duration: 200 });
        }
        opacity.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(dismiss)();
        });
      } else {
        // Snap back
        translateX.value = withSpring(0, { damping: 15, stiffness: 200 });
        translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
        opacity.value = withTiming(1, { duration: 150 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%` as `${number}%`,
  }));

  // Background colors
  const bgColor = isGlass
    ? isDark
      ? 'rgba(15, 23, 42, 0.9)'
      : 'rgba(255, 255, 255, 0.9)'
    : isDark
      ? colors.surface
      : '#ffffff';

  const borderColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.12)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.toast,
          {
            marginTop: insets.top + 8,
            backgroundColor: isGlass ? 'transparent' : bgColor,
            borderColor,
            borderWidth: 1,
            borderRadius: spacing.cardRadius,
            shadowColor: isDark ? '#000' : '#1c1917',
            shadowOpacity: isDark ? 0.4 : 0.1,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          },
          animatedStyle,
        ]}
      >
        {isGlass && (
          <BlurView
            intensity={isDark ? 40 : 60}
            tint={isDark ? 'dark' : 'light'}
            style={[StyleSheet.absoluteFill, { borderRadius: spacing.cardRadius }]}
          />
        )}

        {/* Colored accent line */}
        <View
          style={[
            styles.accentLine,
            { backgroundColor: typeColors.icon, borderTopLeftRadius: spacing.cardRadius },
          ]}
        />

        <View style={styles.content}>
          {/* Icon */}
          <View style={[styles.iconContainer, { backgroundColor: typeColors.bg }]}>
            <Icon name={TOAST_ICONS[toast.type]} size={20} color={typeColors.icon} />
          </View>

          {/* Text */}
          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {toast.title}
            </Text>
            {toast.message && (
              <Text style={[styles.message, { color: colors.textSecondary }]} numberOfLines={2}>
                {toast.message}
              </Text>
            )}
          </View>

          {/* Action or dismiss */}
          {toast.action ? (
            <Pressable
              onPress={() => {
                toast.action?.onPress();
                handleDismissAnimation();
              }}
              style={({ pressed }) => [styles.actionButton, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Text style={[styles.actionText, { color: colors.primary }]}>
                {toast.action.label}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={handleDismissAnimation}
              hitSlop={8}
              style={({ pressed }) => [
                styles.dismissButton,
                {
                  backgroundColor: pressed
                    ? isDark
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(0,0,0,0.05)'
                    : 'transparent',
                },
              ]}
            >
              <Icon name="close" size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>

        {/* Auto-dismiss progress bar */}
        <View
          style={[
            styles.progressTrack,
            {
              backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
            },
          ]}
        >
          <Animated.View
            style={[styles.progressBar, { backgroundColor: typeColors.icon }, progressStyle]}
          />
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

// Toast Provider
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastConfig[]>([]);

  const show = useCallback((config: Omit<ToastConfig, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts((prev) => [...prev, { ...config, id }]);

    // Haptic feedback based on type
    switch (config.type) {
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'warning':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;
      default:
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const success = useCallback(
    (title: string, message?: string) => show({ type: 'success', title, message }),
    [show],
  );

  const error = useCallback(
    (title: string, message?: string) => show({ type: 'error', title, message }),
    [show],
  );

  const warning = useCallback(
    (title: string, message?: string) => show({ type: 'warning', title, message }),
    [show],
  );

  const info = useCallback(
    (title: string, message?: string) => show({ type: 'info', title, message }),
    [show],
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  // Register in-app toast so showToast/showErrorToast work in Expo Go
  useEffect(() => {
    registerInAppToast({ success, error, warning, info });
  }, [success, error, warning, info]);

  return (
    <ToastContext.Provider value={{ show, success, error, warning, info, dismiss, dismissAll }}>
      {children}
      <View style={styles.container} pointerEvents="box-none">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}

// Hook to use toast
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
  },
  toast: {
    width: SCREEN_WIDTH - 32,
    maxWidth: 400,
    overflow: 'hidden',
  },
  accentLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 4,
    height: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingLeft: 20,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  message: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dismissButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  progressBar: {
    height: '100%',
    borderRadius: 1,
  },
});
