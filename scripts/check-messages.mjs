// Reports translation gaps: keys missing from a language, and texts that are still identical to English.
import fs from 'node:fs';

const LANGS = ['es', 'zh'], files = fs.readdirSync('messages/en').filter(f => f.endsWith('.json'));
const flat = (o, p = '', out = {}) => { for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object') flat(v, p + k + '.', out); else out[p + k] = v; } return out; };
let missing = 0, extra = 0;
for (const f of files) {
  const en = flat(JSON.parse(fs.readFileSync(`messages/en/${f}`, 'utf8')));
  for (const L of LANGS) {
    const p = `messages/${L}/${f}`;
    if (!fs.existsSync(p)) { console.log(`${L}: ${f} is missing entirely`); missing += Object.keys(en).length; continue; }
    const tr = flat(JSON.parse(fs.readFileSync(p, 'utf8')));
    const miss = Object.keys(en).filter(k => !(k in tr)), ext = Object.keys(tr).filter(k => !(k in en));
    const same = Object.keys(en).filter(k => k in tr && tr[k] === en[k] && /[a-z]{4,} [a-z]{4,} [a-z]{4,}/i.test(String(en[k])));
    missing += miss.length; extra += ext.length;
    console.log(`${L} ${f}: ${Object.keys(tr).length} texts, ${miss.length} missing, ${ext.length} not in English, ${same.length} identical to English`);
    miss.slice(0, 5).forEach(k => console.log(`   missing ${k}: ${String(en[k]).slice(0, 70)}`));
  }
}
console.log(missing || extra ? `\n${missing} missing, ${extra} extra` : '\nEvery language has every key.');
process.exit(missing ? 1 : 0);
