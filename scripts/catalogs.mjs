// Packs each language's text into one file for the browser. Run after editing messages/.
import fs from 'node:fs';
const LANGS = ['en', 'es', 'zh'];
fs.mkdirSync('public/catalogs', { recursive: true });
for (const L of LANGS) { const all = {};
  for (const f of fs.readdirSync(`messages/${L}`).filter(x => x.startsWith('legacy-'))) all[f.slice(7, -5)] = JSON.parse(fs.readFileSync(`messages/${L}/${f}`, 'utf8'));
  fs.writeFileSync(`public/catalogs/${L}.json`, JSON.stringify(all)); }
console.log('catalogs written');
