import { useState, useCallback } from 'react';
import {
  View,
  Image,
  ImageProps,
  StyleSheet,
  ActivityIndicator,
  Text,
  type AccessibilityProps,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';

export interface OptimizedImageProps extends Omit<ImageProps, 'source'>, AccessibilityProps {
  uri: string;
  fallbackUri?: string;
  placeholder?: 'blur' | 'skeleton' | 'icon' | 'none';
  showLoader?: boolean;
  aspectRatio?: number;
  borderRadius?: number;
}

export function OptimizedImage({
  uri,
  fallbackUri,
  placeholder = 'skeleton',
  showLoader = true,
  aspectRatio,
  borderRadius = 0,
  style,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole,
  accessible,
  ...props
}: OptimizedImageProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fadeAnim = useSharedValue(0);

  const fadeAnimatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
  }));

  const handleLoad = useCallback(() => {
    setLoading(false);
    fadeAnim.value = withTiming(1, { duration: 300 });
  }, [fadeAnim]);

  const handleError = useCallback(() => {
    setLoading(false);
    setError(true);
  }, []);

  const placeholderBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(15,23,42,0.05)'
    : isDark
      ? colors.surface
      : '#f5f5f5';

  const currentUri = error && fallbackUri ? fallbackUri : uri;

  const renderPlaceholder = () => {
    if (!loading && !error) return null;

    switch (placeholder) {
      case 'skeleton':
        return (
          <View style={[styles.placeholder, { backgroundColor: placeholderBg, borderRadius }]}>
            {showLoader && loading && <ActivityIndicator size="small" color={colors.textMuted} />}
          </View>
        );
      case 'icon':
        return (
          <View
            style={[
              styles.placeholder,
              styles.iconPlaceholder,
              { backgroundColor: placeholderBg, borderRadius },
            ]}
          >
            {/* broken-image is a valid MaterialIcons name not in the SF Symbol mapping; Icon falls back to MaterialIcons */}
            <Icon name={error ? 'broken-image' : 'image'} size={32} color={colors.textMuted} />
          </View>
        );
      case 'blur':
        return (
          <View style={[styles.placeholder, { backgroundColor: placeholderBg, borderRadius }]} />
        );
      default:
        return null;
    }
  };

  return (
    <View
      style={[styles.container, aspectRatio ? { aspectRatio } : undefined, style]}
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole={accessibilityRole}
    >
      {renderPlaceholder()}
      {!error && (
        <Animated.Image
          source={{ uri: currentUri }}
          style={[styles.image, { borderRadius }, fadeAnimatedStyle]}
          onLoad={handleLoad}
          onError={handleError}
          {...props}
        />
      )}
    </View>
  );
}

// Thumbnail variant with fixed size
export interface ThumbnailProps {
  uri: string;
  size?: number;
  borderRadius?: number;
}

export function Thumbnail({ uri, size = 60, borderRadius = 8 }: ThumbnailProps) {
  return (
    <OptimizedImage
      uri={uri}
      style={{ width: size, height: size }}
      borderRadius={borderRadius}
      placeholder="skeleton"
    />
  );
}

// Avatar image with fallback to initials
export interface AvatarImageProps {
  uri?: string | null;
  name?: string;
  size?: number;
}

export function AvatarImage({ uri, name, size = 48 }: AvatarImageProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [error, setError] = useState(false);

  const getInitials = () => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const bgColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.primary;

  if (!uri || error) {
    return (
      <View
        style={[
          styles.avatarFallback,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bgColor,
          },
        ]}
      >
        <Text
          style={[
            styles.avatarText,
            { color: isGlass ? colors.text : '#fff', fontSize: size / 2.5 },
          ]}
        >
          {getInitials()}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
      }}
      onError={() => setError(true)}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontWeight: '600',
  },
});
