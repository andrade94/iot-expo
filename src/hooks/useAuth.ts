import { create } from 'zustand';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import authService, { RegisterData } from '../services/auth';
import { User } from '../types/models';
import { registerForPushNotificationsAsync } from './usePushNotifications';
import { registerPushToken, unregisterPushToken } from '../services/astrea';

/**
 * Authentication State Interface
 */
interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  setUser: (user: User | null) => void;
  clearError: () => void;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}

/**
 * Authentication Store
 * Global state management for authentication using Zustand
 */
const useAuth = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await authService.login(email, password);
      set({ user: response.user, isLoading: false });

      // Register push token after successful login
      registerForPushNotificationsAsync().then(async (token) => {
        if (token) {
          try {
            const deviceName = `${Device.modelName ?? 'Device'} (${Device.osName ?? 'Unknown'})`;
            const platform = Platform.OS === 'ios' ? 'ios' : 'android';
            await registerPushToken(token, deviceName, platform);
          } catch (e) {
            console.warn('Push token registration failed:', e);
          }
        }
      });
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  register: async (data: RegisterData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await authService.register(data);
      set({ user: response.user, isLoading: false });
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null });

    try {
      // Unregister push token before logout
      registerForPushNotificationsAsync().then(async (token) => {
        if (token) {
          try {
            await unregisterPushToken(token);
          } catch {
            // Ignore — token will expire server-side
          }
        }
      });

      await authService.logout();
      set({ user: null, isLoading: false });
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false });
      throw error;
    }
  },

  loadUser: async () => {
    set({ isLoading: true });

    try {
      const storedUser = await authService.getStoredUser();

      if (storedUser) {
        const currentUser = await authService.getCurrentUser();

        if (currentUser) {
          set({ user: currentUser, isLoading: false });
        } else {
          await authService.logout();
          set({ user: null, isLoading: false });
        }
      } else {
        set({ user: null, isLoading: false });
      }
    } catch (error) {
      console.error('Load user error:', error);
      set({ user: null, isLoading: false });
    }
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useAuth;

/**
 * Initialize authentication on app startup
 * Call this in your root component
 */
export const initializeAuth = () => {
  useAuth.getState().loadUser();
};
