import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({ locales: ['en', 'es', 'zh'], defaultLocale: 'en', localePrefix: 'always' });
export type Locale = (typeof routing.locales)[number];
export const BASE = '/tandem/next';
// The pages of the standard, in reading order. The curriculum has not moved to this project yet.
export const PAGES = ['method', 'agents', 'estimate', 'tests'] as const;
export type Page = (typeof PAGES)[number];
