import type { LanguageDetectorModule } from 'i18next';
import { getLocales } from 'expo-localization';
import { appStorage, StorageKeys } from '@/src/lib/storage';

const SUPPORTED_LANGUAGES = ['en', 'es'];

/**
 * Synchronous language detector using MMKV + expo-localization.
 * 1. Check MMKV for a user-selected language
 * 2. Fall back to the device locale
 * 3. Default to 'en'
 */
export const languageDetector: LanguageDetectorModule = {
  type: 'languageDetector',

  detect(): string {
    // 1. Check MMKV for saved preference
    const stored = appStorage.getString(StorageKeys.APP_LANGUAGE);
    if (stored && SUPPORTED_LANGUAGES.includes(stored)) {
      return stored;
    }

    // 2. Check device locale
    const locales = getLocales();
    if (locales.length > 0) {
      const deviceLang = locales[0].languageCode;
      if (deviceLang && SUPPORTED_LANGUAGES.includes(deviceLang)) {
        return deviceLang;
      }
    }

    // 3. Fallback
    return 'en';
  },

  cacheUserLanguage(language: string) {
    appStorage.setString(StorageKeys.APP_LANGUAGE, language);
  },
};
