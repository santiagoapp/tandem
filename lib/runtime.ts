// Shared by the build (to pre-render pages) and the reader's device (to run the diagrams and remember progress).
// It loads the legacy code once, with one language's text.
import content from '@/legacy/content.js';
import ailabs from '@/legacy/ailabs.js';
import flaws from '@/legacy/flaws.js';
import glossary from '@/legacy/glossary.js';
import extra from '@/legacy/extra.js';
import extra2 from '@/legacy/extra2.js';
import demos from '@/legacy/demos.js';
import sessions from '@/legacy/sessions.js';
import visuals from '@/legacy/visuals.js';
import algos from '@/legacy/algos.js';
import algos2 from '@/legacy/algos2.js';
import thread from '@/legacy/thread.js';
import method from '@/legacy/method.js';
import agents from '@/legacy/agents.js';
import estimate from '@/legacy/estimate.js';
import fieldtests from '@/legacy/fieldtests.js';
import live from '@/legacy/live.js';
import app from '@/legacy/app.js';
import { BASE } from '@/i18n/routing';

// In the order the old page loaded them.
const MODULES = { content, ailabs, flaws, glossary, extra, extra2, demos, sessions, visuals, algos, algos2, thread, method, agents, estimate, fieldtests, live, app };
export const FILES = Object.keys(MODULES) as (keyof typeof MODULES)[];
export type Catalogs = Record<string, Record<string, string>>;
export type Lesson = { id: string; title: string; q?: string; rank?: string };
export type Stage = { id: string; title: string; short: string; line: string; tagline?: string; lessons: Lesson[] };
export type App = { stages: Stage[]; state: { done: Record<string, boolean>; track?: string }; load(): void; paint(): void; render(id: string, lesson?: string): string; mount(el: Element): void; peek(target: string): boolean };

export function install(w: Record<string, any>, catalogs: Catalogs): App {
  w.PATH_DEMOS = w.PATH_DEMOS || {};
  for (const f of FILES) { const cat = catalogs[f]; MODULES[f](w, (k: number) => cat[String(k)]); }
  return w.__APP as App;
}

// The pages that are not chapters.
export const STD = ['method', 'agents', 'estimate', 'tests', 'path', 'glossary'];

// Old links were "#page/section" or "#chapter/lesson". This gives the new address.
export function hrefFor(target: string, locale: string, stages: Stage[]): string | null {
  const [a, b] = target.split('/'), root = `${BASE}/${locale}/`;
  if (!a || a === 'map') return root + (b ? '#' + b : '');
  if (STD.includes(a)) return root + a + '/' + (b ? '#' + b : '');
  const st = stages.find(s => s.id === a); if (!st) return null;
  if (b && st.lessons.some(l => l.id === b)) return root + a + '/' + b + '/';
  return root + a + '/' + (b ? '#' + b : '');
}

export function transform(html: string, locale: string, stages: Stage[]) {
  let out = html.replace(/<a ([^>]*?)href="#([^"]*)"([^>]*)>/g, (m, a: string, target: string, b: string) => {
    const rest = a + b, jump = /data-jump="([^"]*)"/.exec(rest), go = /data-goto="([^"]*)"/.exec(rest);
    const attrs = rest.replace(/\s*data-(jump|goto)="[^"]*"/g, '');
    if (jump) return `<a ${attrs} href="#${jump[1]}">`;
    const href = hrefFor(go ? (target.split('/')[0] || 'map') + '/' + go[1] : target, locale, stages);
    return href ? `<a ${attrs} href="${href}" data-ref="${go ? (target.split('/')[0] || 'map') + '/' + go[1] : target}">` : m;
  });
  let n = 0;   // sections get addresses by position, the same in every language
  out = out.replace(/<section class="block"([^>]*)>/g, (_m, attrs: string) => { n++; return /\sid="/.test(attrs) ? `<section class="block"${attrs}>` : `<section class="block"${attrs} id="s${n}">`; });
  return out;
}
