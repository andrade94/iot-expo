import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal as RNModal,
  Pressable,
  Dimensions,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon, type IconName } from './Icon';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

export interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'full';
}

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showHandle?: boolean;
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  height?: 'auto' | 'half' | 'full';
  scrollable?: boolean;
}

// Center Modal Component — Reanimated native-thread animations
export function Modal({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  closeOnBackdrop = true,
  size = 'md',
}: ModalProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const backdropOpacity = useSharedValue(0);
  const scale = useSharedValue(0.9);
  const opacity = useSharedValue(0);

  // Get modal width based on size
  const getModalWidth = () => {
    switch (size) {
      case 'sm':
        return Math.min(320, SCREEN_WIDTH - 48);
      case 'md':
        return Math.min(400, SCREEN_WIDTH - 32);
      case 'lg':
        return Math.min(500, SCREEN_WIDTH - 24);
      case 'full':
        return SCREEN_WIDTH - 16;
      default:
        return Math.min(400, SCREEN_WIDTH - 32);
    }
  };

  useEffect(() => {
    if (visible) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      backdropOpacity.value = withTiming(1, { duration: 200 });
      scale.value = withSpring(1, { damping: 18, stiffness: 160, mass: 0.7 });
      opacity.value = withTiming(1, { duration: 200 });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 150 });
      scale.value = withTiming(0.9, { duration: 150 });
      opacity.value = withTiming(0, { duration: 150 });
    }
  }, [visible]);

  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  }, [onClose]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const modalAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  // Background colors
  const bgColor = isGlass
    ? isDark
      ? 'rgba(15, 23, 42, 0.95)'
      : 'rgba(255, 255, 255, 0.95)'
    : isDark
      ? colors.surface
      : '#ffffff';

  const borderColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.12)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  const backdropColor = isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)';

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={process.env.EXPO_OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        {/* Backdrop */}
        <Animated.View style={[StyleSheet.absoluteFill, backdropAnimatedStyle]}>
          {isGlass ? (
            <BlurView
              intensity={isDark ? 30 : 40}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor }]} />
          )}
          {closeOnBackdrop && <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />}
        </Animated.View>

        {/* Modal Content */}
        <Animated.View
          style={[
            styles.modal,
            {
              width: getModalWidth(),
              backgroundColor: isGlass ? 'transparent' : bgColor,
              borderColor,
              borderWidth: 1,
              borderRadius: spacing.cardRadius + 4,
              shadowColor: isDark ? '#000' : '#1c1917',
              shadowOpacity: isDark ? 0.5 : 0.15,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: 12 },
              elevation: 16,
            },
            modalAnimatedStyle,
          ]}
        >
          {isGlass && (
            <BlurView
              intensity={isDark ? 50 : 70}
              tint={isDark ? 'dark' : 'light'}
              style={[StyleSheet.absoluteFill, { borderRadius: spacing.cardRadius + 4 }]}
            />
          )}

          {/* Header */}
          {(title || showCloseButton) && (
            <View
              style={[
                styles.modalHeader,
                {
                  borderBottomColor: borderColor,
                  borderBottomWidth: title ? 1 : 0,
                },
              ]}
            >
              {title && (
                <Text style={[styles.modalTitle, { color: colors.text }]} numberOfLines={1}>
                  {title}
                </Text>
              )}
              {showCloseButton && (
                <Pressable
                  onPress={handleClose}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.closeButton,
                    {
                      backgroundColor: pressed
                        ? isDark
                          ? 'rgba(255,255,255,0.1)'
                          : 'rgba(0,0,0,0.05)'
                        : 'transparent',
                    },
                  ]}
                >
                  <Icon name="close" size={20} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
          )}

          {/* Body */}
          <View style={styles.modalBody}>{children}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </RNModal>
  );
}

// Bottom Sheet Component — Reanimated native-thread animations
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  showHandle = true,
  showCloseButton = false,
  closeOnBackdrop = true,
  height = 'auto',
  scrollable = false,
}: BottomSheetProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;
  const insets = useSafeAreaInsets();

  const backdropOpacity = useSharedValue(0);
  const translateY = useSharedValue(SCREEN_HEIGHT);

  // Get sheet height based on prop
  const getSheetHeight = () => {
    switch (height) {
      case 'half':
        return SCREEN_HEIGHT * 0.5;
      case 'full':
        return SCREEN_HEIGHT - insets.top - 20;
      case 'auto':
      default:
        return undefined;
    }
  };

  const sheetHeight = getSheetHeight();

  useEffect(() => {
    if (visible) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      backdropOpacity.value = withTiming(1, { duration: 250 });
      translateY.value = withSpring(0, { damping: 20, stiffness: 140, mass: 0.8 });
    } else {
      backdropOpacity.value = withTiming(0, { duration: 150 });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
    }
  }, [visible]);

  const handleClose = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  }, [onClose]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Background colors
  const bgColor = isGlass
    ? isDark
      ? 'rgba(15, 23, 42, 0.98)'
      : 'rgba(255, 255, 255, 0.98)'
    : isDark
      ? colors.surface
      : '#ffffff';

  const borderColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.12)'
      : 'rgba(15,23,42,0.08)'
    : colors.border;

  const handleColor = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)';
  const backdropColor = isDark ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)';

  const ContentWrapper = scrollable ? ScrollView : View;
  const contentWrapperProps = scrollable
    ? {
        style: styles.sheetBody,
        contentContainerStyle: { paddingBottom: insets.bottom + 16 },
        showsVerticalScrollIndicator: false,
        bounces: true,
      }
    : { style: [styles.sheetBody, { paddingBottom: insets.bottom + 16 }] };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={styles.sheetContainer}>
        {/* Backdrop */}
        <Animated.View style={[StyleSheet.absoluteFill, backdropAnimatedStyle]}>
          {isGlass ? (
            <BlurView
              intensity={isDark ? 25 : 35}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: backdropColor }]} />
          )}
          {closeOnBackdrop && <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />}
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[
            styles.sheet,
            {
              height: sheetHeight,
              maxHeight: SCREEN_HEIGHT - insets.top - 40,
              backgroundColor: isGlass ? 'transparent' : bgColor,
              borderTopLeftRadius: spacing.cardRadius + 8,
              borderTopRightRadius: spacing.cardRadius + 8,
              borderColor,
              borderWidth: 1,
              borderBottomWidth: 0,
              shadowColor: isDark ? '#000' : '#1c1917',
              shadowOpacity: isDark ? 0.5 : 0.15,
              shadowRadius: 24,
              shadowOffset: { width: 0, height: -8 },
              elevation: 16,
            },
            sheetAnimatedStyle,
          ]}
        >
          {isGlass && (
            <BlurView
              intensity={isDark ? 60 : 80}
              tint={isDark ? 'dark' : 'light'}
              style={[
                StyleSheet.absoluteFill,
                {
                  borderTopLeftRadius: spacing.cardRadius + 8,
                  borderTopRightRadius: spacing.cardRadius + 8,
                },
              ]}
            />
          )}

          {/* Handle */}
          {showHandle && (
            <View style={styles.handleContainer}>
              <View style={[styles.handle, { backgroundColor: handleColor }]} />
            </View>
          )}

          {/* Header */}
          {(title || showCloseButton) && (
            <View
              style={[
                styles.sheetHeader,
                {
                  borderBottomColor: borderColor,
                  borderBottomWidth: 1,
                },
              ]}
            >
              {title && (
                <Text style={[styles.sheetTitle, { color: colors.text }]} numberOfLines={1}>
                  {title}
                </Text>
              )}
              {showCloseButton && (
                <Pressable
                  onPress={handleClose}
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.closeButton,
                    {
                      backgroundColor: pressed
                        ? isDark
                          ? 'rgba(255,255,255,0.1)'
                          : 'rgba(0,0,0,0.05)'
                        : 'transparent',
                    },
                  ]}
                >
                  <Icon name="close" size={20} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
          )}

          {/* Body */}
          <ContentWrapper {...contentWrapperProps}>{children}</ContentWrapper>
        </Animated.View>
      </View>
    </RNModal>
  );
}

// Action Sheet Component - List of actions in a bottom sheet
export interface ActionSheetAction {
  label: string;
  icon?: IconName;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  actions: ActionSheetAction[];
  showCancel?: boolean;
  cancelLabel?: string;
}

export function ActionSheet({
  visible,
  onClose,
  title,
  message,
  actions,
  showCancel = true,
  cancelLabel = 'Cancel',
}: ActionSheetProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isDark = config.isDark;
  const insets = useSafeAreaInsets();

  const handleAction = useCallback(
    (action: ActionSheetAction) => {
      if (action.disabled) return;
      Haptics.impactAsync(
        action.destructive ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light,
      );
      onClose();
      action.onPress();
    },
    [onClose],
  );

  const handleCancel = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  }, [onClose]);

  return (
    <BottomSheet visible={visible} onClose={onClose} showHandle={true} closeOnBackdrop={true}>
      {/* Title & Message */}
      {(title || message) && (
        <View style={styles.actionSheetHeader}>
          {title && <Text style={[styles.actionSheetTitle, { color: colors.text }]}>{title}</Text>}
          {message && (
            <Text style={[styles.actionSheetMessage, { color: colors.textSecondary }]}>
              {message}
            </Text>
          )}
        </View>
      )}

      {/* Actions */}
      <View style={styles.actionsList}>
        {actions.map((action, index) => (
          <Pressable
            key={index}
            onPress={() => handleAction(action)}
            disabled={action.disabled}
            style={({ pressed }) => [
              styles.actionItem,
              {
                backgroundColor: pressed
                  ? isDark
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(0,0,0,0.03)'
                  : 'transparent',
                opacity: action.disabled ? 0.5 : 1,
              },
            ]}
          >
            {action.icon && (
              <Icon
                name={action.icon}
                size={22}
                color={action.destructive ? colors.error : colors.text}
                style={styles.actionIcon}
              />
            )}
            <Text
              style={[
                styles.actionLabel,
                {
                  color: action.destructive ? colors.error : colors.text,
                },
              ]}
            >
              {action.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Cancel Button */}
      {showCancel && (
        <View style={[styles.cancelContainer, { paddingBottom: insets.bottom + 8 }]}>
          <Pressable
            onPress={handleCancel}
            style={({ pressed }) => [
              styles.cancelButton,
              {
                backgroundColor: pressed
                  ? isDark
                    ? 'rgba(255,255,255,0.1)'
                    : 'rgba(0,0,0,0.05)'
                  : isDark
                    ? 'rgba(255,255,255,0.05)'
                    : 'rgba(0,0,0,0.03)',
                borderRadius: spacing.buttonRadius,
              },
            ]}
          >
            <Text style={[styles.cancelLabel, { color: colors.primary }]}>{cancelLabel}</Text>
          </Pressable>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    overflow: 'hidden',
    maxHeight: SCREEN_HEIGHT * 0.85,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  modalBody: {
    padding: 20,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  // Bottom Sheet styles
  sheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    overflow: 'hidden',
    minHeight: 100,
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sheetTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  sheetBody: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },

  // Action Sheet styles
  actionSheetHeader: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    alignItems: 'center',
  },
  actionSheetTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  actionSheetMessage: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  actionsList: {
    paddingHorizontal: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  actionIcon: {
    marginRight: 12,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  cancelContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  cancelButton: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
