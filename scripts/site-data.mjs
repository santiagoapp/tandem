// Loads the site's data the way the build does, for scripts that need to inspect it. Usage: import { load } from './site-data.mjs'
import fs from 'node:fs';
export const ORDER = ['content', 'ailabs', 'flaws', 'glossary', 'extra', 'extra2', 'demos', 'sessions', 'visuals', 'algos', 'algos2', 'thread', 'method', 'agents', 'estimate', 'fieldtests', 'live', 'app'];
export function load(locale = 'en') {
  const w = { PATH_DEMOS: {}, addEventListener() {}, location: { hash: '' }, history: {} };
  w.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], documentElement: { lang: locale }, body: { classList: { toggle() {} } } };
  for (const f of ORDER) { const cat = JSON.parse(fs.readFileSync(`messages/${locale}/legacy-${f}.json`, 'utf8'));
    const src = fs.readFileSync(`legacy/${f}.js`, 'utf8').replace('export default function install', 'return function install');
    new Function(src)()(w, k => cat[String(k)]); }
  return w;
}
