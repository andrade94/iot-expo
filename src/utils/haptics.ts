import * as Haptics from 'expo-haptics';

const isIOS = process.env.EXPO_OS === 'ios';

/**
 * Centralized haptic feedback utilities.
 * All haptics are iOS-only for best cross-platform experience.
 */
export const haptics = {
  /** Light tap - for button presses, selections */
  tap: () => {
    if (isIOS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  },

  /** Medium press - for important actions, FAB */
  press: () => {
    if (isIOS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  },

  /** Heavy impact - for destructive actions, errors */
  heavy: () => {
    if (isIOS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  },

  /** Selection feedback - for value changes, sliders */
  selection: () => {
    if (isIOS) {
      Haptics.selectionAsync();
    }
  },

  /** Success notification */
  success: () => {
    if (isIOS) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  },

  /** Warning notification */
  warning: () => {
    if (isIOS) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
  },

  /** Error notification */
  error: () => {
    if (isIOS) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  },
};

export default haptics;
