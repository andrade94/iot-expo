import enCommon from '@/src/translations/en/common.json';
import enAuth from '@/src/translations/en/auth.json';
import enTabs from '@/src/translations/en/tabs.json';
import enValidation from '@/src/translations/en/validation.json';
import enErrors from '@/src/translations/en/errors.json';

import esCommon from '@/src/translations/es/common.json';
import esAuth from '@/src/translations/es/auth.json';
import esTabs from '@/src/translations/es/tabs.json';
import esValidation from '@/src/translations/es/validation.json';
import esErrors from '@/src/translations/es/errors.json';

export const resources = {
  en: {
    common: enCommon,
    auth: enAuth,
    tabs: enTabs,
    validation: enValidation,
    errors: enErrors,
  },
  es: {
    common: esCommon,
    auth: esAuth,
    tabs: esTabs,
    validation: esValidation,
    errors: esErrors,
  },
} as const;

export type AppResources = (typeof resources)['en'];
