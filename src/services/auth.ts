import * as SecureStore from 'expo-secure-store';
import * as Device from 'expo-device';
import api, { ApiError } from './api';
import { User, LoginResponse } from '../types/models';

/**
 * Mock Mode Configuration
 *
 * When enabled, all auth methods bypass the API and return mock data.
 * This lets you develop the UI without a running backend.
 *
 * To connect to a real API:
 *   1. Set MOCK_AUTH to false below
 *   2. Set EXPO_PUBLIC_API_URL in your .env file
 *   3. Restart the dev server
 */
const isTestEnv = process.env.EXPO_PUBLIC_ENV === 'test' || process.env.NODE_ENV === 'test';
const MOCK_AUTH = false; // ← Set to true to bypass API with mock data
const MOCK_MODE = __DEV__ && !isTestEnv && MOCK_AUTH;

if (MOCK_MODE) {
  console.log(
    '🎭 AUTH MOCK MODE ENABLED — API calls are bypassed. Set MOCK_AUTH = false in src/services/auth.ts to use your real backend.',
  );
}

/**
 * Mock User Data
 */
const MOCK_USER: User = {
  id: 1,
  name: 'Demo User',
  email: 'demo@example.com',
  email_verified_at: new Date().toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const MOCK_TOKEN = 'mock-auth-token-12345';
const MOCK_REFRESH_TOKEN = 'mock-refresh-token-12345';

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordData {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}

export interface RefreshTokenResponse {
  token: string;
  refresh_token?: string;
}

/**
 * Authentication Service
 * Handles user authentication with the backend API
 */
class AuthService {
  /**
   * Login user with email and password
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    if (MOCK_MODE) {
      console.log('🎭 Mock login:', email);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockUser = { ...MOCK_USER, email, name: email.split('@')[0] };

      await SecureStore.setItemAsync('auth_token', MOCK_TOKEN);
      await SecureStore.setItemAsync('refresh_token', MOCK_REFRESH_TOKEN);
      await SecureStore.setItemAsync('user_data', JSON.stringify(mockUser));

      console.log('✅ Mock login successful');
      return { token: MOCK_TOKEN, user: mockUser };
    }

    try {
      const deviceName = `${Device.modelName || 'Unknown Device'} (${Device.osName || 'Unknown OS'})`;

      const response = await api.post<{ data: LoginResponse }>('/auth/login', {
        email,
        password,
        device_name: deviceName,
      });

      const { token, user } = response.data;

      await SecureStore.setItemAsync('auth_token', token);
      await SecureStore.setItemAsync('user_data', JSON.stringify(user));

      console.log('✅ Login successful');
      return { token, user };
    } catch (error) {
      console.error('❌ Login error:', error);
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && error.errors) {
        const firstError = Object.values(error.errors)[0] as string[];
        throw new Error(firstError[0]);
      }
      throw new Error(error instanceof Error ? error.message : 'Login failed. Please try again.');
    }
  }

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<LoginResponse> {
    if (MOCK_MODE) {
      console.log('🎭 Mock register:', data.email);
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockUser = { ...MOCK_USER, email: data.email, name: data.name };

      await SecureStore.setItemAsync('auth_token', MOCK_TOKEN);
      await SecureStore.setItemAsync('refresh_token', MOCK_REFRESH_TOKEN);
      await SecureStore.setItemAsync('user_data', JSON.stringify(mockUser));

      console.log('✅ Mock registration successful');
      return { token: MOCK_TOKEN, user: mockUser };
    }

    try {
      const deviceName = `${Device.modelName || 'Unknown Device'} (${Device.osName || 'Unknown OS'})`;

      const response = await api.post<LoginResponse>('/register', {
        ...data,
        device_name: deviceName,
      });

      const { token, user } = response;

      await SecureStore.setItemAsync('auth_token', token);
      await SecureStore.setItemAsync('user_data', JSON.stringify(user));

      console.log('✅ Registration successful');
      return response;
    } catch (error) {
      console.error('❌ Registration error:', error);
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && error.errors) {
        const firstError = Object.values(error.errors)[0] as string[];
        throw new Error(firstError[0]);
      }
      throw new Error(
        error instanceof Error ? error.message : 'Registration failed. Please try again.',
      );
    }
  }

  /**
   * Send password reset link to email
   */
  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    if (MOCK_MODE) {
      console.log('🎭 Mock forgot password:', email);
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log('✅ Mock reset link sent');
      return { message: 'Password reset link sent to your email.' };
    }

    try {
      const response = await api.post<ForgotPasswordResponse>('/forgot-password', { email });
      console.log('✅ Reset link sent');
      return response;
    } catch (error) {
      console.error('❌ Forgot password error:', error);
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && error.errors) {
        const firstError = Object.values(error.errors)[0] as string[];
        throw new Error(firstError[0]);
      }
      throw new Error(
        error instanceof Error ? error.message : 'Failed to send reset link. Please try again.',
      );
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordData): Promise<ForgotPasswordResponse> {
    if (MOCK_MODE) {
      console.log('🎭 Mock reset password');
      await new Promise((resolve) => setTimeout(resolve, 500));
      console.log('✅ Mock password reset');
      return { message: 'Password has been reset successfully.' };
    }

    try {
      const response = await api.post<ForgotPasswordResponse>('/reset-password', data);
      console.log('✅ Password reset successful');
      return response;
    } catch (error) {
      console.error('❌ Reset password error:', error);
      if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && error.errors) {
        const firstError = Object.values(error.errors)[0] as string[];
        throw new Error(firstError[0]);
      }
      throw new Error(
        error instanceof Error ? error.message : 'Failed to reset password. Please try again.',
      );
    }
  }

  /**
   * Refresh the auth token
   * @returns New token or null if refresh failed
   */
  async refreshToken(): Promise<string | null> {
    if (MOCK_MODE) {
      console.log('🎭 Mock token refresh');
      return MOCK_TOKEN;
    }

    try {
      const refreshToken = await SecureStore.getItemAsync('refresh_token');
      if (!refreshToken) return null;

      const response = await api.post<RefreshTokenResponse>('/auth/refresh', {
        refresh_token: refreshToken,
      });

      await SecureStore.setItemAsync('auth_token', response.token);
      if (response.refresh_token) {
        await SecureStore.setItemAsync('refresh_token', response.refresh_token);
      }

      console.log('✅ Token refreshed');
      return response.token;
    } catch (error) {
      console.error('❌ Token refresh failed:', error);
      await this.clearStoredAuth();
      return null;
    }
  }

  /**
   * Logout user and clear stored credentials
   */
  async logout(): Promise<void> {
    if (MOCK_MODE) {
      console.log('🎭 Mock logout');
      await this.clearStoredAuth();
      console.log('✅ Mock logout successful');
      return;
    }

    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('❌ Logout error:', error);
    } finally {
      await this.clearStoredAuth();
      console.log('✅ Logout successful');
    }
  }

  /**
   * Get current user from API
   */
  async getCurrentUser(): Promise<User | null> {
    if (MOCK_MODE) {
      const storedUser = await this.getStoredUser();
      console.log('🎭 Mock getCurrentUser:', storedUser?.email);
      return storedUser;
    }

    try {
      const response = await api.get<{ data: User }>('/auth/user');
      return response.data;
    } catch (error) {
      console.error('❌ Get current user error:', error);
      return null;
    }
  }

  /**
   * Get stored user data from secure storage
   */
  async getStoredUser(): Promise<User | null> {
    try {
      const userData = await SecureStore.getItemAsync('user_data');
      if (userData) {
        return JSON.parse(userData);
      }
      return null;
    } catch (error) {
      console.error('❌ Get stored user error:', error);
      return null;
    }
  }

  /**
   * Get stored auth token from secure storage
   */
  async getStoredToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync('auth_token');
    } catch (error) {
      console.error('❌ Get stored token error:', error);
      return null;
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getStoredToken();
    return !!token;
  }

  /**
   * Clear all stored auth data
   */
  private async clearStoredAuth(): Promise<void> {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('refresh_token');
    await SecureStore.deleteItemAsync('user_data');
  }
}

export default new AuthService();
