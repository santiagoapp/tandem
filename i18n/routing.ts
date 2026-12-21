import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({ locales: ['en', 'es', 'zh'], defaultLocale: 'en', localePrefix: 'always' });
export type Locale = (typeof routing.locales)[number];
export const BASE = '/tandem';
// The curriculum that teaches this standard lives on its own site.
export const ROUTE = 'https://santiagoapp.github.io/engineer-route';



// The standard's pages in reading order.
export const ORDER = ['home', 'scope', 'method', 'agents', 'watch', 'project', 'costs', 'estimate', 'rules', 'compare'] as const;
