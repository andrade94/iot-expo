import enCommon from '@/src/translations/en/common.json';
import enAuth from '@/src/translations/en/auth.json';
import enTabs from '@/src/translations/en/tabs.json';
import enValidation from '@/src/translations/en/validation.json';
import enErrors from '@/src/translations/en/errors.json';
import enAlerts from '@/src/translations/en/alerts.json';
import enWorkOrders from '@/src/translations/en/workOrders.json';
import enSites from '@/src/translations/en/sites.json';

import esCommon from '@/src/translations/es/common.json';
import esAuth from '@/src/translations/es/auth.json';
import esTabs from '@/src/translations/es/tabs.json';
import esValidation from '@/src/translations/es/validation.json';
import esErrors from '@/src/translations/es/errors.json';
import esAlerts from '@/src/translations/es/alerts.json';
import esWorkOrders from '@/src/translations/es/workOrders.json';
import esSites from '@/src/translations/es/sites.json';

export const resources = {
  en: {
    common: enCommon,
    auth: enAuth,
    tabs: enTabs,
    validation: enValidation,
    errors: enErrors,
    alerts: enAlerts,
    workOrders: enWorkOrders,
    sites: enSites,
  },
  es: {
    common: esCommon,
    auth: esAuth,
    tabs: esTabs,
    validation: esValidation,
    errors: esErrors,
    alerts: esAlerts,
    workOrders: esWorkOrders,
    sites: esSites,
  },
} as const;

export type AppResources = (typeof resources)['en'];
