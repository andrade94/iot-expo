/**
 * Authentication Integration Tests
 * Test authentication service with mock API responses
 */

import authService from '../../src/services/auth';
import api from '../../src/services/api';
import * as SecureStore from 'expo-secure-store';

// Mock the API module
jest.mock('../../src/services/api');

describe('Authentication Service', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should successfully login and store credentials', async () => {
      const mockUser = {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      };

      const mockResponse = {
        data: {
          token: 'test-token-123',
          user: mockUser,
        },
      };

      // Mock API response
      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      // Execute login
      const result = await authService.login('test@example.com', 'password123');

      // Verify API was called correctly
      expect(api.post).toHaveBeenCalledWith('/login', expect.objectContaining({
        email: 'test@example.com',
        password: 'password123',
        device_name: expect.any(String),
      }));

      // Verify credentials were stored
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('auth_token', 'test-token-123');
      expect(SecureStore.setItemAsync).toHaveBeenCalledWith('user_data', JSON.stringify(mockUser));

      // Verify response
      expect(result).toEqual(mockResponse.data);
    });

    it('should handle login errors', async () => {
      const mockError = {
        response: {
          status: 422,
          data: {
            message: 'Invalid credentials',
            errors: {
              email: ['The provided credentials are incorrect.'],
            },
          },
        },
      };

      (api.post as jest.Mock).mockRejectedValue(mockError);

      await expect(authService.login('wrong@example.com', 'wrongpass')).rejects.toThrow(
        'The provided credentials are incorrect.'
      );
    });
  });

  describe('logout', () => {
    it('should successfully logout and clear credentials', async () => {
      (api.post as jest.Mock).mockResolvedValue({});

      await authService.logout();

      // Verify API was called
      expect(api.post).toHaveBeenCalledWith('/logout');

      // Verify credentials were cleared
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth_token');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('user_data');
    });

    it('should clear credentials even if API call fails', async () => {
      (api.post as jest.Mock).mockRejectedValue(new Error('Network error'));

      await authService.logout();

      // Verify credentials were still cleared
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('auth_token');
      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('user_data');
    });
  });

  describe('getCurrentUser', () => {
    it('should fetch current user from API', async () => {
      const mockUser = {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      };

      (api.get as jest.Mock).mockResolvedValue({
        data: { user: mockUser },
      });

      const user = await authService.getCurrentUser();

      expect(api.get).toHaveBeenCalledWith('/user');
      expect(user).toEqual(mockUser);
    });

    it('should return null on error', async () => {
      (api.get as jest.Mock).mockRejectedValue(new Error('Unauthorized'));

      const user = await authService.getCurrentUser();

      expect(user).toBeNull();
    });
  });

  describe('getStoredUser', () => {
    it('should retrieve stored user data', async () => {
      const mockUser = {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      };

      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(JSON.stringify(mockUser));

      const user = await authService.getStoredUser();

      expect(SecureStore.getItemAsync).toHaveBeenCalledWith('user_data');
      expect(user).toEqual(mockUser);
    });

    it('should return null if no stored user', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

      const user = await authService.getStoredUser();

      expect(user).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('test-token');

      const isAuth = await authService.isAuthenticated();

      expect(isAuth).toBe(true);
    });

    it('should return false when no token exists', async () => {
      (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);

      const isAuth = await authService.isAuthenticated();

      expect(isAuth).toBe(false);
    });
  });
});
