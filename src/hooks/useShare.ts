import { useCallback } from 'react';
import { Share, Alert } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from 'expo-haptics';

export interface ShareOptions {
  /** Title for the share dialog (Android only) */
  title?: string;
  /** Message to share */
  message?: string;
  /** URL to share */
  url?: string;
  /** Subject for email sharing */
  subject?: string;
}

export interface ShareFileOptions {
  /** Local file URI to share */
  fileUri: string;
  /** MIME type of the file */
  mimeType?: string;
  /** Title for the share dialog */
  dialogTitle?: string;
}

export interface UseShareReturn {
  /** Share text/URL using native share sheet */
  share: (options: ShareOptions) => Promise<boolean>;
  /** Share a file */
  shareFile: (options: ShareFileOptions) => Promise<boolean>;
  /** Share an image by URL (downloads and shares) */
  shareImage: (imageUrl: string, message?: string) => Promise<boolean>;
  /** Check if sharing is available */
  isAvailable: () => Promise<boolean>;
}

/**
 * Hook for native sharing functionality
 */
export function useShare(): UseShareReturn {
  const share = useCallback(async (options: ShareOptions): Promise<boolean> => {
    const { title, message, url, subject } = options;

    if (!message && !url) {
      console.warn('Share requires at least a message or URL');
      return false;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      let shareContent: { message: string; url?: string; title?: string };

      if (process.env.EXPO_OS === 'ios') {
        // iOS handles URL and message separately
        shareContent = {
          message: message || '',
          url,
          title,
        };
      } else {
        // Android prefers combined message with URL
        const androidMessage = url ? (message ? `${message}\n\n${url}` : url) : message || '';
        shareContent = {
          message: androidMessage,
          title,
        };
      }

      const result = await Share.share(shareContent, {
        subject,
        dialogTitle: title,
      });

      if (result.action === Share.sharedAction) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Share error:', error);
      Alert.alert('Share Failed', 'Unable to share content. Please try again.');
      return false;
    }
  }, []);

  const shareFile = useCallback(async (options: ShareFileOptions): Promise<boolean> => {
    const { fileUri, mimeType, dialogTitle } = options;

    try {
      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert('Sharing Not Available', 'Sharing is not supported on this device.');
        return false;
      }

      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists) {
        Alert.alert('File Not Found', 'The file could not be found.');
        return false;
      }

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      await Sharing.shareAsync(fileUri, {
        mimeType,
        dialogTitle,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return true;
    } catch (error) {
      console.error('Share file error:', error);
      Alert.alert('Share Failed', 'Unable to share file. Please try again.');
      return false;
    }
  }, []);

  const shareImage = useCallback(
    async (imageUrl: string, message?: string): Promise<boolean> => {
      try {
        // For remote URLs, we need to download first
        if (imageUrl.startsWith('http')) {
          const filename = imageUrl.split('/').pop() || 'image.jpg';
          const localUri = `${FileSystem.cacheDirectory}${filename}`;

          // Download the image
          const downloadResult = await FileSystem.downloadAsync(imageUrl, localUri);

          if (downloadResult.status !== 200) {
            throw new Error('Failed to download image');
          }

          // Share the downloaded file
          return await shareFile({
            fileUri: downloadResult.uri,
            mimeType: 'image/*',
            dialogTitle: 'Share Image',
          });
        }

        // Local file, share directly
        return await shareFile({
          fileUri: imageUrl,
          mimeType: 'image/*',
          dialogTitle: 'Share Image',
        });
      } catch (error) {
        console.error('Share image error:', error);

        // Fallback to sharing URL if download fails
        if (imageUrl.startsWith('http')) {
          return await share({
            message: message || 'Check out this image!',
            url: imageUrl,
          });
        }

        Alert.alert('Share Failed', 'Unable to share image. Please try again.');
        return false;
      }
    },
    [share, shareFile],
  );

  const isAvailable = useCallback(async (): Promise<boolean> => {
    return await Sharing.isAvailableAsync();
  }, []);

  return {
    share,
    shareFile,
    shareImage,
    isAvailable,
  };
}

/**
 * Simple share function for quick sharing
 */
export async function shareContent(options: ShareOptions): Promise<boolean> {
  try {
    let content: { message: string; url?: string; title?: string };

    if (process.env.EXPO_OS === 'ios') {
      content = {
        message: options.message || '',
        url: options.url,
        title: options.title,
      };
    } else {
      const androidMessage = options.url
        ? options.message
          ? `${options.message}\n\n${options.url}`
          : options.url
        : options.message || '';
      content = {
        message: androidMessage,
        title: options.title,
      };
    }

    const result = await Share.share(content, {
      subject: options.subject,
      dialogTitle: options.title,
    });

    return result.action === Share.sharedAction;
  } catch {
    return false;
  }
}

/**
 * Share app with friends
 */
export async function shareApp(options: {
  appName: string;
  appStoreUrl?: string;
  playStoreUrl?: string;
  message?: string;
}): Promise<boolean> {
  const { appName, appStoreUrl, playStoreUrl, message } = options;

  const url = process.env.EXPO_OS === 'ios' ? appStoreUrl : playStoreUrl;
  const defaultMessage = `Check out ${appName}!`;

  return shareContent({
    title: `Share ${appName}`,
    message: message || defaultMessage,
    url,
  });
}

export default useShare;
