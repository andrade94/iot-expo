import { ExpoConfig, ConfigContext } from 'expo/config';

const IS_DEV = process.env.EXPO_PUBLIC_ENV === 'development';
const IS_PREVIEW = process.env.EXPO_PUBLIC_ENV === 'staging';

const getAppName = () => {
  if (IS_DEV) return 'Template (Dev)';
  if (IS_PREVIEW) return 'Template (Preview)';
  return 'Expo Template';
};

const getBundleId = () => {
  if (IS_DEV) return 'com.yourcompany.expomobiletemplate.dev';
  if (IS_PREVIEW) return 'com.yourcompany.expomobiletemplate.preview';
  return 'com.yourcompany.expomobiletemplate';
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: getAppName(),
  slug: 'expo-mobile-template',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'expomobiletemplate',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: getBundleId(),
    associatedDomains: [
      // Universal Links - replace with your domain
      'applinks:yourdomain.com',
      'applinks:*.yourdomain.com',
    ],
    infoPlist: {
      NSCameraUsageDescription: 'This app uses the camera to capture photos.',
      NSPhotoLibraryUsageDescription: 'This app needs access to your photo library.',
      NSLocationWhenInUseUsageDescription:
        'This app uses your location to provide location-based features.',
      NSLocationAlwaysUsageDescription: 'This app uses your location in the background.',
      NSFaceIDUsageDescription: 'This app uses Face ID for secure authentication.',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    edgeToEdgeEnabled: true,
    package: getBundleId(),
    permissions: [
      'android.permission.CAMERA',
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_MEDIA_LOCATION',
      'android.permission.READ_MEDIA_IMAGES',
      'android.permission.READ_MEDIA_VIDEO',
    ],
    // Deep linking intent filters
    intentFilters: [
      {
        action: 'VIEW',
        autoVerify: true,
        data: [
          {
            scheme: 'https',
            host: 'yourdomain.com',
            pathPrefix: '/app',
          },
          {
            scheme: 'https',
            host: '*.yourdomain.com',
            pathPrefix: '/app',
          },
        ],
        category: ['BROWSABLE', 'DEFAULT'],
      },
    ],
  },
  web: {
    bundler: 'metro',
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#0F172A',
      },
    ],
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermission:
          'Allow $(PRODUCT_NAME) to use your location for location-based features.',
      },
    ],
    [
      'expo-camera',
      {
        cameraPermission: 'Allow $(PRODUCT_NAME) to access your camera to capture photos.',
      },
    ],
    [
      'expo-media-library',
      {
        photosPermission: 'Allow $(PRODUCT_NAME) to access your photos.',
        savePhotosPermission: 'Allow $(PRODUCT_NAME) to save photos.',
        isAccessMediaLocationEnabled: true,
      },
    ],
    'expo-secure-store',
    'expo-web-browser',
  ],
  experiments: {
    typedRoutes: true,
  },
  updates: {
    url: 'https://u.expo.dev/YOUR_PROJECT_ID',
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
});
