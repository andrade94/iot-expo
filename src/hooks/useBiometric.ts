import { useState, useEffect, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { Alert } from 'react-native';

export type BiometricType = 'fingerprint' | 'facial' | 'iris' | 'none';

export interface UseBiometricReturn {
  /** Whether biometrics are available on this device */
  isAvailable: boolean;
  /** Whether biometrics are enrolled (user has set up fingerprint/face) */
  isEnrolled: boolean;
  /** Type of biometric available */
  biometricType: BiometricType;
  /** Human-readable name of biometric type */
  biometricName: string;
  /** Authenticate using biometrics */
  authenticate: (options?: AuthenticateOptions) => Promise<boolean>;
  /** Check biometric availability */
  checkAvailability: () => Promise<void>;
}

export interface AuthenticateOptions {
  /** Prompt message shown to user */
  promptMessage?: string;
  /** Cancel button text */
  cancelLabel?: string;
  /** Fallback to passcode if biometric fails */
  fallbackLabel?: string;
  /** Disable device credentials fallback */
  disableDeviceFallback?: boolean;
}

/**
 * Hook for biometric authentication (Face ID / Touch ID / Fingerprint)
 */
export function useBiometric(): UseBiometricReturn {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [biometricType, setBiometricType] = useState<BiometricType>('none');

  const getBiometricName = (type: BiometricType): string => {
    switch (type) {
      case 'facial':
        return process.env.EXPO_OS === 'ios' ? 'Face ID' : 'Face Recognition';
      case 'fingerprint':
        return process.env.EXPO_OS === 'ios' ? 'Touch ID' : 'Fingerprint';
      case 'iris':
        return 'Iris Scanner';
      default:
        return 'Biometrics';
    }
  };

  const checkAvailability = useCallback(async () => {
    try {
      // Check if hardware supports biometrics
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsAvailable(compatible);

      if (!compatible) {
        setBiometricType('none');
        setIsEnrolled(false);
        return;
      }

      // Check if biometrics are enrolled
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setIsEnrolled(enrolled);

      // Get supported authentication types
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

      if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        setBiometricType('facial');
      } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        setBiometricType('fingerprint');
      } else if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        setBiometricType('iris');
      } else {
        setBiometricType('none');
      }
    } catch (error) {
      console.error('Biometric check error:', error);
      setIsAvailable(false);
      setIsEnrolled(false);
      setBiometricType('none');
    }
  }, []);

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  const authenticate = useCallback(
    async (options?: AuthenticateOptions): Promise<boolean> => {
      if (!isAvailable || !isEnrolled) {
        return false;
      }

      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: options?.promptMessage || 'Authenticate to continue',
          cancelLabel: options?.cancelLabel || 'Cancel',
          fallbackLabel: options?.fallbackLabel || 'Use Passcode',
          disableDeviceFallback: options?.disableDeviceFallback || false,
        });

        if (result.success) {
          return true;
        }

        // Handle different error types
        if (result.error === 'user_cancel') {
          // User cancelled - do nothing
          return false;
        }

        if (result.error === 'user_fallback') {
          // User chose to use passcode
          return false;
        }

        if (result.error === 'lockout') {
          Alert.alert(
            'Too Many Attempts',
            'Biometric authentication is temporarily locked. Please try again later or use your passcode.',
            [{ text: 'OK' }],
          );
          return false;
        }

        return false;
      } catch (error) {
        console.error('Authentication error:', error);
        return false;
      }
    },
    [isAvailable, isEnrolled],
  );

  return {
    isAvailable,
    isEnrolled,
    biometricType,
    biometricName: getBiometricName(biometricType),
    authenticate,
    checkAvailability,
  };
}

/**
 * Simple biometric check - returns true if biometrics are available and enrolled
 */
export async function canUseBiometrics(): Promise<boolean> {
  try {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    if (!compatible) return false;

    const enrolled = await LocalAuthentication.isEnrolledAsync();
    return enrolled;
  } catch {
    return false;
  }
}

/**
 * One-shot biometric authentication
 */
export async function authenticateWithBiometrics(
  promptMessage = 'Authenticate to continue',
): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      disableDeviceFallback: false,
    });
    return result.success;
  } catch {
    return false;
  }
}

export default useBiometric;
