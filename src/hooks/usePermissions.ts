import { useState, useEffect, useCallback } from 'react';
import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

export type PermissionType = 'camera' | 'photos' | 'location' | 'notifications';
export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export interface PermissionState {
  status: PermissionStatus;
  canAskAgain: boolean;
}

export interface UsePermissionsReturn {
  /** Current permission states */
  permissions: Record<PermissionType, PermissionState>;
  /** Request a specific permission */
  request: (type: PermissionType) => Promise<boolean>;
  /** Check a specific permission */
  check: (type: PermissionType) => Promise<PermissionState>;
  /** Check all permissions */
  checkAll: () => Promise<void>;
  /** Open app settings */
  openSettings: () => Promise<void>;
  /** Request permission with explanation alert */
  requestWithExplanation: (type: PermissionType, explanation: string) => Promise<boolean>;
}

const defaultState: PermissionState = {
  status: 'undetermined',
  canAskAgain: true,
};

/**
 * Hook for managing app permissions
 */
export function usePermissions(): UsePermissionsReturn {
  const [permissions, setPermissions] = useState<Record<PermissionType, PermissionState>>({
    camera: defaultState,
    photos: defaultState,
    location: defaultState,
    notifications: defaultState,
  });

  const updatePermission = (type: PermissionType, state: PermissionState) => {
    setPermissions((prev) => ({ ...prev, [type]: state }));
  };

  const check = useCallback(async (type: PermissionType): Promise<PermissionState> => {
    let state: PermissionState = defaultState;

    try {
      switch (type) {
        case 'camera': {
          const result = await ImagePicker.getCameraPermissionsAsync();
          state = {
            status: result.granted ? 'granted' : result.canAskAgain ? 'undetermined' : 'denied',
            canAskAgain: result.canAskAgain,
          };
          break;
        }
        case 'photos': {
          const result = await ImagePicker.getMediaLibraryPermissionsAsync();
          state = {
            status: result.granted ? 'granted' : result.canAskAgain ? 'undetermined' : 'denied',
            canAskAgain: result.canAskAgain,
          };
          break;
        }
        case 'location': {
          const result = await Location.getForegroundPermissionsAsync();
          state = {
            status: result.granted ? 'granted' : result.canAskAgain ? 'undetermined' : 'denied',
            canAskAgain: result.canAskAgain,
          };
          break;
        }
        case 'notifications': {
          const result = await Notifications.getPermissionsAsync();
          state = {
            status: result.granted ? 'granted' : result.canAskAgain ? 'undetermined' : 'denied',
            canAskAgain: result.canAskAgain,
          };
          break;
        }
      }
    } catch (error) {
      console.error(`Error checking ${type} permission:`, error);
    }

    updatePermission(type, state);
    return state;
  }, []);

  const request = useCallback(async (type: PermissionType): Promise<boolean> => {
    try {
      switch (type) {
        case 'camera': {
          const result = await ImagePicker.requestCameraPermissionsAsync();
          updatePermission(type, {
            status: result.granted ? 'granted' : 'denied',
            canAskAgain: result.canAskAgain,
          });
          return result.granted;
        }
        case 'photos': {
          const result = await ImagePicker.requestMediaLibraryPermissionsAsync();
          updatePermission(type, {
            status: result.granted ? 'granted' : 'denied',
            canAskAgain: result.canAskAgain,
          });
          return result.granted;
        }
        case 'location': {
          const result = await Location.requestForegroundPermissionsAsync();
          updatePermission(type, {
            status: result.granted ? 'granted' : 'denied',
            canAskAgain: result.canAskAgain,
          });
          return result.granted;
        }
        case 'notifications': {
          const result = await Notifications.requestPermissionsAsync();
          updatePermission(type, {
            status: result.granted ? 'granted' : 'denied',
            canAskAgain: result.canAskAgain,
          });
          return result.granted;
        }
        default:
          return false;
      }
    } catch (error) {
      console.error(`Error requesting ${type} permission:`, error);
      return false;
    }
  }, []);

  const checkAll = useCallback(async () => {
    await Promise.all([
      check('camera'),
      check('photos'),
      check('location'),
      check('notifications'),
    ]);
  }, [check]);

  const openSettings = useCallback(async () => {
    if (process.env.EXPO_OS === 'ios') {
      await Linking.openURL('app-settings:');
    } else {
      await Linking.openSettings();
    }
  }, []);

  const requestWithExplanation = useCallback(
    async (type: PermissionType, explanation: string): Promise<boolean> => {
      const currentState = await check(type);

      if (currentState.status === 'granted') {
        return true;
      }

      if (!currentState.canAskAgain) {
        // Permission permanently denied, need to open settings
        return new Promise((resolve) => {
          Alert.alert('Permission Required', `${explanation}\n\nPlease enable this in Settings.`, [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
            {
              text: 'Open Settings',
              onPress: async () => {
                await openSettings();
                // Check again after returning from settings
                const newState = await check(type);
                resolve(newState.status === 'granted');
              },
            },
          ]);
        });
      }

      // Can still ask for permission
      return new Promise((resolve) => {
        Alert.alert('Permission Required', explanation, [
          { text: 'Not Now', style: 'cancel', onPress: () => resolve(false) },
          {
            text: 'Allow',
            onPress: async () => {
              const granted = await request(type);
              resolve(granted);
            },
          },
        ]);
      });
    },
    [check, request, openSettings],
  );

  // Check permissions on mount
  useEffect(() => {
    checkAll();
  }, [checkAll]);

  return {
    permissions,
    request,
    check,
    checkAll,
    openSettings,
    requestWithExplanation,
  };
}

/**
 * Get human-readable permission name
 */
export function getPermissionName(type: PermissionType): string {
  switch (type) {
    case 'camera':
      return 'Camera';
    case 'photos':
      return 'Photo Library';
    case 'location':
      return 'Location';
    case 'notifications':
      return 'Notifications';
    default:
      return 'Unknown';
  }
}

/**
 * Get permission explanation text
 */
export function getPermissionExplanation(type: PermissionType): string {
  switch (type) {
    case 'camera':
      return 'Camera access is needed to take photos.';
    case 'photos':
      return 'Photo library access is needed to select photos.';
    case 'location':
      return 'Location access is needed to show nearby places.';
    case 'notifications':
      return 'Notification permission is needed to send you updates.';
    default:
      return 'This permission is required for the app to function properly.';
  }
}

export default usePermissions;
