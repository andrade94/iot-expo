import React, { useCallback, useMemo, useRef, forwardRef, useImperativeHandle } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import BottomSheetLib, {
  BottomSheetBackdrop,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
  type BottomSheetBackgroundProps,
} from '@gorhom/bottom-sheet';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';

export interface GestureBottomSheetProps {
  children: React.ReactNode;
  title?: string;
  snapPoints?: (string | number)[];
  enableDynamicSizing?: boolean;
  showHandle?: boolean;
  showCloseButton?: boolean;
  onClose?: () => void;
  scrollable?: boolean;
  enablePanDownToClose?: boolean;
}

export interface GestureBottomSheetRef {
  expand: () => void;
  collapse: () => void;
  close: () => void;
  snapToIndex: (index: number) => void;
}

export const GestureBottomSheet = forwardRef<GestureBottomSheetRef, GestureBottomSheetProps>(
  function GestureBottomSheet(
    {
      children,
      title,
      snapPoints: snapPointsProp,
      enableDynamicSizing = true,
      showHandle = true,
      showCloseButton = false,
      onClose,
      scrollable = false,
      enablePanDownToClose = true,
    },
    ref,
  ) {
    const { config } = useDesignTheme();
    const { colors, spacing } = config;
    const isGlass = config.style === 'glass';
    const isDark = config.isDark;
    const bottomSheetRef = useRef<BottomSheetLib>(null);

    const snapPoints = useMemo(() => snapPointsProp ?? ['25%', '50%', '85%'], [snapPointsProp]);

    useImperativeHandle(ref, () => ({
      expand: () => bottomSheetRef.current?.expand(),
      collapse: () => bottomSheetRef.current?.collapse(),
      close: () => bottomSheetRef.current?.close(),
      snapToIndex: (index: number) => bottomSheetRef.current?.snapToIndex(index),
    }));

    const handleSheetChanges = useCallback(
      (index: number) => {
        if (index === -1) {
          onClose?.();
        }
      },
      [onClose],
    );

    const handleClose = useCallback(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      bottomSheetRef.current?.close();
    }, []);

    // Custom backdrop
    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={isDark ? 0.7 : 0.5}
          pressBehavior="close"
        />
      ),
      [isDark],
    );

    // Theme colors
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

    // Custom handle
    const renderHandle = useCallback(() => {
      if (!showHandle) return null;
      return (
        <View style={styles.handleContainer}>
          <View style={[styles.handle, { backgroundColor: handleColor }]} />
        </View>
      );
    }, [showHandle, handleColor]);

    // Custom background
    const renderBackground = useCallback(
      (props: BottomSheetBackgroundProps) => (
        <View
          style={[
            props.style,
            {
              backgroundColor: bgColor,
              borderTopLeftRadius: spacing.cardRadius + 8,
              borderTopRightRadius: spacing.cardRadius + 8,
              borderColor,
              borderWidth: 1,
              borderBottomWidth: 0,
              overflow: 'hidden',
            },
          ]}
        >
          {isGlass && (
            <>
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
              <LinearGradient
                colors={
                  isDark
                    ? ['rgba(255,255,255,0.08)', 'transparent']
                    : ['rgba(255,255,255,0.6)', 'transparent']
                }
                style={styles.backgroundGlow}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              />
            </>
          )}
        </View>
      ),
      [bgColor, borderColor, isGlass, isDark, spacing],
    );

    const ContentWrapper = scrollable ? BottomSheetScrollView : BottomSheetView;

    return (
      <BottomSheetLib
        ref={bottomSheetRef}
        snapPoints={enableDynamicSizing ? undefined : snapPoints}
        enableDynamicSizing={enableDynamicSizing}
        enablePanDownToClose={enablePanDownToClose}
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        handleComponent={renderHandle}
        backgroundComponent={renderBackground}
        style={styles.sheet}
        index={-1}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <View
            style={[
              styles.header,
              {
                borderBottomColor: borderColor,
                borderBottomWidth: 1,
              },
            ]}
          >
            {title && (
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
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

        {/* Content */}
        <ContentWrapper style={styles.content}>{children}</ContentWrapper>
      </BottomSheetLib>
    );
  },
);

const styles = StyleSheet.create({
  sheet: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 16,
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
  backgroundGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
});
