// Configuration file for environment variables

// API Configuration
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api';
export const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000');

// Development Settings
export const DEBUG_MODE = process.env.EXPO_PUBLIC_DEBUG_MODE === 'true' || __DEV__;
export const LOG_API_CALLS = process.env.EXPO_PUBLIC_LOG_API_CALLS === 'true' || __DEV__;

export const ENV = process.env.EXPO_PUBLIC_ENV || (__DEV__ ? 'development' : 'production');

// Validate configuration on startup
function validateConfig() {
  const warnings: string[] = [];

  // Check API URL format
  if (!API_URL.startsWith('http://') && !API_URL.startsWith('https://')) {
    warnings.push(`API_URL "${API_URL}" should start with http:// or https://`);
  }

  // Warn about localhost in production
  if (!__DEV__ && (API_URL.includes('localhost') || API_URL.includes('127.0.0.1'))) {
    warnings.push('API_URL points to localhost in production — this will not work on devices');
  }

  // Check timeout is reasonable
  if (isNaN(API_TIMEOUT) || API_TIMEOUT < 1000 || API_TIMEOUT > 120000) {
    warnings.push(`API_TIMEOUT ${API_TIMEOUT}ms is unusual (expected 1000-120000)`);
  }

  if (warnings.length > 0) {
    console.warn('⚠️ Configuration warnings:');
    warnings.forEach((w) => console.warn(`  - ${w}`));
  }
}

// Log and validate configuration in development
if (__DEV__) {
  console.log('📱 App Configuration:');
  console.log('  API URL:', API_URL);
  console.log('  Environment:', ENV);
  console.log('  Debug Mode:', DEBUG_MODE);
  console.log('  Log API Calls:', LOG_API_CALLS);
}

validateConfig();
