// Renders a page of the standard from the shared legacy code and one language's text catalogue.
// Runs at build time, so the page is delivered as HTML.
import method from '@/legacy/method.js';
import agents from '@/legacy/agents.js';
import estimate from '@/legacy/estimate.js';
import fieldtests from '@/legacy/fieldtests.js';
import live from '@/legacy/live.js';
import { BASE, PAGES, type Locale, type Page } from '@/i18n/routing';

export type Catalog = Record<string, string>;
const MODULES = { method, agents, estimate, fieldtests, live } as const;
export type LegacyFile = keyof typeof MODULES;
const ORDER: LegacyFile[] = ['method', 'agents', 'estimate', 'fieldtests', 'live'];
// Which files' interactive diagrams each page uses on the reader's device.
export const NEEDS: Record<Page | 'home', LegacyFile[]> = { home: ['method', 'estimate'], method: ['method', 'estimate'], agents: ['agents'], estimate: ['estimate'], tests: ['fieldtests', 'live'] };

export async function catalog(locale: Locale, file: LegacyFile): Promise<Catalog> {
  return (await import(`../messages/${locale}/legacy-${file}.json`)).default as Catalog;
}

const OLD_SITE = (locale: Locale) => `https://santiagoapp.github.io/tandem/${locale === 'en' ? '' : locale + '/'}`;
const isPage = (x: string): x is Page => (PAGES as readonly string[]).includes(x);

// Old links were "#page/section". Point them at the new addresses, or at the current site for what has not moved.
function links(html: string, locale: Locale) {
  return html.replace(/<a ([^>]*?)href="#([^"]*)"([^>]*)>/g, (_m, a: string, target: string, b: string) => {
    const rest = a + b, jump = /data-jump="([^"]*)"/.exec(rest), go = /data-goto="([^"]*)"/.exec(rest);
    const attrs = rest.replace(/\s*data-(jump|goto|settrack)="[^"]*"/g, '');
    if (jump) return `<a ${attrs} href="#${jump[1]}">`;
    const [page, sec] = target.split('/'), hash = go ? go[1] : sec;
    if (page === 'map' || page === '') return `<a ${attrs} href="${BASE}/${locale}/${hash ? '#' + hash : ''}">`;
    if (isPage(page)) return `<a ${attrs} href="${BASE}/${locale}/${page}/${hash ? '#' + hash : ''}">`;
    return `<a ${attrs} href="${OLD_SITE(locale)}#${target}" data-old="1">`;
  });
}
// Sections get addresses by position, the same in every language.
function sections(html: string) {
  let n = 0; const toc: { id: string; label: string }[] = [];
  const out = html.replace(/<section class="block"([^>]*)>(\s*<h2>(?:<small>[^<]*<\/small>)?([^<]*)<\/h2>)?/g, (_m, attrs: string, h2: string | undefined, label: string | undefined) => {
    n++; const has = /id="([^"]*)"/.exec(attrs), id = has ? has[1] : 's' + n;
    if (label && label.trim()) toc.push({ id, label: label.trim() });
    return `<section class="block"${has ? attrs : attrs + ` id="${id}"`}>${h2 || ''}`;
  });
  return { html: out, toc };
}

export async function renderPage(locale: Locale, page: Page) {
  const w: Record<string, any> = { PATH_DEMOS: {} };
  for (const f of ORDER) { const cat = await catalog(locale, f); MODULES[f](w, (k: number) => cat[String(k)]); }
  const raw: string = page === 'method' ? w.PATH_METHOD.html({ done: {} }, []) : page === 'agents' ? w.PATH_AGENTS.html() : page === 'estimate' ? w.PATH_EST.html() : w.PATH_FIELD.html();
  const { html, toc } = sections(links(raw.replace(/<nav class="pager">[\s\S]*?<\/nav>/, ''), locale));
  return { html, toc, version: w.TANDEM.version as string, rules: (w.PATH_METHOD.RULES as unknown[]).length };
}
export async function version(locale: Locale) { const w: Record<string, any> = { PATH_DEMOS: {} }; const cat = await catalog(locale, 'method'); MODULES.method(w, (k: number) => cat[String(k)]); return { version: w.TANDEM.version as string, date: w.TANDEM.date as string }; }
export async function catalogs(locale: Locale, files: LegacyFile[]) { const out: Partial<Record<LegacyFile, Catalog>> = {}; for (const f of files) out[f] = await catalog(locale, f); return out; }
