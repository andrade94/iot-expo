import { useTranslation } from 'react-i18next';
import { appStorage, StorageKeys } from '@/src/lib/storage';

const LANGUAGES = ['en', 'es'] as const;
type Language = (typeof LANGUAGES)[number];

/**
 * Convenience hook for language switching.
 */
export function useLanguage() {
  const { i18n } = useTranslation();

  const currentLanguage = (i18n.language ?? 'en') as Language;

  const setLanguage = (lang: Language) => {
    i18n.changeLanguage(lang);
    appStorage.setString(StorageKeys.APP_LANGUAGE, lang);
  };

  const toggleLanguage = () => {
    const next = currentLanguage === 'en' ? 'es' : 'en';
    setLanguage(next);
  };

  return { currentLanguage, setLanguage, toggleLanguage, languages: LANGUAGES };
}
