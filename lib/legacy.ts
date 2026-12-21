// Build-time side: pre-renders the standard's pages from the legacy code and one language's catalogue.
import { install, render, transform, FILES, type Catalogs, type Index, type Page } from './runtime';
import { type Locale } from '@/i18n/routing';

const cache = new Map<string, Promise<{ w: Record<string, any>; idx: Index }>>();
async function boot(locale: Locale) {
  const catalogs: Catalogs = {};
  for (const f of FILES) catalogs[f] = (await import(`../messages/${locale}/legacy-${f}.json`)).default;
  const idx = (await import(`./curriculum/${locale}.json`)).default as Index;
  // The legacy code expects a browser. At build time it gets the little it touches while defining itself.
  const w: Record<string, any> = { PATH_DEMOS: {}, addEventListener() {}, location: { hash: '' }, history: {} };
  w.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], documentElement: { lang: locale }, body: {} };
  return { w: install(w, catalogs), idx };
}
const runtime = (locale: Locale) => { let p = cache.get(locale); if (!p) { p = boot(locale); cache.set(locale, p); } return p; };

export async function renderPage(locale: Locale, page: Page) {
  const { w, idx } = await runtime(locale);
  return transform(render(w, page, { done: {}, skill: {}, quiz: {} }, idx), locale, idx);
}
export async function site(locale: Locale) {
  const { w, idx } = await runtime(locale);
  return { version: w.TANDEM.version as string, date: w.TANDEM.date as string, rules: (w.PATH_METHOD.RULES as unknown[]).length, idx };
}
// The overview: four fragments of text with diagrams in them, kept from the original overview.
export async function homeHtml(locale: Locale) {
  const { idx } = await runtime(locale), s = await site(locale), h = (await import(`../messages/${locale}/home.json`)).default as Record<string, string>;
  const hero = h.hero.replace('{version}', s.version).replace('{date}', s.date).replace('{chapters}', String(idx.chapters.length)).replace('{lessons}', String(idx.chapters.reduce((a, c) => a + c.lessons.length, 0)));
  return transform(hero + h.cycle + h.method + h.product, locale, idx);
}
