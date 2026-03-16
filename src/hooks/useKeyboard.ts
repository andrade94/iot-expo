import { useState, useEffect, useCallback } from 'react';
import { Keyboard, KeyboardEvent } from 'react-native';

export interface KeyboardState {
  isVisible: boolean;
  keyboardHeight: number;
}

/**
 * Track keyboard visibility and height
 * Useful for adjusting layouts when keyboard appears
 */
export function useKeyboard(): KeyboardState {
  const [keyboardState, setKeyboardState] = useState<KeyboardState>({
    isVisible: false,
    keyboardHeight: 0,
  });

  useEffect(() => {
    const showEvent = process.env.EXPO_OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = process.env.EXPO_OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const handleKeyboardShow = (event: KeyboardEvent) => {
      setKeyboardState({
        isVisible: true,
        keyboardHeight: event.endCoordinates.height,
      });
    };

    const handleKeyboardHide = () => {
      setKeyboardState({
        isVisible: false,
        keyboardHeight: 0,
      });
    };

    const showSubscription = Keyboard.addListener(showEvent, handleKeyboardShow);
    const hideSubscription = Keyboard.addListener(hideEvent, handleKeyboardHide);

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return keyboardState;
}

/**
 * Dismiss keyboard programmatically
 * Returns a function to dismiss the keyboard
 */
export function useDismissKeyboard(): () => void {
  return useCallback(() => {
    Keyboard.dismiss();
  }, []);
}

/**
 * Combined keyboard utilities
 */
export function useKeyboardUtils() {
  const keyboardState = useKeyboard();
  const dismissKeyboard = useDismissKeyboard();

  return {
    ...keyboardState,
    dismiss: dismissKeyboard,
  };
}

export default useKeyboard;
