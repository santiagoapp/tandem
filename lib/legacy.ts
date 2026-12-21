// Build-time side: pre-renders every page from the legacy code and one language's catalogue.
import { install, transform, FILES, type App, type Catalogs } from './runtime';
import { type Locale } from '@/i18n/routing';

const cache = new Map<string, Promise<{ app: App; w: Record<string, any> }>>();

async function boot(locale: Locale) {
  const catalogs: Catalogs = {};
  for (const f of FILES) catalogs[f] = (await import(`../messages/${locale}/legacy-${f}.json`)).default;
  // The legacy code expects a browser. At build time it gets the little it touches while defining itself.
  const w: Record<string, any> = { PATH_DEMOS: {}, addEventListener() {}, location: { hash: '' }, history: {} };
  w.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], documentElement: { lang: locale }, body: { classList: { toggle() {} } } };
  return { app: install(w, catalogs), w };
}
export function runtime(locale: Locale) { let p = cache.get(locale); if (!p) { p = boot(locale); cache.set(locale, p); } return p; }

export async function renderPage(locale: Locale, id: string, lesson?: string) {
  const { app } = await runtime(locale);
  return transform(app.render(id, lesson), locale, app.stages);
}
export async function site(locale: Locale) {
  const { app, w } = await runtime(locale);
  return { aliases: w.PATH_THREAD.ALIAS as Record<string, string>, version: w.TANDEM.version as string, chapters: app.stages.map((s, n) => ({ id: s.id, n, title: s.title, short: s.short, line: s.line, lessons: s.lessons.map(l => ({ id: l.id, title: l.title })) })) };
}
