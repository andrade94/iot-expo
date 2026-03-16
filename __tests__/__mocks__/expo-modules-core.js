/* global jest */
/**
 * Mock for expo-modules-core
 * Provides stub implementations for testing
 */

module.exports = {
  requireNativeModule: jest.fn(() => ({})),
  requireOptionalNativeModule: jest.fn(() => null),
  EventEmitter: jest.fn(() => ({
    addListener: jest.fn(),
    removeListener: jest.fn(),
    emit: jest.fn(),
  })),
  NativeModulesProxy: {},
  Platform: {
    OS: 'ios',
    select: jest.fn((obj) => obj.ios || obj.default),
  },
  // Refs module
  default: {
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  },
};
