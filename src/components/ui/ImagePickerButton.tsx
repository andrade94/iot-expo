import { useState, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet, Image, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import useDesignTheme from '@/src/hooks/useDesignTheme';
import { Icon } from './Icon';

export interface ImagePickerButtonProps {
  value?: string | null;
  onChange: (uri: string | null) => void;
  label?: string;
  placeholder?: string;
  aspectRatio?: [number, number];
  quality?: number;
  allowsEditing?: boolean;
  disabled?: boolean;
  error?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'square' | 'circle' | 'banner';
}

export function ImagePickerButton({
  value,
  onChange,
  label,
  placeholder = 'Add Photo',
  aspectRatio = [1, 1],
  quality = 0.8,
  allowsEditing = true,
  disabled = false,
  error,
  size = 'md',
  variant = 'square',
}: ImagePickerButtonProps) {
  const { config } = useDesignTheme();
  const { colors, spacing } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [loading, setLoading] = useState(false);

  const sizes = {
    sm: { width: 80, height: 80, iconSize: 24 },
    md: { width: 120, height: 120, iconSize: 32 },
    lg: { width: 160, height: 160, iconSize: 40 },
  };

  const currentSize = sizes[size];
  const dimensions =
    variant === 'banner'
      ? { width: '100%' as const, height: 160 }
      : { width: currentSize.width, height: currentSize.height };

  const borderRadius = variant === 'circle' ? currentSize.width / 2 : spacing.cardRadius;

  const requestPermission = async (type: 'camera' | 'library') => {
    if (type === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === 'granted';
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === 'granted';
    }
  };

  const pickImage = async (source: 'camera' | 'library') => {
    const hasPermission = await requestPermission(source);
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        `Please grant ${source === 'camera' ? 'camera' : 'photo library'} access to continue.`,
      );
      return;
    }

    setLoading(true);
    try {
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing,
        aspect: aspectRatio,
        quality,
      };

      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(options)
          : await ImagePicker.launchImageLibraryAsync(options);

      if (!result.canceled && result.assets[0]) {
        onChange(result.assets[0].uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    Alert.alert('Select Photo', 'Choose a source', [
      { text: 'Camera', onPress: () => pickImage('camera') },
      { text: 'Photo Library', onPress: () => pickImage('library') },
      ...(value
        ? [{ text: 'Remove', style: 'destructive' as const, onPress: () => onChange(null) }]
        : []),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  }, [disabled, loading, value, onChange]);

  const containerBg = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.05)'
      : 'rgba(255,255,255,0.6)'
    : isDark
      ? colors.surface
      : '#f5f5f5';

  const borderColor = error
    ? colors.error
    : isGlass
      ? isDark
        ? 'rgba(255,255,255,0.1)'
        : 'rgba(15,23,42,0.08)'
      : colors.border;

  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <Pressable
        onPress={handlePress}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={label || 'Pick image'}
        style={[
          styles.picker,
          dimensions,
          {
            backgroundColor: containerBg,
            borderColor,
            borderRadius,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : value ? (
          <>
            <Image source={{ uri: value }} style={[styles.image, { borderRadius }]} />
            <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
              <Icon name="edit" size={14} color="#fff" />
            </View>
          </>
        ) : (
          <View style={styles.placeholder}>
            {/* add-a-photo is a valid MaterialIcons name not in the SF Symbol mapping; Icon falls back to MaterialIcons */}
            <Icon name="add-a-photo" size={currentSize.iconSize} color={colors.textMuted} />
            <Text style={[styles.placeholderText, { color: colors.textMuted }]}>{placeholder}</Text>
          </View>
        )}
      </Pressable>

      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

// Avatar-specific image picker
export interface AvatarPickerProps {
  value?: string | null;
  onChange: (uri: string | null) => void;
  size?: number;
  name?: string;
  disabled?: boolean;
}

export function AvatarPicker({
  value,
  onChange,
  size = 100,
  name,
  disabled = false,
}: AvatarPickerProps) {
  const { config } = useDesignTheme();
  const { colors } = config;
  const isGlass = config.style === 'glass';
  const isDark = config.isDark;

  const [loading, setLoading] = useState(false);

  const getInitials = () => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant photo library access.');
      return;
    }

    setLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        onChange(result.assets[0].uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (value) {
      Alert.alert('Profile Photo', 'What would you like to do?', [
        { text: 'Change Photo', onPress: pickImage },
        { text: 'Remove Photo', style: 'destructive', onPress: () => onChange(null) },
        { text: 'Cancel', style: 'cancel' },
      ]);
    } else {
      pickImage();
    }
  };

  const bgColor = isGlass
    ? isDark
      ? 'rgba(255,255,255,0.1)'
      : 'rgba(15,23,42,0.08)'
    : colors.primary;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={name ? `Change ${name}'s avatar` : 'Pick avatar image'}
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bgColor,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : value ? (
        <>
          <Image
            source={{ uri: value }}
            style={[styles.avatarImage, { width: size, height: size, borderRadius: size / 2 }]}
          />
          <View style={[styles.avatarEditBadge, { backgroundColor: colors.primary }]}>
            <Icon name="camera-alt" size={12} color="#fff" />
          </View>
        </>
      ) : (
        <Text
          style={[
            styles.avatarInitials,
            { color: isGlass ? colors.text : '#fff', fontSize: size / 2.5 },
          ]}
        >
          {getInitials()}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  picker: {
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  placeholder: {
    alignItems: 'center',
    gap: 8,
  },
  placeholderText: {
    fontSize: 13,
    fontWeight: '500',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  editBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    fontSize: 12,
    marginTop: 6,
  },
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    position: 'absolute',
  },
  avatarInitials: {
    fontWeight: '600',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
});
