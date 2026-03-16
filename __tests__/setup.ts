/**
 * Jest Test Setup
 * Configure global test environment
 */

// Mock expo-secure-store
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Mock expo-device
jest.mock('expo-device', () => ({
  modelName: 'Test Device',
  osName: 'Test OS',
}));

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  // Keep error for debugging
  error: console.error,
};

// Set test environment variables
Object.defineProperty(process.env, 'NODE_ENV', { value: 'test', writable: true });
process.env.EXPO_PUBLIC_API_URL = 'http://test-api.example.com/api';
process.env.EXPO_PUBLIC_ENV = 'test';
process.env.EXPO_PUBLIC_DEBUG_MODE = 'false';
process.env.EXPO_PUBLIC_LOG_API_CALLS = 'false';
