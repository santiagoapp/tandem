// Shared by the build (to pre-render pages) and the reader's device (to run the diagrams).
// It loads the standard's page and diagram code once, with one language's text.
import method from '@/legacy/method.js';
import agents from '@/legacy/agents.js';
import estimate from '@/legacy/estimate.js';
import product from '@/legacy/product.js';
import journey from '@/legacy/journey.js';
import { BASE, ROUTE } from '@/i18n/routing';

const MODULES = { method, agents, estimate, product, journey };
export const FILES = Object.keys(MODULES) as (keyof typeof MODULES)[];
export type Catalogs = Record<string, Record<string, string>>;
// The curriculum lives on its own site. This index of its chapters and lessons is what the standard needs to link to it.
export type Index = { chapters: { id: string; n: number; title: string; short: string; line: string; lessons: { id: string; title: string }[] }[]; aliases: Record<string, string> };
export const PAGES = ['estimate'] as const;
// Every page of the standard that has its own address.
export const LOCAL = ['scope', 'method', 'agents', 'watch', 'project', 'costs', 'estimate', 'rules', 'compare'];
export type Page = (typeof PAGES)[number];
export type State = { done: Record<string, boolean>; skill: Record<string, number>; quiz: Record<string, number> };

export function install(w: Record<string, any>, catalogs: Catalogs) {
  w.PATH_DEMOS = w.PATH_DEMOS || {};
  for (const f of FILES) { const cat = catalogs[f]; MODULES[f](w, (k: number) => cat[String(k)]); }
  return w;
}

// Old links were "#page/section" or "#chapter/lesson". This gives the address, here or on the curriculum's site.
export function hrefFor(target: string, locale: string, idx: Index): string | null {
  const here = `${BASE}/${locale}/`, there = `${ROUTE}/${locale}/`;
  const alias = idx.aliases[target.split('/').slice(0, 2).join('/')]; if (alias != null) target = alias;
  const [a, b, c] = target.split('/');
  if (a === 'curriculum' || (a === 'map' && b === 's-route')) return there;
  if (!a || a === 'map') return here + (b ? '#' + b : '');
  if (a === 'tests') return here;
  if (LOCAL.includes(a)) return here + a + '/' + (b ? '#' + b : '');
  if (a === 'path' || a === 'glossary') return there + a + '/';
  const ch = idx.chapters.find(x => x.id === a); if (!ch) return null;
  if (b && ch.lessons.some(l => l.id === b)) return there + a + '/' + b + '/' + (c ? '#' + c : '');
  return there + a + '/' + (b ? '#' + b : '');
}

export function transform(html: string, locale: string, idx: Index) {
  let out = html.replace(/<a ([^>]*?)href="#([^"]*)"([^>]*)>/g, (m, a: string, target: string, b: string) => {
    const rest = a + b, jump = /data-jump="([^"]*)"/.exec(rest), go = /data-goto="([^"]*)"/.exec(rest);
    const attrs = rest.replace(/\s*data-(jump|goto|settrack)="[^"]*"/g, '');
    if (jump && jump[1] !== 's-route') return `<a ${attrs} href="#${jump[1]}">`;
    const href = hrefFor(jump ? 'curriculum' : go ? (target.split('/')[0] || 'map') + '/' + go[1] : target, locale, idx);
    return href ? `<a ${attrs} href="${href}">` : m;
  });
  let n = 0;   // sections get addresses by position, the same in every language
  out = out.replace(/<section class="block"([^>]*)>/g, (_m, attrs: string) => { n++; return /\sid="/.test(attrs) ? `<section class="block"${attrs}>` : `<section class="block"${attrs} id="s${n}">`; });
  return out;
}

// The estimator's page, as HTML.
export function render(w: Record<string, any>, _page: Page): string {
  return (w.PATH_EST.html() as string).replace(/<nav class="pager">[\s\S]*?<\/nav>/, '');
}
