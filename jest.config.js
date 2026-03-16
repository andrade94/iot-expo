module.exports = {
  projects: [
    // Integration tests (services, API) - use Node environment
    {
      displayName: 'integration',
      testEnvironment: '<rootDir>/__tests__/customEnvironment.js',
      transform: {
        '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
      },
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
      ],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
      },
      setupFilesAfterEnv: ['<rootDir>/__tests__/setup.ts'],
      testMatch: ['**/__tests__/integration/**/*.test.ts'],
    },
    // Hook tests - use jsdom environment for React hooks
    {
      displayName: 'hooks',
      testEnvironment: 'jsdom',
      transform: {
        '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
      },
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
      ],
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/$1',
      },
      setupFilesAfterEnv: ['<rootDir>/__tests__/setup.ts'],
      testMatch: ['**/__tests__/hooks/**/*.test.ts'],
    },
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts', '!src/types/**/*'],
};
