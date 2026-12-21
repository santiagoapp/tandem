// Checks that the shared code plus a language's catalogue renders exactly what that language's old file rendered.
import fs from 'node:fs';
import vm from 'node:vm';
const LANGS = ['en', 'es', 'zh'], ORDER = ['method', 'agents', 'estimate', 'fieldtests', 'live'];
const pages = w => ({ method: () => w.PATH_METHOD.html({ done: {} }, []), agents: () => w.PATH_AGENTS.html(), estimate: () => w.PATH_EST.html(), tests: () => w.PATH_FIELD.html() });
let bad = 0;
for (const L of LANGS) {
  const a = { PATH_DEMOS: {} }, b = { PATH_DEMOS: {} };
  for (const f of ORDER) {   // the old way: that language's own copy
    let s = fs.readFileSync(`legacy-src/${L}/${f}.js`, 'utf8'); vm.runInNewContext(s, { window: a, document: {} }); }
  for (const f of ORDER) {   // the new way: shared code and a catalogue
    const m = await import(`../legacy/${f}.js`), cat = JSON.parse(fs.readFileSync(`messages/${L}/legacy-${f}.json`, 'utf8')); m.default(b, k => cat[k]); }
  const pa = pages(a), pb = pages(b);
  for (const p of Object.keys(pa)) { const x = pa[p](), y = pb[p](); if (x !== y) { bad++; let i = 0; while (x[i] === y[i]) i++; console.log(`DIFF ${L} ${p} at ${i}:\n  old: ${x.slice(i - 40, i + 80)}\n  new: ${y.slice(i - 40, i + 80)}`); } else console.log(`same ${L} ${p} (${x.length} chars)`); }
}
process.exit(bad ? 1 : 0);
