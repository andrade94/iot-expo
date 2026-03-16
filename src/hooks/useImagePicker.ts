import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

export interface ImagePickerOptions {
  /** Allow editing/cropping after selection */
  allowsEditing?: boolean;
  /** Aspect ratio for cropping [width, height] */
  aspect?: [number, number];
  /** Image quality 0-1 */
  quality?: number;
  /** Allow multiple selection (library only) */
  allowsMultipleSelection?: boolean;
  /** Maximum number of images to select */
  selectionLimit?: number;
  /** Media types to show */
  mediaTypes?: 'images' | 'videos' | 'all';
}

export interface PickedImage {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileName?: string;
  fileSize?: number;
  base64?: string;
}

export interface UseImagePickerReturn {
  /** Currently picked images */
  images: PickedImage[];
  /** Pick from camera */
  pickFromCamera: (options?: ImagePickerOptions) => Promise<PickedImage | null>;
  /** Pick from library */
  pickFromLibrary: (options?: ImagePickerOptions) => Promise<PickedImage[] | null>;
  /** Show selection dialog (camera or library) */
  pickImage: (options?: ImagePickerOptions) => Promise<PickedImage | null>;
  /** Clear all picked images */
  clearImages: () => void;
  /** Remove specific image */
  removeImage: (uri: string) => void;
  /** Loading state */
  isLoading: boolean;
}

/**
 * Hook for picking images from camera or library
 */
export function useImagePicker(): UseImagePickerReturn {
  const [images, setImages] = useState<PickedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const requestCameraPermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission',
        'Camera access is required to take photos. Please enable it in Settings.',
        [{ text: 'OK' }],
      );
      return false;
    }
    return true;
  };

  const requestLibraryPermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Photo Library Permission',
        'Photo library access is required to select photos. Please enable it in Settings.',
        [{ text: 'OK' }],
      );
      return false;
    }
    return true;
  };

  const getMediaTypes = (type?: 'images' | 'videos' | 'all'): ImagePicker.MediaType[] => {
    switch (type) {
      case 'videos':
        return ['videos'];
      case 'all':
        return ['images', 'videos'];
      default:
        return ['images'];
    }
  };

  const pickFromCamera = useCallback(
    async (options?: ImagePickerOptions): Promise<PickedImage | null> => {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) return null;

      setIsLoading(true);
      try {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: getMediaTypes(options?.mediaTypes),
          allowsEditing: options?.allowsEditing ?? true,
          aspect: options?.aspect,
          quality: options?.quality ?? 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          const pickedImage: PickedImage = {
            uri: asset.uri,
            width: asset.width,
            height: asset.height,
            type: asset.mimeType,
            fileName: asset.fileName || undefined,
            fileSize: asset.fileSize,
          };
          setImages((prev) => [...prev, pickedImage]);
          return pickedImage;
        }
        return null;
      } catch (error) {
        console.error('Camera error:', error);
        Alert.alert('Error', 'Failed to open camera. Please try again.');
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const pickFromLibrary = useCallback(
    async (options?: ImagePickerOptions): Promise<PickedImage[] | null> => {
      const hasPermission = await requestLibraryPermission();
      if (!hasPermission) return null;

      setIsLoading(true);
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: getMediaTypes(options?.mediaTypes),
          allowsEditing: options?.allowsEditing ?? true,
          allowsMultipleSelection: options?.allowsMultipleSelection ?? false,
          selectionLimit: options?.selectionLimit,
          aspect: options?.aspect,
          quality: options?.quality ?? 0.8,
        });

        if (!result.canceled && result.assets.length > 0) {
          const pickedImages: PickedImage[] = result.assets.map((asset) => ({
            uri: asset.uri,
            width: asset.width,
            height: asset.height,
            type: asset.mimeType,
            fileName: asset.fileName || undefined,
            fileSize: asset.fileSize,
          }));
          setImages((prev) => [...prev, ...pickedImages]);
          return pickedImages;
        }
        return null;
      } catch (error) {
        console.error('Library error:', error);
        Alert.alert('Error', 'Failed to open photo library. Please try again.');
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const pickImage = useCallback(
    async (options?: ImagePickerOptions): Promise<PickedImage | null> => {
      return new Promise((resolve) => {
        Alert.alert('Select Photo', 'Choose a source', [
          {
            text: 'Camera',
            onPress: async () => {
              const result = await pickFromCamera(options);
              resolve(result);
            },
          },
          {
            text: 'Photo Library',
            onPress: async () => {
              const results = await pickFromLibrary({ ...options, allowsMultipleSelection: false });
              resolve(results?.[0] || null);
            },
          },
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(null),
          },
        ]);
      });
    },
    [pickFromCamera, pickFromLibrary],
  );

  const clearImages = useCallback(() => {
    setImages([]);
  }, []);

  const removeImage = useCallback((uri: string) => {
    setImages((prev) => prev.filter((img) => img.uri !== uri));
  }, []);

  return {
    images,
    pickFromCamera,
    pickFromLibrary,
    pickImage,
    clearImages,
    removeImage,
    isLoading,
  };
}

/**
 * Simple one-shot image picker
 */
export async function pickSingleImage(options?: ImagePickerOptions): Promise<PickedImage | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission Required', 'Photo library access is required.');
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: options?.allowsEditing ?? true,
    aspect: options?.aspect,
    quality: options?.quality ?? 0.8,
  });

  if (!result.canceled && result.assets[0]) {
    const asset = result.assets[0];
    return {
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
      type: asset.mimeType,
      fileName: asset.fileName || undefined,
      fileSize: asset.fileSize,
    };
  }
  return null;
}

export default useImagePicker;
