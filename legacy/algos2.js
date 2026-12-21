// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-algos2.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// More algorithm animations, with no code on screen: what each one does, what it costs,
// and when to choose it. Trie, union-find, topological sort, spanning tree, Bloom filter,
// consistent hashing, backtracking, edit distance, greedy scheduling, nearest neighbours,
// Merkle tree, and the chooser.
(function () {
  const D = window.PATH_DEMOS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const box = (x, y, w, h, t, on, sub, cls) => `<rect class="box${on ? ' on' : ''}${cls ? ' ' + cls : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + (sub ? -1 : 4)}">${esc(t)}</text>${sub ? `<text class="sub" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + 12}">${esc(sub)}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, on, cls) => `<line class="edge${on ? ' on' : ''}${cls ? ' ' + cls : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const node = (x, y, t, on, cls) => `<circle class="tn${on ? ' on' : ''}${cls ? ' ' + cls : ''}" cx="${x}" cy="${y}" r="14"/><text text-anchor="middle" x="${x}" y="${y + 4}">${esc(t)}</text>`;
  const PAL = ['var(--l-core)', 'var(--l-build)', 'var(--l-ai)', 'var(--l-product)', 'var(--l-cap)', 'var(--l-sec)'];
  const hash = (str, seed) => { let x = seed >>> 0; for (const c of String(str)) x = (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0; return x; };

  // a step-through: o.frames() returns [{svg, t, m}]
  function stepper(el, o) {
    let F = o.frames(), i = 0, timer = null;
    el.innerHTML = `<div class="hd">${esc(o.hd)}</div>${o.top || ''}<div class="scroll"><svg class="dg" viewBox="0 0 ${o.vb[0]} ${o.vb[1]}" role="img" aria-label="${esc(o.label)}${__(0)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const draw = () => { const f = F[i]; svg.innerHTML = f.svg; cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; out.textContent = `${i + 1} / ${F.length}`; el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === F.length - 1; };
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(1); };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(F.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= F.length - 1) i = 0; ev.target.textContent = __(2); timer = setInterval(() => { if (i >= F.length - 1) { stop(); return; } i++; draw(); }, o.ms || 1500); }
      draw(); });
    draw();
    return { stop, reset() { stop(); F = o.frames(); i = 0; draw(); } };
  }
  // lays out a tree by leaf order; kids(n) returns children
  function layout(root, kids) { const pos = new Map(); let leaf = 0; (function go(nd, d) { const ks = kids(nd); if (!ks.length) { pos.set(nd, [leaf++, d]); return; } ks.forEach(k => go(k, d + 1)); const xs = ks.map(k => pos.get(k)[0]); pos.set(nd, [(xs[0] + xs[xs.length - 1]) / 2, d]); })(root, 0); return { pos, leaves: leaf }; }

  // ---- trie -------------------------------------------------------------------
  D.trie = el => {
    let words = ['car', 'card', 'care', 'cat', 'do', 'dog', 'dot'], prefix = 'ca';
    el.innerHTML = `${__(3)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() {
      const root = { ch: '', c: {}, end: false }; words.forEach(w => { let t = root; for (const ch of w) t = t.c[ch] = t.c[ch] || { ch, c: {}, end: false }; t.end = true; });
      const { pos, leaves } = layout(root, nd => Object.keys(nd.c).sort().map(k => nd.c[k]));
      const XY = nd => { const p = pos.get(nd); return [30 + (p[0] + 0.5) * (660 / leaves), 20 + p[1] * 36]; };
      const path = new Set([root]); let t = root, ok = 0; for (const ch of prefix) { if (!t.c[ch]) { t = null; break; } t = t.c[ch]; path.add(t); ok++; }
      const found = []; if (t) (function go(nd, sofar) { if (nd.end) found.push(sofar); Object.keys(nd.c).sort().forEach(k => go(nd.c[k], sofar + k)); })(t, prefix);
      const under = new Set(); if (t) (function go(nd) { under.add(nd); Object.values(nd.c).forEach(go); })(t);
      let lines = '', dots = ''; (function go(nd) { const [x, y] = XY(nd); Object.values(nd.c).forEach(k => { const [kx, ky] = XY(k); lines += ln(x, y + 14, kx, ky - 14, path.has(k)); go(k); }); dots += node(x, y, nd === root ? '·' : nd.ch, path.has(nd), (nd.end ? 'end' : '') + (under.has(nd) && !path.has(nd) ? ' und' : '')); })(root);
      svg.innerHTML = lines + dots;
      cap.innerHTML = !prefix ? __(4)
        : t ? `${__(7)}${esc(prefix)}${__(8)}${ok}${__(9)}${ok > 1 ? __(5) : ''}${__(10)}${esc(prefix)}${__(11)}${found.slice(0, 8).map(esc).join(', ') || __(6)}${__(12)}${ok}${__(13)}`
          : `${__(15)}${esc(prefix)}${__(16)}${ok}${__(17)}${ok === 1 ? '' : __(14)}${__(18)}`;
    }
    el.querySelector('[data-p]').addEventListener('input', ev => { prefix = ev.target.value.toLowerCase().replace(/[^a-z]/g, ''); draw(); });
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'add') { const w = el.querySelector('[data-w]').value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6); if (w && !words.includes(w) && words.length < 12) { words.push(w); prefix = w; el.querySelector('[data-p]').value = w; } el.querySelector('[data-w]').value = ''; }
      if (a === 'reset') { words = ['car', 'card', 'care', 'cat', 'do', 'dog', 'dot']; prefix = ''; el.querySelector('[data-p]').value = ''; }
      draw(); });
    draw();
  };

  // ---- union-find -------------------------------------------------------------
  D.unionFind = el => {
    const N = 8; let par, timer = null;
    const init = () => { par = Array.from({ length: N }, (_, k) => k); };
    const root = (p, x) => { while (p[x] !== x) x = p[x]; return x; };
    el.innerHTML = `${__(19)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw(f) { const p = f.p, top = { id: -1 }, items = p.map((_, k) => ({ id: k }));
      const { pos, leaves } = layout(top, nd => items.filter(it => nd.id === -1 ? p[it.id] === it.id : p[it.id] === nd.id && it.id !== nd.id));
      const XY = it => { const q = pos.get(it); return [40 + (q[0] + 0.5) * (640 / leaves), 34 + (q[1] - 1) * 56]; };
      let o = '', k = ''; items.forEach(it => { const [x, y] = XY(it); if (p[it.id] !== it.id) { const [px, py] = XY(items[p[it.id]]); k += ln(x, y - 14, px, py + 14, f.hi.includes(it.id) && f.hi.includes(p[it.id])); } o += node(x, y, it.id, f.hi.includes(it.id), p[it.id] === it.id ? 'end' : ''); });
      svg.innerHTML = k + o; cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; out.textContent = `${p.filter((v, i) => v === i).length}${__(21)}${p.filter((v, i) => v === i).length === 1 ? '' : __(20)}`; }
    function run(F) { clearInterval(timer); let i = 0; draw(F[0]); if (F.length > 1) timer = setInterval(() => { i++; draw(F[i]); if (i >= F.length - 1) clearInterval(timer); }, 850); }
    const fr = (hi, t, m) => ({ p: par.slice(), hi, t, m });
    function find(x, F) { const path = [x]; let r = x; while (par[r] !== r) { r = par[r]; path.push(r); } F.push(fr(path, `${__(23)}${x}${__(24)}${path.length > 1 ? __(22) + path.join(' → ') : ''}`, `${__(25)}${r}${__(26)}`));
      if (path.length > 2) { path.forEach(n => { par[n] = r; }); F.push(fr(path, __(27), __(28))); } return r; }
    function size(r) { return par.filter((_, k) => root(par, k) === r).length; }
    function union(a, b, F) { const ra = find(a, F), rb = find(b, F); if (ra === rb) { F.push(fr([a, b], `${a}${__(29)}${b}${__(30)}`, __(31))); return; }
      const [big, small] = size(ra) >= size(rb) ? [ra, rb] : [rb, ra]; par[small] = big; F.push(fr([small, big], `${__(32)}`, `${__(33)}${size(big)}${__(34)}`)); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; const x = Math.min(7, Math.max(0, +el.querySelector('[data-x]').value || 0)), y = Math.min(7, Math.max(0, +el.querySelector('[data-y]').value || 0)), F = [];
      if (a === 'union') union(x, y, F);
      if (a === 'same') { const rx = find(x, F), ry = find(y, F); F.push(fr([x, y, rx, ry], rx === ry ? `${__(35)}${rx}` : `${__(36)}${x}${__(37)}${rx}${__(38)}${y}${__(39)}${ry}`, __(40))); }
      if (a === 'demo') { init(); F.push(fr([], __(41), __(42))); [[0, 1], [2, 3], [4, 5], [1, 3], [6, 7], [5, 7], [0, 7]].forEach(q => union(q[0], q[1], F)); F.push(fr([], __(43), __(44))); }
      if (a === 'reset') { init(); F.push(fr([], __(45), __(46))); }
      if (F.length) run(F); });
    init(); draw(fr([], __(47), __(48)));
    return () => clearInterval(timer);
  };

  // ---- topological sort ---------------------------------------------------
  D.topo = el => {
    const P = { install: [70, 110], lint: [240, 34], test: [240, 110], build: [240, 186], image: [420, 186], deploy: [610, 110] };
    const E = [['install', 'lint'], ['install', 'test'], ['install', 'build'], ['build', 'image'], ['lint', 'deploy'], ['test', 'deploy'], ['image', 'deploy']];
    return stepper(el, { hd: __(49), vb: [720, 240], label: __(50), ms: 2200, frames() {
      const indeg = {}, done = [], F = []; Object.keys(P).forEach(k => { indeg[k] = E.filter(x => x[1] === k).length; });
      const pic = (cur, t, m) => { let o = `<defs><marker id="tpa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
        E.forEach(([a, b]) => { const gone = done.includes(a); o += `<line class="edge${a === cur ? ' on' : ''}${gone && a !== cur ? ' faded' : ''}" x1="${P[a][0] + 50}" y1="${P[a][1]}" x2="${P[b][0] - 57}" y2="${P[b][1]}" marker-end="url(#tpa)"/>`; });
        Object.keys(P).forEach(k => { o += box(P[k][0] - 50, P[k][1] - 21, 100, 42, k, k === cur, done.includes(k) ? __(51) + (done.indexOf(k) + 1) : __(52) + indeg[k], done.includes(k) && k !== cur ? 'dim' : ''); });
        F.push({ svg: o, t, m }); };
      pic(null, __(53), __(54));
      const ready = Object.keys(P).filter(k => indeg[k] === 0);
      while (ready.length) { const k = ready.shift(); done.push(k); const freed = []; E.forEach(([a, b]) => { if (a === k) { indeg[b]--; if (indeg[b] === 0) { ready.push(b); freed.push(b); } } });
        pic(k, `${__(55)}${k}${__(56)}`, `${__(64)}${freed.length ? __(57) + freed.join(__(58)) + __(59) : __(60)}${ready.length > 1 ? __(61) + ready.join(__(62)) + __(63) : ''}`); }
      pic(null, __(65) + done.join(' → '), __(66));
      return F; } }).stop;
  };

  // ---- minimum spanning tree (Kruskal) ----------------------------------------
  D.mst = el => {
    const P = { A: [80, 60], B: [260, 34], C: [450, 60], D: [120, 190], E: [320, 170], F: [520, 196], G: [640, 100] };
    const E = [['A', 'B', 4], ['A', 'D', 3], ['B', 'C', 6], ['B', 'E', 2], ['D', 'E', 5], ['C', 'E', 4], ['C', 'G', 3], ['E', 'F', 7], ['F', 'G', 2], ['C', 'F', 5]];
    return stepper(el, { hd: __(67), vb: [720, 230], label: __(68), ms: 1900, frames() {
      const grp = {}, kept = [], skipped = [], F = []; Object.keys(P).forEach(k => { grp[k] = k; }); let total = 0;
      const pic = (cur, t, m) => { let o = ''; E.forEach(e => { const key = e[0] + e[1], k = kept.includes(key), s = skipped.includes(key); o += `<line class="edge${k ? ' on' : ''}${s ? ' faded' : ''}${cur === key && !k ? ' try' : ''}" x1="${P[e[0]][0]}" y1="${P[e[0]][1]}" x2="${P[e[1]][0]}" y2="${P[e[1]][1]}"/><text class="elabel${k ? ' on' : ''}" text-anchor="middle" x="${(P[e[0]][0] + P[e[1]][0]) / 2 + 9}" y="${(P[e[0]][1] + P[e[1]][1]) / 2 - 6}">${e[2]}</text>`; });
        const gs = [...new Set(Object.values(grp))]; Object.keys(P).forEach(k => { o += `<circle class="tn" style="fill:color-mix(in srgb, ${PAL[gs.indexOf(grp[k]) % 6]} 35%, var(--surface))" cx="${P[k][0]}" cy="${P[k][1]}" r="15"/><text text-anchor="middle" x="${P[k][0]}" y="${P[k][1] + 4}">${k}</text>`; });
        F.push({ svg: o, t, m }); };
      pic(null, __(69), __(70));
      E.slice().sort((a, b) => a[2] - b[2]).forEach(e => { const key = e[0] + e[1];
        if (grp[e[0]] === grp[e[1]]) { skipped.push(key); pic(key, `${e[0]}–${e[1]}${__(71)}${e[2]}${__(72)}`, __(73)); }
        else { const from = grp[e[1]], to = grp[e[0]]; Object.keys(grp).forEach(k => { if (grp[k] === from) grp[k] = to; }); kept.push(key); total += e[2]; pic(key, `${e[0]}–${e[1]}${__(74)}${e[2]}${__(75)}`, `${__(76)}${total}${__(77)}`); } });
      pic(null, `${__(78)}${total}`, __(79));
      return F; } }).stop;
  };

  // ---- Bloom filter -------------------------------------------------------------
  D.bloom = el => {
    const M = 24, seeds = [7, 131, 9173]; let bits, real, last = null;
    const pos = w => seeds.map(sd => hash(w, sd) % M);
    const init = () => { bits = Array(M).fill(0); real = new Set(); ['alice', 'bob', 'carol'].forEach(w => { real.add(w); pos(w).forEach(p => { bits[p] = 1; }); }); last = null; };
    el.innerHTML = `${__(80)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw(t, m) { let o = ''; bits.forEach((b, k) => { const hit = last && last.includes(k); o += `<rect class="bit${b ? ' set' : ''}${hit ? (b ? ' hit' : ' miss') : ''}" x="${14 + k * 29}" y="40" width="25" height="36" rx="5"/><text text-anchor="middle" x="${26.5 + k * 29}" y="63">${b}</text><text class="sub" text-anchor="middle" x="${26.5 + k * 29}" y="94">${k}</text>`; });
      if (last) last.forEach((p, k) => { o += `<text class="sub" text-anchor="middle" x="${26.5 + p * 29}" y="${30 - (last.indexOf(p) !== k ? 12 : 0)}">h${k + 1}↓</text>`; });
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(t)}</b>${m}`; out.textContent = `${real.size}${__(81)}${M}${__(82)}`; }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; let w = (el.querySelector('[data-w]').value || 'x').toLowerCase();
      if (a === 'reset') { init(); draw(__(83), __(84)); return; }
      if (a === 'fp') { const pool = ['dave', 'erin', 'frank', 'grace', 'heidi', 'ivan', 'judy', 'mallory', 'nina', 'oscar', 'peggy', 'quinn', 'rupert', 'sybil', 'trent', 'uma', 'victor', 'wendy', 'xena', 'yuri', 'zed', 'kim', 'lee', 'max', 'noor', 'omar', 'pia', 'raj', 'sam', 'tia']; const hit = pool.find(n => !real.has(n) && pos(n).every(p => bits[p])); if (!hit) { last = null; draw(__(85), __(86)); return; } w = hit; el.querySelector('[data-w]').value = w; }
      last = pos(w);
      if (a === 'add') { real.add(w); last.forEach(p => { bits[p] = 1; }); draw(`${__(87)}${w}${__(88)}${last.join(', ')}${__(89)}`, __(90)); return; }
      const all = last.every(p => bits[p]);
      draw(all ? (real.has(w) ? `${__(91)}${w}${__(92)}` : `${__(93)}${w}${__(94)}`) : `${__(95)}${w}${__(96)}`,
        all ? (real.has(w) ? `${__(97)}${last.join(', ')}${__(98)}` : `${__(99)}${last.join(', ')}${__(100)}`)
          : `${__(101)}${last.filter(p => !bits[p]).join(', ')}${__(102)}`); });
    init(); draw(__(103), __(104));
  };

  // ---- consistent hashing ------------------------------------------------------
  D.ring = el => {
    const SA = [20, 140, 260, 80, 200, 320], KA = [5, 35, 60, 95, 120, 150, 185, 215, 240, 275, 300, 335]; let n = 3, moved = [], msg = null;
    const owner = (k, cnt) => { const act = SA.slice(0, cnt).map((a, i) => [a, i]).sort((x, y) => x[0] - y[0]); return (act.find(s => s[0] >= KA[k]) || act[0])[1]; };
    const modOwner = (k, cnt) => (k * 7 + 3) % cnt;
    el.innerHTML = `${__(105)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const xy = (deg, r) => [190 + r * Math.sin(deg * Math.PI / 180), 125 - r * Math.cos(deg * Math.PI / 180)];
    function draw() { let o = `<circle class="frame" cx="190" cy="125" r="92"/>`;
      KA.forEach((a, k) => { const [x, y] = xy(a, 92), ow = owner(k, n); o += `<circle class="kdot${moved.includes(k) ? ' mv' : ''}" style="fill:${PAL[ow]}" cx="${x}" cy="${y}" r="7"/>`; });
      SA.slice(0, n).forEach((a, i) => { const [x, y] = xy(a, 92), [tx, ty] = xy(a, 116); o += `<rect class="srvn" style="fill:${PAL[i]}" x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5"/><text text-anchor="middle" x="${tx}" y="${ty + 4}">S${i + 1}</text>`; });
      o += `${__(106)}`; SA.slice(0, n).forEach((_, i) => { const c = KA.filter((__, k) => owner(k, n) === i).length; o += `<rect class="srvn" style="fill:${PAL[i]}" x="390" y="${48 + i * 28}" width="${14 + c * 22}" height="18" rx="5"/><text class="sub" x="${412 + c * 22}" y="${61 + i * 28}">S${i + 1}: ${c}</text>`; });
      o += `${__(107)}`;
      svg.innerHTML = o; cap.innerHTML = msg || __(108); out.textContent = `${n}${__(109)}`; }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; const old = n; if (a === 'add' && n < 6) n++; if (a === 'del' && n > 2) n--; if (n === old) return;
      moved = KA.map((_, k) => k).filter(k => owner(k, old) !== owner(k, n)); const naive = KA.filter((_, k) => modOwner(k, old) !== modOwner(k, n)).length;
      msg = `<b>${n > old ? __(110) + n : __(111) + old}${__(112)}${moved.length}${__(113)}${old}${__(114)}${n}${__(115)}${naive}${__(116)}`; draw(); });
    draw();
  };

  // ---- backtracking ---------------------------------------------------------
  D.queens = el => stepper(el, { hd: __(117), vb: [720, 236], label: __(118), ms: 170, frames() {
    const N = 6, cols = [], F = []; let tries = 0, backs = 0;
    const clash = (r, c) => cols.findIndex((cc, rr) => cc === c || Math.abs(cc - c) === Math.abs(rr - r));
    const pic = (tr, bad, t, m) => { let o = ''; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const q = cols[r] === c, isTry = tr && tr[0] === r && tr[1] === c; o += `<rect class="sq${(r + c) % 2 ? ' dk' : ''}${isTry ? (bad ? ' bad' : ' good') : ''}${tr && bad && tr[2] === r && q ? ' bad' : ''}" x="${250 + c * 36}" y="${10 + r * 36}" width="36" height="36"/>${q || isTry ? `<text class="qn" text-anchor="middle" x="${268 + c * 36}" y="${35 + r * 36}">♛</text>` : ''}`; }
      o += `${__(119)}${tries}${__(120)}${backs}${__(121)}`; F.push({ svg: o, t, m }); };
    pic(null, false, __(122), __(123));
    (function solve(r) { if (r === N) return true; for (let c = 0; c < N; c++) { tries++; const k = clash(r, c); if (k >= 0) { pic([r, c, k], true, `${__(124)}${r + 1}${__(125)}${c + 1}${__(126)}`, __(127)); continue; }
        cols[r] = c; pic([r, c], false, `${__(128)}${r + 1}${__(129)}${c + 1}${__(130)}`, __(131)); if (solve(r + 1)) return true; cols.pop(); backs++; pic(null, false, `${__(132)}${r + 1}${__(133)}`, __(134)); } return false; })(0);
    pic(null, false, `${__(135)}${tries}${__(136)}`, __(137));
    return F; } }).stop;

  // ---- edit distance ----------------------------------------------------------
  D.editDist = el => {
    let a = 'kitten', b = 'sitting';
    const st = stepper(el, { hd: __(138), vb: [720, 262], label: __(139), ms: 260,
      top: `${__(140)}`,
      frames() { const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : null)), F = [], cw = 46, ch = 28, x0 = 360 - (m + 2) * cw / 2;
        const pic = (ci, cj, path, t, mm) => { let o = ''; for (let j = 0; j <= m; j++) o += `<text text-anchor="middle" x="${x0 + (j + 1.5) * cw}" y="20">${j ? esc(b[j - 1]) : '∅'}</text>`;
          for (let i = 0; i <= n; i++) { o += `<text text-anchor="middle" x="${x0 + cw / 2}" y="${48 + i * ch}">${i ? esc(a[i - 1]) : '∅'}</text>`; for (let j = 0; j <= m; j++) { const cur = i === ci && j === cj, src = ci !== null && ((i === ci - 1 && j === cj) || (i === ci && j === cj - 1) || (i === ci - 1 && j === cj - 1)), onp = path && path.some(p => p[0] === i && p[1] === j);
            o += `<rect class="dp${cur || onp ? ' cur' : src ? ' src' : ''}" x="${x0 + (j + 1) * cw + 2}" y="${30 + i * ch}" width="${cw - 4}" height="${ch - 4}" rx="5"/><text text-anchor="middle" x="${x0 + (j + 1.5) * cw}" y="${47 + i * ch}">${T[i][j] === null ? '' : T[i][j]}</text>`; } } F.push({ svg: o, t, m: mm }); };
        pic(null, null, null, `${__(141)}${a}${__(142)}${b}${__(143)}`, __(144));
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const same = a[i - 1] === b[j - 1], d = T[i - 1][j - 1] + (same ? 0 : 1), up = T[i - 1][j] + 1, lf = T[i][j - 1] + 1; T[i][j] = Math.min(d, up, lf);
          pic(i, j, null, `${__(145)}${a.slice(0, i)}${__(146)}${b.slice(0, j)}${__(147)}${T[i][j]}`, same ? `${__(148)}${esc(a[i - 1])}${__(149)}` : `${__(150)}${T[i - 1][j - 1]}${__(151)}${T[i - 1][j]}${__(152)}${T[i][j - 1]}${__(153)}`); }
        const path = []; let i = n, j = m; while (i > 0 || j > 0) { path.push([i, j]); if (i > 0 && j > 0 && T[i][j] === T[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { i--; j--; } else if (i > 0 && T[i][j] === T[i - 1][j] + 1) i--; else j--; } path.push([0, 0]);
        pic(null, null, path, `${__(156)}${T[n][m]}${__(157)}${T[n][m] === 1 ? __(154) : __(155)}`, `${__(158)}${n} × ${m}${__(159)}`);
        return F; } });
    el.querySelectorAll('[data-s]').forEach(inp => inp.addEventListener('input', () => { const v = inp.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 7) || 'a'; if (inp.dataset.s === 'a') a = v; else b = v; st.reset(); }));
    return st.stop;
  };

  // ---- greedy interval scheduling -------------------------------------------
  D.intervals = el => stepper(el, { hd: __(160), vb: [720, 236], label: __(161), ms: 1800, frames() {
    const M = [['A', 0, 9], ['B', 1, 3], ['C', 2, 5], ['D', 4, 7], ['E', 6, 9], ['F', 8, 10], ['G', 5, 8], ['H', 9, 12]], F = [], took = [], skip = []; let end = -1;
    const pic = (cur, t, m) => { let o = ''; for (let h = 0; h <= 12; h++) o += `<line class="tick" x1="${70 + h * 50}" y1="14" x2="${70 + h * 50}" y2="212"/><text class="sub" text-anchor="middle" x="${70 + h * 50}" y="228">${h + 8}:00</text>`;
      M.forEach((q, k) => { o += `<rect class="iv${took.includes(q[0]) ? ' take' : skip.includes(q[0]) ? ' skip' : ''}${cur === q[0] ? ' cur' : ''}" x="${70 + q[1] * 50}" y="${18 + k * 24}" width="${(q[2] - q[1]) * 50}" height="19" rx="6"/><text x="${52}" y="${32 + k * 24}">${q[0]}</text>`; });
      if (end >= 0) o += `<line class="edge on" x1="${70 + end * 50}" y1="10" x2="${70 + end * 50}" y2="214"/>`; F.push({ svg: o, t, m }); };
    pic(null, __(162), __(163));
    M.slice().sort((x, y) => x[2] - y[2]).forEach(q => { if (q[1] >= end) { took.push(q[0]); end = q[2]; pic(q[0], `${__(164)}${q[0]}${__(165)}`, `${__(166)}${end + 8}${__(167)}`); } else { skip.push(q[0]); pic(q[0], `${q[0]}${__(168)}`, __(169)); } });
    pic(null, `${__(170)}${took.length}${__(171)}${took.join(', ')}`, __(172));
    return F; } }).stop;

  // ---- nearest neighbours -------------------------------------------------------
  D.knn = el => {
    const pts = [], names = [__(173), __(174), __(175), __(176)], cen = [[150, 70], [470, 60], [210, 185], [560, 180]]; let sd = 11; const rnd = () => { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
    cen.forEach((c, g) => { for (let k = 0; k < 11; k++) pts.push([c[0] + (rnd() - 0.5) * 190, c[1] + (rnd() - 0.5) * 100, g]); });
    let q = [300, 120], idx = false; const CS = 100;
    el.innerHTML = `${__(177)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const d2 = p => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    function draw() { const cx = Math.floor(q[0] / CS), cy = Math.floor(q[1] / CS), inCell = p => Math.abs(Math.floor(p[0] / CS) - cx) <= 1 && Math.abs(Math.floor(p[1] / CS) - cy) <= 1;
      const cand = idx ? pts.filter(inCell) : pts, best = cand.slice().sort((x, y) => d2(x) - d2(y)).slice(0, 3), truth = pts.slice().sort((x, y) => d2(x) - d2(y)).slice(0, 3), missed = truth.filter(p => !best.includes(p)).length;
      let o = ''; if (idx) { for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 3; gy++) o += `<rect class="cell${Math.abs(gx - cx) <= 1 && Math.abs(gy - cy) <= 1 ? ' in' : ''}" x="${gx * CS}" y="${gy * CS}" width="${CS}" height="${CS}"/>`; }
      best.forEach(p => { o += ln(q[0], q[1], p[0], p[1], true); });
      pts.forEach(p => { o += `<circle class="kdot${best.includes(p) ? ' mv' : ''}${idx && !inCell(p) ? ' off' : ''}" style="fill:${PAL[p[2]]}" cx="${p[0]}" cy="${p[1]}" r="6"/>`; });
      cen.forEach((c, g) => { o += `<text class="sub halo" text-anchor="middle" x="${c[0]}" y="${g < 2 ? 13 : 245}">${names[g]}</text>`; });
      o += `<circle class="qpt" cx="${q[0]}" cy="${q[1]}" r="9"/><text class="sub halo" x="${q[0] + 13}" y="${q[1] - 10}${__(178)}`;
      svg.innerHTML = o; const votes = best.map(p => p[2]), top = votes.sort((x, y) => votes.filter(v => v === y).length - votes.filter(v => v === x).length)[0];
      cap.innerHTML = idx ? `${__(185)}${cand.length}${__(186)}${pts.length}${__(187)}${missed ? __(179) + missed + __(180) + (missed > 1 ? __(181) : __(182)) : ''}${__(188)}${missed ? __(183) : __(184)}${__(189)}`
        : `${__(190)}${pts.length}${__(191)}${best.length ? names[top] : '—'}${__(192)}`;
      out.textContent = `${cand.length}${__(193)}`; }
    svg.addEventListener('click', ev => { const r = svg.getBoundingClientRect(); if (!r.width || ev.clientX === undefined) return; q = [(ev.clientX - r.left) * 720 / r.width, (ev.clientY - r.top) * 250 / r.height]; draw(); });
    el.querySelector('[data-idx]').addEventListener('change', ev => { idx = ev.target.checked; draw(); });
    draw();
  };

  // ---- Merkle tree ----------------------------------------------------------
  D.merkle = el => {
    const ver = [1, 1, 1, 1, 1, 1, 1, 1]; let hot = [], timer = null, msg = null;
    const hx = s2 => ('000' + (hash(s2, 5381) % 65536).toString(16)).slice(-4);
    el.innerHTML = `${__(194)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function levels() { const L = [ver.map((v, k) => hx('block' + k + 'v' + v))]; while (L[L.length - 1].length > 1) { const p = L[L.length - 1]; L.push(p.filter((_, k) => k % 2 === 0).map((h, k) => hx(h + p[2 * k + 1]))); } return L; }
    function draw() { const L = levels(); let o = '', k = ''; const X = (lv, i) => 45 + (i + 0.5) * (630 / L[lv].length), Y = lv => 200 - lv * 52;
      L.forEach((row, lv) => row.forEach((h, i) => { if (lv < L.length - 1) k += ln(X(lv, i), Y(lv) - 16, X(lv + 1, i >> 1), Y(lv + 1) + 16, hot.some(q => q[0] === lv && q[1] === i)); o += `<g data-b="${lv === 0 ? i : ''}">${box(X(lv, i) - 34, Y(lv) - 16, 68, 32, h, hot.some(q => q[0] === lv && q[1] === i), lv === 0 ? __(195) + (i + 1) : lv === L.length - 1 ? __(196) : null)}</g>`; }));
      svg.innerHTML = k + o; out.textContent = `${__(197)}${L[L.length - 1][0]}`;
      cap.innerHTML = msg || __(198); }
    svg.addEventListener('click', ev => { const g = ev.target.closest && ev.target.closest('g[data-b]'); if (!g || g.dataset.b === '') return; const i = +g.dataset.b; ver[i]++; clearInterval(timer); let lv = 0; hot = [[0, i]];
      msg = `${__(199)}${i + 1}${__(200)}`; draw();
      timer = setInterval(() => { lv++; hot.push([lv, i >> lv]); if (lv >= 3) { clearInterval(timer); msg = `${__(201)}`; } draw(); }, 700); });
    draw(); return () => clearInterval(timer);
  };

  // ---- the chooser ----------------------------------------------------------
  const PICK = window.PATH_PICKS = [
    [__(202), __(203), __(204), __(205), __(206), 'hash'],
    [__(207), __(208), 'O(log n)', __(209), __(210), 'search'],
    [__(211), __(212), 'O(log n)', __(213), __(214), 'structures'],
    [__(215), __(216), __(217), __(218), __(219), 'graphs'],
    [__(220), __(221), __(222), __(223), __(224), 'strings'],
    [__(225), __(226), 'O(n·m)', __(227), __(228), 'strings'],
    [__(229), __(230), 'O(n)', __(231), __(232), 'window'],
    [__(233), __(234), 'O(V + E)', __(235), __(236), 'paths'],
    [__(237), __(238), 'O((V + E) log V)', __(239), __(240), 'paths'],
    [__(241), __(242), __(243), __(244), __(245), 'sets'],
    [__(246), __(247), 'O(E log E)', __(248), __(249), 'sets'],
    [__(250), __(251), 'O(V + E)', __(252), __(253), 'order'],
    [__(254), __(255), 'O(n log n)', __(256), __(257), 'order'],
    [__(258), __(259), __(260), __(261), __(262), 'order'],
    [__(263), __(264), __(265), __(266), __(267), 'patterns'],
    [__(268), __(269), __(270), __(271), __(272), 'scale'],
    [__(273), __(274), __(275), __(276), __(277), 'scale'],
    [__(278), __(279), __(280), __(281), __(282), 'scale'],
    [__(283), __(284), __(285), __(286), __(287), 'scale'],
    [__(288), __(289), 'O(1)', __(290), __(291), 'aitdd']
  ];
  D.chooser = el => {
    let i = 0, all = false;
    el.innerHTML = `${__(292)}${PICK.map((p, k) => `<button class="btn chip" data-k="${k}">${esc(p[0])}</button>`).join('')}${__(293)}${PICK.map(p => `<tr><td>${esc(p[0])}</td><td><b>${esc(p[1])}</b></td><td class="mono">${esc(p[2])}</td><td>${esc(p[4])}</td></tr>`).join('')}</table></div>`;
    const card = el.querySelector('.pickcard');
    function draw() { const p = PICK[i]; el.querySelectorAll('[data-k]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      card.innerHTML = `${__(296)}${esc(p[1])}</b><span class="mono">${esc(p[2])}${__(297)}${esc(p[3])}${__(298)}${esc(p[4])}${__(299)}${esc(/^[AEIOU]/.test(p[1]) && !/^Union/.test(p[1]) ? __(294) : __(295))}${__(300)}${esc(p[1].toLowerCase().replace(/ \(.*\)/, ''))}${__(301)}${esc(p[2])}${__(302)}${p[5]}${__(303)}`; }
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.k) { i = +b.dataset.k; draw(); } if (b.dataset.a === 'all') { all = !all; el.querySelector('[data-t]').hidden = !all; b.textContent = all ? __(304) : __(305); } });
    draw();
  };
})();

}
