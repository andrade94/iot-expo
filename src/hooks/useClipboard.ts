import { useState, useCallback } from 'react';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

export interface UseClipboardOptions {
  hapticFeedback?: boolean;
  resetDelay?: number; // Reset copied state after delay (ms)
}

export interface UseClipboardReturn {
  /** Current clipboard content (if read) */
  clipboardContent: string;
  /** Whether content was just copied */
  hasCopied: boolean;
  /** Copy text to clipboard */
  copy: (text: string) => Promise<void>;
  /** Read text from clipboard */
  read: () => Promise<string>;
  /** Check if clipboard has content */
  hasContent: () => Promise<boolean>;
  /** Clear the clipboard */
  clear: () => Promise<void>;
}

/**
 * Manage clipboard operations with feedback
 */
export function useClipboard(options: UseClipboardOptions = {}): UseClipboardReturn {
  const { hapticFeedback = true, resetDelay = 2000 } = options;

  const [clipboardContent, setClipboardContent] = useState('');
  const [hasCopied, setHasCopied] = useState(false);

  const copy = useCallback(
    async (text: string) => {
      await Clipboard.setStringAsync(text);
      setClipboardContent(text);
      setHasCopied(true);

      if (hapticFeedback) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      if (resetDelay > 0) {
        setTimeout(() => {
          setHasCopied(false);
        }, resetDelay);
      }
    },
    [hapticFeedback, resetDelay],
  );

  const read = useCallback(async () => {
    const text = await Clipboard.getStringAsync();
    setClipboardContent(text);
    return text;
  }, []);

  const hasContent = useCallback(async () => {
    return await Clipboard.hasStringAsync();
  }, []);

  const clear = useCallback(async () => {
    await Clipboard.setStringAsync('');
    setClipboardContent('');
  }, []);

  return {
    clipboardContent,
    hasCopied,
    copy,
    read,
    hasContent,
    clear,
  };
}

/**
 * Simple copy-to-clipboard function with feedback
 */
export async function copyToClipboard(
  text: string,
  options: { haptic?: boolean } = {},
): Promise<void> {
  const { haptic = true } = options;
  await Clipboard.setStringAsync(text);

  if (haptic) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

export default useClipboard;
