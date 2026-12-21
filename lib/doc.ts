// The chapters written as structured text (messages/<locale>/<name>.json) rather than as legacy code.
import { BASE, type Locale } from '@/i18n/routing';

export type Block = { p: string } | { ul: string[] } | { table: { head: string[]; rows: string[][] } } | { link: { href: string; small: string; title: string; text: string } } | { pre: { title: string; text: string } } | { rules: string } | { demo: string };
export type Section = { id: string; small: string; title: string; blocks: Block[] };
export type Doc = { title: string; pills: string[]; lede: string; sections: Section[]; [extra: string]: unknown };
export const DOCS = ['scope', 'method', 'agents', 'watch', 'project', 'costs', 'rules', 'compare'] as const;
export type DocName = (typeof DOCS)[number];

// Links inside the text are written "/page/#section". Give them the site's base path and the reader's language.
const links = (html: string, locale: string) => html.replace(/href="\/([^"]*)"/g, (_m, path: string) => `href="${BASE}/${locale}/${path}"`);
const deep = (v: unknown, locale: string): unknown => typeof v === 'string' ? links(v, locale) : Array.isArray(v) ? v.map(x => deep(x, locale)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'href' && typeof x === 'string' ? `${BASE}/${locale}${x}` : deep(x, locale)])) : v;

export async function loadDoc(locale: Locale, name: DocName): Promise<Doc> {
  // A chapter that has not been translated yet is shown in English. "npm run check" reports the gap.
  let raw: unknown; try { raw = (await import(`../messages/${locale}/${name}.json`)).default; } catch { raw = (await import(`../messages/en/${name}.json`)).default; }
  return deep(raw, locale) as Doc;
}
