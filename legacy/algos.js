// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-algos.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Algorithm and delivery visuals: data-structure lab, sorting, sliding window, grid search,
// Dijkstra, test-first kits that really run, the verified loop, branches, deploy strategies.
(function () {
  const D = window.PATH_DEMOS, flow = window.PATH_FLOW, V = window.PATH_VIS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (id, x, y, label, sub, w) => ({ id, x, y, label, sub, w: w || 124 });
  const e = (from, to, label, extra) => Object.assign({ id: from + '-' + to, from, to, label }, extra || {});
  const s = (title, text, nodes, edges, log, show) => ({ title, text, nodes, edges, log, show });
  const box = (x, y, w, h, t, on, sub) => `<rect class="box${on ? ' on' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + (sub ? -1 : 4)}">${esc(t)}</text>${sub ? `<text class="sub" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + 12}">${esc(sub)}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, on) => `<line class="edge${on ? ' on' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  // plays a list of frames; the last frame is the settled state
  function player(draw, ms) {
    let t = null;
    return { run(frames) { clearInterval(t); let i = 0; draw(frames[0]); if (frames.length < 2) return; t = setInterval(() => { i++; draw(frames[i]); if (i >= frames.length - 1) clearInterval(t); }, ms || 600); }, stop() { clearInterval(t); } };
  }

  // ---- data structure lab ---------------------------------------------------
  D.dsLab = el => {
    const bstFrom = vals => { let r = null; vals.forEach(v => { r = ins(r, v); }); return r; };
    function ins(t, v) { if (!t) return { v, l: null, r: null }; if (v < t.v) t.l = ins(t.l, v); else if (v > t.v) t.r = ins(t.r, v); return t; }
    const S = { arr: [4, 8, 15, 16, 23], stack: [3, 7], queue: [5, 2, 9], list: [12, 7, 30], bst: bstFrom([50, 30, 70, 20, 40, 60]), heap: [2, 5, 3, 9, 8] };
    const T = [
      { id: 'arr', name: __(0), ops: [['read', __(1)], ['insert', __(2)], ['append', __(3)], ['remove', __(4)]], idx: true,
        uses: __(5), cost: __(6) },
      { id: 'stack', name: __(7), ops: [['push', __(8)], ['pop', __(9)], ['peek', __(10)]],
        uses: __(11), cost: __(12) },
      { id: 'queue', name: __(13), ops: [['enq', __(14)], ['deq', __(15)]],
        uses: __(16), cost: __(17) },
      { id: 'list', name: __(18), ops: [['addh', __(19)], ['find', __(20)], ['del', __(21)]],
        uses: __(22), cost: __(23) },
      { id: 'bst', name: __(24), ops: [['tins', __(25)], ['tfind', __(26)], ['walk', __(27)], ['stick', __(28)], ['bal', __(29)]],
        uses: __(30), cost: __(31) },
      { id: 'heap', name: __(32), ops: [['hins', __(33)], ['hpop', __(34)]],
        uses: __(35), cost: __(36) }
    ];
    let tab = 0;
    el.innerHTML = `${__(37)}${T.map((t, k) => `<button class="btn" data-tab="${k}">${t.name}</button>`).join('')}${__(38)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    const copy = o => JSON.parse(JSON.stringify(o));
    const R = {
      arr(a, h) { let o = ''; for (let i = 0; i < 8; i++) { const x = 44 + i * 80; o += a[i] === undefined || a[i] === null ? `<rect class="frame" x="${x}" y="80" width="70" height="50" rx="7"/>` : box(x, 80, 70, 50, a[i], h.on && h.on.includes(i)); o += `<text class="sub" text-anchor="middle" x="${x + 35}" y="150">[${i}]</text>`; } return o + `${__(39)}`; },
      stack(a, h) { let o = `${__(40)}`; a.forEach((v, i) => { o += box(300, 180 - i * 34, 120, 30, v, h.on && h.on.includes(i)); }); if (a.length) o += `<text class="sub" x="432" y="${200 - (a.length - 1) * 34}${__(41)}`; return o; },
      queue(a, h) { let o = ''; a.forEach((v, i) => { o += box(60 + i * 78, 90, 70, 50, v, h.on && h.on.includes(i)); }); if (a.length) o += `${__(42)}${95 + (a.length - 1) * 78}${__(43)}`; return o + `<defs><marker id="qa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs><line class="edge" x1="690" y1="115" x2="${70 + a.length * 78}" y2="115" marker-end="url(#qa)"/>`; },
      list(a, h) { let o = `${__(44)}`; a.forEach((v, i) => { const x = 30 + i * 112; o += box(x, 90, 72, 46, v, h.on && h.on.includes(i), __(45)); o += `<line class="edge" x1="${x + 72}" y1="113" x2="${x + 105}" y2="113" marker-end="url(#la)"/>`; }); return o + `<text class="sub" x="${36 + a.length * 112}" y="117">null</text>`; },
      bst(t, h) { let o = '', k = ''; (function go(nd, lo, hi, d, px, py) { if (!nd) return; const x = (lo + hi) / 2, y = 22 + d * 46; if (px !== null) k += ln(px, py + 13, x, y - 13, h.on && h.on.includes(nd.v)); o += box(x - 22, y - 14, 44, 28, nd.v, h.on && h.on.includes(nd.v)); go(nd.l, lo, x, d + 1, x, y); go(nd.r, x, hi, d + 1, x, y); })(t, 10, 710, 0, null, null); return k + o; },
      heap(a, h) { let o = '', k = ''; const pos = i => { const d = Math.floor(Math.log2(i + 1)), c = i - (2 ** d - 1), wd = 480 / 2 ** d; return [120 + wd * (c + 0.5), 24 + d * 48]; };
        a.forEach((v, i) => { const [x, y] = pos(i); if (i) { const [px, py] = pos((i - 1) >> 1); k += ln(px, py + 13, x, y - 13, false); } o += box(x - 22, y - 14, 44, 28, v, h.on && h.on.includes(i)); });
        a.forEach((v, i) => { o += box(150 + i * 60, 184, 54, 30, v, h.on && h.on.includes(i)); o += `<text class="sub" text-anchor="middle" x="${177 + i * 60}" y="230">${i}</text>`; });
        return k + o + `${__(46)}`; }
    };
    const P = player(f => { svg.innerHTML = R[T[tab].id](f.s, f.h || {}); cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; }, 650);
    const fr = (st, on, t, m) => ({ s: copy(st), h: { on }, t, m });
    function depth(t) { return t ? 1 + Math.max(depth(t.l), depth(t.r)) : 0; }
    function act(op) {
      const v = +el.querySelector('[data-v]').value || 0, ix = Math.max(0, +el.querySelector('[data-i]').value || 0), F = [];
      const a = S.arr, st = S.stack, q = S.queue, L = S.list, h = S.heap;
      if (op === 'read') { if (ix >= a.length) F.push(fr(a, [], __(47), `${__(48)}${ix}${__(49)}`)); else F.push(fr(a, [ix], `arr[${ix}${__(50)}${a[ix]}`, __(51))); }
      if (op === 'append') { if (a.length >= 8) F.push(fr(a, [], __(52), __(53))); else { a.push(v); F.push(fr(a, [a.length - 1], `${__(54)}${v}${__(55)}`, __(56))); } }
      if (op === 'insert') { if (a.length >= 8) F.push(fr(a, [], __(57), __(58))); else { const at = Math.min(ix, a.length); a.push(null); for (let j = a.length - 1; j > at; j--) { a[j] = a[j - 1]; a[j - 1] = null; F.push(fr(a, [j], `${__(59)}${j}]`, __(60))); } a[at] = v; F.push(fr(a, [at], `${__(61)}${v}${__(62)}${at}${__(63)}${a.length - 1 - at}${__(64)}`, __(65))); } }
      if (op === 'remove') { if (ix >= a.length) F.push(fr(a, [], __(66), __(67))); else { const moves = a.length - 1 - ix; a[ix] = null; F.push(fr(a, [ix], `${__(68)}${ix}]`, __(69))); for (let j = ix; j < a.length - 1; j++) { a[j] = a[j + 1]; a[j + 1] = null; F.push(fr(a, [j], `${__(70)}${j}]`, '')); } a.pop(); F.push(fr(a, [], `${__(71)}${moves}${__(72)}`, __(73))); } }
      if (op === 'push') { if (st.length >= 6) F.push(fr(st, [], __(74), __(75))); else { st.push(v); F.push(fr(st, [st.length - 1], `${__(76)}${v}`, __(77))); } }
      if (op === 'pop') { if (!st.length) F.push(fr(st, [], __(78), __(79))); else { F.push(fr(st, [st.length - 1], `${__(80)}${st[st.length - 1]}`, __(81))); st.pop(); F.push(fr(st, [], __(82), __(83))); } }
      if (op === 'peek') F.push(fr(st, st.length ? [st.length - 1] : [], st.length ? `${__(84)}${st[st.length - 1]}` : __(85), __(86)));
      if (op === 'enq') { if (q.length >= 8) F.push(fr(q, [], __(87), __(88))); else { q.push(v); F.push(fr(q, [q.length - 1], `${v}${__(89)}`, __(90))); } }
      if (op === 'deq') { if (!q.length) F.push(fr(q, [], __(91), __(92))); else { F.push(fr(q, [0], `${__(93)}${q[0]}${__(94)}`, __(95))); q.shift(); F.push(fr(q, [], __(96), __(97))); } }
      if (op === 'addh') { if (L.length >= 6) F.push(fr(L, [], __(98), __(99))); else { L.unshift(v); F.push(fr(L, [0], `${v}${__(100)}`, __(101))); } }
      if (op === 'find' || op === 'del') { let hit = -1; for (let i = 0; i < L.length; i++) { F.push(fr(L, [i], `${__(102)}${L[i]}${__(103)}${v}${__(104)}`, i === 0 ? __(105) : __(106))); if (L[i] === v) { hit = i; break; } }
        if (hit < 0) F.push(fr(L, [], `${v}${__(107)}`, `${__(108)}${L.length}${__(109)}`)); else if (op === 'find') F.push(fr(L, [hit], `${__(111)}${hit + 1}${__(112)}${hit ? __(110) : ''}${__(113)}`, __(114))); else { L.splice(hit, 1); F.push(fr(L, [], `${__(115)}${v}`, __(116))); } }
      if (op === 'tins' || op === 'tfind') { const path = []; let t = S.bst, found = false; while (t) { path.push(t.v); if (v === t.v) { found = true; break; } F.push(fr(S.bst, path.slice(), `${v} ${v < t.v ? '<' : '>'} ${t.v}${__(119)}${v < t.v ? __(117) : __(118)}${__(120)}`, __(121))); t = v < t.v ? t.l : t.r; }
        if (op === 'tfind') F.push(fr(S.bst, found ? path : [], found ? `${__(123)}${v}${__(124)}${path.length}${__(125)}${path.length > 1 ? __(122) : ''}` : `${v}${__(126)}`, `${__(127)}${depth(S.bst)}${__(128)}`));
        else if (found) F.push(fr(S.bst, path, `${v}${__(129)}`, __(130)));
        else if (path.length >= 5) F.push(fr(S.bst, path, __(131), __(132)));
        else { S.bst = ins(S.bst, v); F.push(fr(S.bst, path.concat(v), `${__(133)}${v}${__(134)}`, `${__(137)}${path.length}${__(138)}${path.length === 1 ? __(135) : __(136)}${__(139)}`)); } }
      if (op === 'walk') { const seen = []; (function go(t) { if (!t) return; go(t.l); seen.push(t.v); F.push(fr(S.bst, seen.slice(), __(140), __(141) + seen.join(', ') + __(142))); go(t.r); })(S.bst); }
      if (op === 'stick') { S.bst = null; [1, 2, 3, 4, 5].forEach(x => { S.bst = ins(S.bst, x); F.push(fr(S.bst, [x], `${__(143)}${x}`, __(144))); }); F.push(fr(S.bst, [], __(145), __(146))); }
      if (op === 'bal') { S.bst = bstFrom([50, 30, 70, 20, 40, 60]); F.push(fr(S.bst, [], __(147), __(148))); }
      if (op === 'hins') { if (h.length >= 7) F.push(fr(h, [], __(149), __(150))); else { h.push(v); let i = h.length - 1; F.push(fr(h, [i], `${v}${__(151)}`, __(152))); while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; F.push(fr(h, [i, p], `${h[i]}${__(153)}${h[p]}${__(154)}`, __(155))); [h[p], h[i]] = [h[i], h[p]]; i = p; } F.push(fr(h, [i], __(156), __(157))); } }
      if (op === 'hpop') { if (!h.length) F.push(fr(h, [], __(158), '')); else { const top = h[0]; F.push(fr(h, [0], `${__(159)}${top}${__(160)}`, __(161))); const last = h.pop(); if (h.length) { h[0] = last; F.push(fr(h, [0], `${__(162)}${last}${__(163)}`, __(164))); let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; F.push(fr(h, [i, m], `${h[i]}${__(165)}${h[m]}${__(166)}`, __(167))); [h[m], h[i]] = [h[i], h[m]]; i = m; } } F.push(fr(h, [], `${__(168)}${top}${__(169)}`, __(170))); } }
      if (F.length) P.run(F);
    }
    function show() {
      const t = T[tab];
      el.querySelectorAll('[data-tab]').forEach((b, k) => b.setAttribute('aria-pressed', k === tab));
      el.querySelector('[data-ops]').innerHTML = t.ops.map(o => `<button class="btn" data-op="${o[0]}">${o[1]}</button>`).join('');
      el.querySelector('[data-il]').style.display = t.idx ? '' : 'none';
      el.querySelector('.uses').innerHTML = `${esc(t.uses)}<br><span class="mono">${esc(t.cost)}</span>`;
      P.run([{ s: copy(S[t.id]), h: {}, t: t.name, m: __(171) }]);
    }
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.tab) { tab = +b.dataset.tab; show(); } else if (b.dataset.op) act(b.dataset.op); });
    show();
    return () => P.stop();
  };

  // ---- sorting ----------------------------------------------------------------
  D.sortViz = el => {
    const N = 16, ALG = {
      bubble: [__(172), __(173)],
      insertion: [__(174), __(175)],
      merge: [__(176), __(177)],
      quick: [__(178), __(179)]
    };
    let alg = 'bubble', base = [], frames = [], i = 0, timer = null;
    const shuffle = kind => { base = Array.from({ length: N }, (_, k) => k + 1); if (kind === 'rev') base.reverse(); else if (kind === 'near') { [base[3], base[4]] = [base[4], base[3]]; [base[10], base[12]] = [base[12], base[10]]; } else for (let k = N - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [base[k], base[j]] = [base[j], base[k]]; } };
    function build() {
      const a = base.slice(); let c = 0, w = 0; frames = [];
      const f = (cmp, extra, note) => frames.push(Object.assign({ a: a.slice(), cmp: cmp || [], c, w, note }, extra || {}));
      f([], {}, __(180));
      if (alg === 'bubble') for (let end = N - 1; end > 0; end--) { let sw = false; for (let j = 0; j < end; j++) { c++; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; w += 2; sw = true; } f([j, j + 1], { done: end + 1 }, __(181)); } if (!sw) break; }
      if (alg === 'insertion') for (let k = 1; k < N; k++) { let j = k; while (j > 0) { c++; if (a[j - 1] <= a[j]) { f([j - 1, j], { range: [0, k] }, __(182)); break; } [a[j - 1], a[j]] = [a[j], a[j - 1]]; w += 2; f([j - 1, j], { range: [0, k] }, __(183)); j--; } }
      if (alg === 'merge') (function ms(lo, hi) { if (hi - lo < 1) return; const mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi); const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1); let x = 0, y = 0, k = lo; while (x < L.length || y < R.length) { if (y >= R.length || (x < L.length && (c++, L[x] <= R[y]))) a[k] = L[x++]; else a[k] = R[y++]; w++; f([k], { range: [lo, hi] }, `${__(184)}${lo}${__(185)}${hi}${__(186)}`); k++; } })(0, N - 1);
      if (alg === 'quick') (function qs(lo, hi) { if (lo >= hi) return; const p = a[hi]; let m = lo; for (let j = lo; j < hi; j++) { c++; if (a[j] < p) { [a[m], a[j]] = [a[j], a[m]]; w += 2; m++; } f([j, m], { range: [lo, hi], pivot: hi }, `${__(187)}`); } [a[m], a[hi]] = [a[hi], a[m]]; w += 2; f([m], { range: [lo, hi], pivot: m }, __(188)); qs(lo, m - 1); qs(m + 1, hi); })(0, N - 1);
      f([], { done: 0, all: true }, __(189)); i = 0;
    }
    el.innerHTML = `${__(190)}${Object.keys(ALG).map(k => `<button class="btn" data-alg="${k}">${ALG[k][0]}</button>`).join('')}${__(191)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      const f = frames[i]; let o = '';
      if (f.range) o += `<rect class="frame" x="${28 + f.range[0] * 42}" y="6" width="${(f.range[1] - f.range[0] + 1) * 42 - 4}" height="206" rx="8"/>`;
      f.a.forEach((v, k) => { const h = 12 + v * 11, cls = f.all || (f.done && k >= f.done) ? 'bar ok' : f.pivot === k ? 'bar pv' : f.cmp.includes(k) ? 'bar cmp' : 'bar'; o += `<rect class="${cls}" x="${32 + k * 42}" y="${206 - h}" width="30" height="${h}" rx="4"/><text class="sub" text-anchor="middle" x="${47 + k * 42}" y="${200 - h}">${v}</text>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${ALG[alg][0]}: ${esc(f.note)}</b>${ALG[alg][1]}`;
      out.textContent = `${__(192)}${i} / ${frames.length - 1}${__(193)}${f.c}${__(194)}${f.w}${__(195)}`;
      el.querySelectorAll('[data-alg]').forEach(b => b.setAttribute('aria-pressed', b.dataset.alg === alg));
    }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(196); };
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.alg) { stop(); alg = b.dataset.alg; build(); }
      if (b.dataset.in) { stop(); shuffle(b.dataset.in); build(); }
      if (b.dataset.a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (b.dataset.a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (b.dataset.a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; b.textContent = __(197); timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 110); }
      draw(); });
    shuffle('rand'); build(); draw();
    return stop;
  };

  // ---- sliding window ---------------------------------------------------------
  D.slideWin = el => {
    let str = 'pwwkewabc', frames = [], i = 0, timer = null;
    function build() { frames = []; let l = 0, best = [0, 0]; const seen = new Set();
      frames.push({ l: 0, r: -1, best, note: __(198), why: __(199) });
      for (let r = 0; r < str.length; r++) { while (seen.has(str[r])) { frames.push({ l, r, best, clash: r, note: `${__(200)}${str[r]}${__(201)}`, why: __(202) }); seen.delete(str[l]); l++; }
        seen.add(str[r]); if (r - l + 1 > best[1] - best[0]) best = [l, r + 1]; frames.push({ l, r, best, note: `${__(203)}${str[r]}${__(204)}${str.slice(l, r + 1)}${__(205)}`, why: `${__(206)}${str.slice(best[0], best[1])}${__(207)}${best[1] - best[0]}${__(208)}` }); }
      frames.push({ l: best[0], r: best[1] - 1, best, end: true, note: `${__(209)}${str.slice(best[0], best[1])}${__(210)}${best[1] - best[0]}`, why: __(211) }); i = 0; }
    el.innerHTML = `${__(212)}${str}${__(213)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { const f = frames[i]; let o = ''; const x0 = 360 - str.length * 24;
      [...str].forEach((c, k) => { o += box(x0 + k * 48, 44, 42, 42, c, k >= f.l && k <= f.r) + `<text class="sub" text-anchor="middle" x="${x0 + k * 48 + 21}" y="104">${k}</text>`; });
      if (f.r >= f.l) o += `<rect class="win" x="${x0 + f.l * 48 - 5}" y="36" width="${(f.r - f.l + 1) * 48 + 4}" height="58" rx="10"/><text class="sub" text-anchor="middle" x="${x0 + f.l * 48 + 21}${__(214)}${x0 + f.r * 48 + 21}" y="${f.r === f.l ? 122 : 26}${__(215)}`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.note)}</b>${esc(f.why)}`; out.textContent = `${i} / ${frames.length - 1}`; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(216); };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; ev.target.textContent = __(217); timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 800); }
      draw(); });
    el.querySelector('[data-s]').addEventListener('input', ev => { stop(); str = (ev.target.value || 'a').slice(0, 14); build(); draw(); });
    build(); draw(); return stop;
  };

  // ---- grid search --------------------------------------------------------------
  D.gridPath = el => {
    const W = 18, H = 9, C = 38, A = 4 * W + 1, B = 4 * W + 16; let walls = new Set(), timer = null;
    const preset = () => { walls = new Set(); for (let y = 1; y < 8; y++) if (y !== 6) walls.add(y * W + 6); for (let y = 0; y < 7; y++) if (y !== 2) walls.add(y * W + 11); };
    el.innerHTML = `${__(218)}${W * C + 4} ${H * C + 4}${__(219)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    let cells = [];
    function base() { let o = ''; for (let k = 0; k < W * H; k++) o += `<rect data-c="${k}" class="gc${walls.has(k) ? ' wall' : ''}${k === A ? ' a' : ''}${k === B ? ' b' : ''}" x="${2 + (k % W) * C}" y="${2 + Math.floor(k / W) * C}" width="${C - 2}" height="${C - 2}" rx="5"/>`;
      o += `<text text-anchor="middle" x="${2 + (A % W) * C + 18}" y="${2 + 4 * C + 23}">A</text><text text-anchor="middle" x="${2 + (B % W) * C + 18}" y="${2 + 4 * C + 23}">B</text>`; svg.innerHTML = o; cells = [...svg.querySelectorAll('rect')]; }
    const nb = k => { const x = k % W, y = Math.floor(k / W), r = []; if (x < W - 1) r.push(k + 1); if (y < H - 1) r.push(k + W); if (x > 0) r.push(k - 1); if (y > 0) r.push(k - W); return r.filter(q => !walls.has(q)); };
    function run(kind) { clearInterval(timer); base(); const prev = new Map([[A, -1]]), order = [], bag = [A]; let found = false;
      while (bag.length) { const cur = kind === 'bfs' ? bag.shift() : bag.pop(); if (kind === 'dfs') { if (order.includes(cur)) continue; } order.push(cur); if (cur === B) { found = true; break; }
        for (const q of nb(cur)) { if (kind === 'bfs') { if (!prev.has(q)) { prev.set(q, cur); bag.push(q); } } else if (!order.includes(q)) { prev.set(q, cur); bag.push(q); } } }
      const path = []; if (found) for (let k = B; k !== -1; k = prev.get(k)) path.unshift(k);
      let t = 0; cap.innerHTML = kind === 'bfs' ? __(220) : __(221);
      timer = setInterval(() => { for (let z = 0; z < 3 && t < order.length; z++, t++) { const k = order[t]; if (k !== A && k !== B) cells[k].setAttribute('class', 'gc seen'); }
        out.textContent = `${__(222)}${Math.min(t, order.length)}${__(223)}`;
        if (t >= order.length) { clearInterval(timer); path.forEach(k => { if (k !== A && k !== B) cells[k].setAttribute('class', 'gc path'); }); out.textContent = found ? `${__(224)}${order.length}${__(225)}${path.length - 1}${__(226)}` : __(227); } }, 40); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a, c = ev.target.dataset && ev.target.dataset.c;
      if (c !== undefined) { const k = +c; if (k === A || k === B) return; clearInterval(timer); walls.has(k) ? walls.delete(k) : walls.add(k); base(); out.textContent = ''; return; }
      if (a === 'bfs' || a === 'dfs') run(a); if (a === 'clear') { clearInterval(timer); walls = new Set(); base(); } if (a === 'reset') { clearInterval(timer); preset(); base(); } });
    preset(); base(); cap.innerHTML = __(228);
    return () => clearInterval(timer);
  };

  // ---- Dijkstra ---------------------------------------------------------------
  D.dijkstra = el => {
    const P = { A: [60, 120], B: [220, 40], C: [220, 200], D: [420, 40], E: [420, 200], F: [600, 120] };
    const E = [['A', 'B', 4], ['A', 'C', 2], ['C', 'B', 1], ['B', 'D', 5], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]];
    const frames = []; (function () { const dist = { A: 0 }, prev = {}, done = [], pq = [['A', 0]];
      const f = (cur, edge, t, m) => frames.push({ cur, edge, dist: Object.assign({}, dist), prev: Object.assign({}, prev), done: done.slice(), pq: pq.map(x => x.slice()), t, m });
      f(null, null, __(229), __(230));
      while (pq.length) { pq.sort((a, b) => a[1] - b[1]); const [u, d] = pq.shift(); if (done.includes(u)) continue; done.push(u);
        f(u, null, `${__(231)}${u}${__(232)}${d}${__(233)}`, `${__(234)}${u}${__(235)}${u}${__(236)}`);
        if (u === 'F') break;
        E.forEach(([a, b, w]) => { const v = a === u ? b : b === u ? a : null; if (!v || done.includes(v)) return; const nd = d + w;
          if (dist[v] === undefined || nd < dist[v]) { const old = dist[v]; dist[v] = nd; prev[v] = u; pq.push([v, nd]); f(u, [a, b], `${u} → ${v}${__(237)}${d} + ${w} = ${nd}`, old === undefined ? `${__(238)}${v}${__(239)}` : `${__(240)}${old}${__(241)}`); }
          else f(u, [a, b], `${u} → ${v}${__(242)}${nd}`, `${__(243)}${v}${__(244)}${dist[v]}${__(245)}`); }); }
      const path = []; for (let k = 'F'; k; k = prev[k]) path.unshift(k);
      frames.push({ cur: 'F', path, dist: Object.assign({}, dist), prev, done, pq: [], t: `${__(246)}${path.join(' → ')}${__(247)}${dist.F}`, m: __(248) }); })();
    let i = 0, timer = null;
    el.innerHTML = `${__(249)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), tab = el.querySelector('table'), out = el.querySelector('output');
    function draw() { const f = frames[i]; let o = '';
      E.forEach(([a, b, w]) => { const on = (f.edge && f.edge[0] === a && f.edge[1] === b) || (f.path && Math.abs(f.path.indexOf(a) - f.path.indexOf(b)) === 1 && f.path.includes(a) && f.path.includes(b)); o += ln(P[a][0], P[a][1], P[b][0], P[b][1], on) + `<text class="elabel${on ? ' on' : ''}" text-anchor="middle" x="${(P[a][0] + P[b][0]) / 2 + (P[a][0] === P[b][0] ? 12 : 0)}" y="${(P[a][1] + P[b][1]) / 2 - 7}">${w}</text>`; });
      Object.keys(P).forEach(k => { o += box(P[k][0] - 24, P[k][1] - 20, 48, 40, k, k === f.cur || (f.path && f.path.includes(k)), f.dist[k] === undefined ? '∞' : String(f.dist[k])); });
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.t)}</b>${esc(f.m)}`;
      tab.innerHTML = `${__(250)}${Object.keys(P).map(k => `<th>${k}</th>`).join('')}${__(251)}${Object.keys(P).map(k => `<td class="${f.done.includes(k) ? 'fin' : ''}">${f.dist[k] === undefined ? '∞' : f.dist[k]}${f.done.includes(k) ? ' ✓' : ''}</td>`).join('')}<td class="mono">${f.pq.slice().sort((a, b) => a[1] - b[1]).map(x => x[0] + ':' + x[1]).join('  ') || '—'}</td></tr>`;
      out.textContent = `${i + 1} / ${frames.length}`; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(252); };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; ev.target.textContent = __(253); timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 1800); }
      draw(); });
    draw(); return stop;
  };

  // ---- test-first kits: the tests really run, in this page ------------------
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const K = window.PATH_KITS = {
    bsearch: { name: __(254), uses: [[__(255), __(256)], ['git bisect', __(257)], [__(258), __(259)], [__(260), __(261)]],
      prompt: 'Implement binarySearch(sortedArray, target) in JavaScript. Return the index of target, or -1 if it is absent. The array is sorted ascending and may be empty.\n\nBefore writing the function, write the tests: empty array, one element (present and absent), target at the first and last index, target smaller and larger than everything, and a property test that compares against indexOf for 200 random sorted arrays. Show me the tests failing, then implement. Do not change the tests afterwards.',
      v1: function binarySearch(a, t) {
        let lo = 0, hi = a.length - 1;
        while (lo < hi) {            // stops one step too early
          const mid = (lo + hi) >> 1;
          if (a[mid] === t) return mid;
          if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      },
      v2: function binarySearch(a, t) {
        let lo = 0, hi = a.length - 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] === t) return mid;
          if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      },
      bug: __(262),
      tests: [['finds a value in the middle', f => f([1, 3, 5, 7, 9], 5) === 2], ['empty array returns -1', f => f([], 4) === -1], ['single element, present', f => f([4], 4) === 0], ['finds the last element', f => f([1, 3, 5, 7], 7) === 3], ['finds the first element', f => f([1, 3, 5, 7], 1) === 0], ['absent value returns -1', f => f([1, 3, 5, 7], 4) === -1],
        ['agrees with indexOf on 200 random arrays', f => { for (let r = 0; r < 200; r++) { const a = [...new Set(Array.from({ length: r % 12 }, (_, k) => (k * 7 + r * 3) % 23))].sort((x, y) => x - y); for (let t = 0; t < 24; t++) if (f(a, t) !== a.indexOf(t)) return false; } return true; }]] },
    mergesort: { name: __(263), uses: [[__(264), __(265)], [__(266), __(267)], [__(268), __(269)], [__(270), __(271)]],
      prompt: 'Implement mergeSort(items, key) in JavaScript: returns a new array sorted ascending by key(item), and must be stable (items with equal keys keep their original order). Do not use Array.prototype.sort.\n\nTests first: empty, one item, already sorted, reversed, duplicates, a stability test with records that share a key, a check that the input is not modified, and a comparison against the built-in sort on 100 random arrays.',
      v1: function mergeSort(xs, key) {
        if (xs.length < 2) return xs.slice();
        const mid = xs.length >> 1;
        const L = mergeSort(xs.slice(0, mid), key), R = mergeSort(xs.slice(mid), key);
        const out = []; let i = 0, j = 0;
        while (i < L.length && j < R.length)
          out.push(key(L[i]) < key(R[j]) ? L[i++] : R[j++]);   // ties take from the right
        return out.concat(L.slice(i), R.slice(j));
      },
      v2: function mergeSort(xs, key) {
        if (xs.length < 2) return xs.slice();
        const mid = xs.length >> 1;
        const L = mergeSort(xs.slice(0, mid), key), R = mergeSort(xs.slice(mid), key);
        const out = []; let i = 0, j = 0;
        while (i < L.length && j < R.length)
          out.push(key(L[i]) <= key(R[j]) ? L[i++] : R[j++]);
        return out.concat(L.slice(i), R.slice(j));
      },
      bug: __(272),
      tests: [['sorts numbers', f => same(f([3, 1, 2], x => x), [1, 2, 3])], ['empty and single', f => same(f([], x => x), []) && same(f([7], x => x), [7])], ['handles duplicates', f => same(f([2, 1, 2, 1], x => x), [1, 1, 2, 2])], ['does not modify the input', f => { const a = [3, 1, 2]; f(a, x => x); return same(a, [3, 1, 2]); }],
        ['is stable: equal keys keep their order', f => same(f([{ n: 'Ana', d: 2 }, { n: 'Bo', d: 1 }, { n: 'Cy', d: 2 }, { n: 'Di', d: 1 }], x => x.d).map(x => x.n), ['Bo', 'Di', 'Ana', 'Cy'])],
        ['agrees with the built-in sort on 100 arrays', f => { for (let r = 0; r < 100; r++) { const a = Array.from({ length: r % 15 }, (_, k) => (k * 11 + r * 5) % 17); if (!same(f(a, x => x), a.slice().sort((x, y) => x - y))) return false; } return true; }]] },
    twosum: { name: __(273), uses: [[__(274), __(275)], [__(276), __(277)], [__(278), __(279)], [__(280), __(281)]],
      prompt: 'Implement pairWithSum(numbers, target) in JavaScript: return the indices [i, j] (i < j) of two different elements that add up to target, or null. It must run in one pass, O(n), using a Map.\n\nTests first: a simple hit, no hit, negative numbers, the same value used twice ([3, 3] with target 6), and the trap where one element is exactly half the target ([3, 1] with target 6 must be null).',
      v1: function pairWithSum(nums, target) {
        const seen = new Map();
        nums.forEach((x, i) => seen.set(x, i));          // fills the map first
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) return [Math.min(i, j), Math.max(i, j)];
        }
        return null;
      },
      v2: function pairWithSum(nums, target) {
        const seen = new Map();
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) return [j, i];
          seen.set(nums[i], i);
        }
        return null;
      },
      bug: __(282),
      tests: [['finds a pair', f => same(f([2, 7, 11, 15], 9), [0, 1])], ['returns null when there is none', f => f([1, 2, 3], 99) === null], ['works with negatives', f => same(f([-4, 10, 4], 0), [0, 2])], ['two equal values', f => same(f([3, 3], 6), [0, 1])], ['never pairs an element with itself', f => f([3, 1], 6) === null]] },
    brackets: { name: __(283), uses: [[__(284), __(285)], [__(286), __(287)], [__(288), __(289)], [__(290), __(291)]],
      prompt: 'Implement isBalanced(text) in JavaScript: true if every (, [ and { is closed by the right bracket in the right order. Ignore all other characters.\n\nTests first: empty string, simple pairs, nested, wrong order "(]", a closer with nothing open ")", an opener never closed "((", and real code with other characters in it.',
      v1: function isBalanced(text) {
        const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
        for (const c of text) {
          if ('([{'.includes(c)) stack.push(c);
          else if (pair[c] && stack.pop() !== pair[c]) return false;
        }
        return true;                 // forgets what is still open
      },
      v2: function isBalanced(text) {
        const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
        for (const c of text) {
          if ('([{'.includes(c)) stack.push(c);
          else if (pair[c] && stack.pop() !== pair[c]) return false;
        }
        return stack.length === 0;
      },
      bug: __(292),
      tests: [['empty string is balanced', f => f('') === true], ['simple pairs', f => f('()[]{}') === true], ['nested', f => f('{[()]}') === true], ['wrong order', f => f('(]') === false], ['closer with nothing open', f => f(')') === false], ['opener never closed', f => f('((') === false], ['real code', f => f('if (a[0]) { run(b); }') === true]] },
    window: { name: __(293), uses: [[__(294), __(295)], [__(296), __(297)], [__(298), __(299)], [__(300), __(301)]],
      prompt: 'Implement longestUnique(text) in JavaScript: the length of the longest substring with no repeated character, in O(n) with a sliding window.\n\nTests first: empty string, all the same character, all different, a repeat at the start, and "abba" (the left edge must never move backwards).',
      v1: function longestUnique(text) {
        const last = new Map(); let left = 0, best = 0;
        for (let r = 0; r < text.length; r++) {
          if (last.has(text[r])) left = last.get(text[r]) + 1;   // can jump backwards
          last.set(text[r], r);
          best = Math.max(best, r - left + 1);
        }
        return best;
      },
      v2: function longestUnique(text) {
        const last = new Map(); let left = 0, best = 0;
        for (let r = 0; r < text.length; r++) {
          if (last.has(text[r])) left = Math.max(left, last.get(text[r]) + 1);
          last.set(text[r], r);
          best = Math.max(best, r - left + 1);
        }
        return best;
      },
      bug: __(302),
      tests: [['empty string', f => f('') === 0], ['all the same', f => f('aaaa') === 1], ['all different', f => f('abcd') === 4], ['classic example', f => f('abcabcbb') === 3], ['left edge never moves back', f => f('abba') === 2], ['longer case', f => f('pwwkewabc') === 6]] },
    bfs: { name: __(303), uses: [[__(304), __(305)], [__(306), __(307)], [__(308), __(309)], [__(310), __(311)]],
      prompt: 'Implement shortestHops(graph, from, to) in JavaScript, where graph is an object mapping a node to an array of neighbours. Return the smallest number of edges between from and to, or -1 if unreachable. Use breadth-first search with a queue.\n\nTests first: from equals to (0), direct neighbour (1), a graph with a short and a long route, a cycle (must terminate), and an unreachable node.',
      v1: function shortestHops(graph, from, to) {
        const stack = [[from, 0]], seen = new Set([from]);
        while (stack.length) {
          const [node, d] = stack.pop();          // pop takes the newest: depth-first
          if (node === to) return d;
          for (const nb of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); stack.push([nb, d + 1]); }
        }
        return -1;
      },
      v2: function shortestHops(graph, from, to) {
        const queue = [[from, 0]], seen = new Set([from]);
        while (queue.length) {
          const [node, d] = queue.shift();
          if (node === to) return d;
          for (const nb of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); queue.push([nb, d + 1]); }
        }
        return -1;
      },
      bug: __(312),
      tests: [['same node is 0 hops', f => f({ a: ['b'], b: ['a'] }, 'a', 'a') === 0], ['direct neighbour', f => f({ a: ['b'], b: ['a'] }, 'a', 'b') === 1], ['unreachable', f => f({ a: ['b'], b: ['a'], z: [] }, 'a', 'z') === -1], ['cycle terminates', f => f({ a: ['b'], b: ['c'], c: ['a'] }, 'a', 'c') === 2],
        ['picks the short route over the long one', f => f({ a: ['e', 'b'], b: ['c'], c: ['d'], d: ['e'], e: [] }, 'a', 'e') === 1 && f({ s: ['x', 'p'], p: ['q'], q: ['t'], x: ['t'], t: [] }, 's', 't') === 2]] },
    topk: { name: __(313), uses: [[__(314), __(315)], [__(316), __(317)], [__(318), __(319)], [__(320), __(321)]],
      prompt: 'Implement topK(numbers, k) in JavaScript: the k largest values, largest first. Do not sort the whole input; keep a min-heap of size k so it works on a stream too large to hold in memory.\n\nTests first: k of 0, k larger than the input, duplicates, negative numbers, and a comparison with sort-and-slice on 100 random arrays.',
      v1: function topK(nums, k) {
        const heap = [];                           // kept sorted ascending, heap[0] is smallest
        for (const x of nums) {
          if (heap.length < k) { heap.push(x); heap.sort((a, b) => a - b); }
          else if (x > heap[0]) { heap[0] = x; }   // replaces but does not restore order
        }
        return heap.sort((a, b) => b - a);
      },
      v2: function topK(nums, k) {
        const heap = [];
        for (const x of nums) {
          if (heap.length < k) { heap.push(x); heap.sort((a, b) => a - b); }
          else if (k > 0 && x > heap[0]) { heap[0] = x; heap.sort((a, b) => a - b); }
        }
        return heap.sort((a, b) => b - a);
      },
      bug: __(322),
      tests: [['three largest', f => same(f([5, 1, 9, 3, 7], 3), [9, 7, 5])], ['k of 0', f => same(f([1, 2], 0), [])], ['k larger than input', f => same(f([2, 1], 5), [2, 1])], ['duplicates', f => same(f([4, 4, 4, 1], 2), [4, 4])], ['negatives', f => same(f([-5, -1, -3], 2), [-1, -3])],
        ['agrees with sort-and-slice on 100 arrays', f => { for (let r = 0; r < 100; r++) { const a = Array.from({ length: 4 + r % 14 }, (_, q) => (q * 13 + r * 7) % 31), k = 1 + r % 4; if (!same(f(a, k), a.slice().sort((x, y) => y - x).slice(0, k))) return false; } return true; }]] },
    coins: { name: __(323), uses: [[__(324), __(325)], [__(326), __(327)], [__(328), __(329)], [__(330), __(331)]],
      prompt: 'Implement fewestCoins(coins, amount) in JavaScript: the smallest number of coins that add up to amount, or -1 if impossible. Coins may be reused. Use bottom-up dynamic programming.\n\nTests first: amount 0, a single coin, an impossible amount, and coins [1, 3, 4] with amount 6, where taking the biggest coin first gives the wrong answer.',
      v1: function fewestCoins(coins, amount) {
        let count = 0;                           // greedy: always the biggest coin that fits
        for (const c of coins.slice().sort((a, b) => b - a))
          while (amount >= c) { amount -= c; count++; }
        return amount === 0 ? count : -1;
      },
      v2: function fewestCoins(coins, amount) {
        const best = Array(amount + 1).fill(Infinity);
        best[0] = 0;
        for (let a = 1; a <= amount; a++)
          for (const c of coins)
            if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
        return best[amount] === Infinity ? -1 : best[amount];
      },
      bug: __(332),
      tests: [['amount 0 needs no coins', f => f([1, 2], 0) === 0], ['ordinary coins', f => f([1, 5, 10, 25], 30) === 2], ['impossible amount', f => f([5, 10], 3) === -1], ['greedy gives the wrong answer here', f => f([1, 3, 4], 6) === 2], ['greedy dead-ends here', f => f([4, 3], 6) === 2]] },
    lru: { name: __(333), uses: [[__(334), __(335)], [__(336), __(337)], [__(338), __(339)], [__(340), __(341)]],
      prompt: 'Implement makeLRU(capacity) in JavaScript, returning { get(key), set(key, value) }. When full, set evicts the least recently used key. Both get and set count as use. get returns undefined for a missing key. Both operations must be O(1); you may rely on Map keeping insertion order.\n\nTests first: basic get and set, eviction of the oldest, a get that saves a key from eviction, and overwriting an existing key (must not evict anything and must refresh it).',
      v1: function makeLRU(capacity) {
        const m = new Map();
        return {
          get(k) { return m.get(k); },               // reading does not count as use
          set(k, v) {
            if (m.size >= capacity && !m.has(k)) m.delete(m.keys().next().value);
            m.delete(k); m.set(k, v);
          }
        };
      },
      v2: function makeLRU(capacity) {
        const m = new Map();
        return {
          get(k) { if (!m.has(k)) return undefined; const v = m.get(k); m.delete(k); m.set(k, v); return v; },
          set(k, v) {
            if (m.size >= capacity && !m.has(k)) m.delete(m.keys().next().value);
            m.delete(k); m.set(k, v);
          }
        };
      },
      bug: __(342),
      tests: [['stores and returns', f => { const c = f(2); c.set('a', 1); return c.get('a') === 1 && c.get('zz') === undefined; }], ['evicts the oldest', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.set('c', 3); return c.get('a') === undefined && c.get('c') === 3; }],
        ['a read saves a key from eviction', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3); return c.get('a') === 1 && c.get('b') === undefined; }],
        ['overwriting refreshes and evicts nothing', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.set('a', 9); c.set('c', 3); return c.get('a') === 9 && c.get('b') === undefined; }]] },
    dijkstra: { name: 'Dijkstra', uses: [[__(343), __(344)], [__(345), __(346)], [__(347), __(348)], [__(349), __(350)]],
      prompt: 'Implement cheapest(graph, from, to) in JavaScript, where graph maps a node to an array of [neighbour, cost] pairs and costs are never negative. Return the lowest total cost, or Infinity if unreachable. Use Dijkstra\'s algorithm.\n\nTests first: from equals to, a single edge, unreachable, and a graph where the route with the fewest edges is NOT the cheapest. Also assert that the function throws on a negative cost.',
      v1: function cheapest(graph, from, to) {
        const queue = [[from, 0]], seen = new Set([from]);
        while (queue.length) {
          const [node, cost] = queue.shift();        // plain queue: breadth-first, ignores cost
          if (node === to) return cost;
          for (const [nb, w] of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); queue.push([nb, cost + w]); }
        }
        return Infinity;
      },
      v2: function cheapest(graph, from, to) {
        const dist = { [from]: 0 }, done = new Set(), queue = [[from, 0]];
        while (queue.length) {
          queue.sort((a, b) => a[1] - b[1]);
          const [node, cost] = queue.shift();
          if (done.has(node)) continue;
          done.add(node);
          if (node === to) return cost;
          for (const [nb, w] of graph[node] || []) {
            if (w < 0) throw new Error('negative cost');
            if (dist[nb] === undefined || cost + w < dist[nb]) { dist[nb] = cost + w; queue.push([nb, dist[nb]]); }
          }
        }
        return Infinity;
      },
      bug: __(351),
      tests: [['same node costs 0', f => f({ a: [] }, 'a', 'a') === 0], ['single edge', f => f({ a: [['b', 4]], b: [] }, 'a', 'b') === 4], ['unreachable is Infinity', f => f({ a: [], b: [] }, 'a', 'b') === Infinity],
        ['cheapest is not the fewest edges', f => f({ a: [['f', 15], ['c', 2]], c: [['b', 1]], b: [['f', 3]], f: [] }, 'a', 'f') === 6],
        ['rejects a negative cost', f => { try { f({ a: [['b', -1]], b: [] }, 'a', 'b'); return false; } catch (err) { return true; } }]] }
  };
  const src = fn => { const lines = fn.toString().split('\n'); const pad = Math.min(...lines.slice(1).filter(l => l.trim()).map(l => l.match(/^ */)[0].length)); return lines.map((l, k) => k ? l.slice(pad) : l).join('\n'); };
  D.kit = el => {
    const k = K[el.dataset.key]; if (!k) { el.remove(); return; }
    let ver = 'v1', timer = null, ran = false;
    el.classList.add('kit');
    el.innerHTML = `${__(352)}${esc(k.name)}</div>
      <div class="kuses">${k.uses.map(u => `<div><b>${esc(u[0])}</b><span>${esc(u[1])}</span></div>`).join('')}${__(353)}${esc(k.prompt)}${__(354)}${k.tests.map(t => `<li><i></i><span>${esc(t[0])}</span></li>`).join('')}${__(355)}${esc(k.tests.map(t => `test(${JSON.stringify(t[0])}, ${t[1].toString()});`).join('\n'))}</pre>`;
    const cap = el.querySelector('.cap'), out = el.querySelector('output'), lis = [...el.querySelectorAll('.ktests li')];
    function paint() { el.querySelector('[data-ih]').textContent = ver === 'v1' ? __(356) : __(357); el.querySelector('[data-impl]').textContent = src(k[ver]); }
    function run() { clearInterval(timer); lis.forEach(li => { li.className = ''; }); let i = 0, pass = 0; out.textContent = __(358);
      const one = () => { if (i >= k.tests.length) { clearInterval(timer); ran = true; const all = pass === k.tests.length; out.textContent = `${__(359)}${pass}${__(360)}${k.tests.length}${__(361)}`;
          cap.innerHTML = all ? (ver === 'v2' ? __(362) : __(363))
            : `<b>${k.tests.length - pass}${__(365)}${k.tests.length - pass > 1 ? __(364) : ''}${__(366)}${esc(k.bug)}`;
          el.querySelector('[data-a=fix]').disabled = all; return; }
        let ok = false; try { ok = k.tests[i][1](k[ver]) === true; } catch (err) { ok = false; }
        lis[i].className = ok ? 'ok' : 'no'; if (ok) pass++; i++; };
      timer = setInterval(one, 260); one(); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'run') run();
      if (a === 'fix') { ver = 'v2'; paint(); run(); }
      if (a === 'src') { const p = el.querySelector('[data-tsrc]'); p.hidden = !p.hidden; ev.target.textContent = p.hidden ? __(367) : __(368); } });
    paint(); cap.innerHTML = __(369);
    return () => clearInterval(timer);
  };

  // ---- the verified loop ------------------------------------------------------
  const LOOP = [
    [__(370), 0, 'required', __(371), __(372), __(373)],
    [__(374), 1, '', __(375), __(376), __(377)],
    [__(378), 0, 'required', __(379), __(380), __(381)],
    [__(382), 1, '', __(383), __(384), __(385)],
    [__(386), 2, '', __(387), __(388), __(389)],
    [__(390), 1, '', __(391), __(392), __(393)],
    [__(394), 0, 'by risk', __(395), __(396), __(397)],
    [__(398), 2, '', __(399), __(400), __(401)],
    [__(402), 2, '', __(403), __(404), __(405)],
    [__(406), 0, 'required', __(407), __(408), __(409)]
  ];
  D.aiCycle = el => {
    let i = 0, timer = null; const X = k => 92 + k * 66, Y = l => 60 + l * 62, LN = [__(410), __(411), __(412)];
    el.innerHTML = `${__(413)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { let o = `<defs><marker id="cya" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      LN.forEach((t, l) => { o += `<rect class="frame" x="6" y="${Y(l) - 26}" width="748" height="52" rx="10"/><text class="sub" x="14" y="${Y(l) + 4}">${t}</text>`; });
      LOOP.forEach((st, k) => { if (k < LOOP.length - 1) { const nx = LOOP[k + 1]; o += `<line class="edge${k === i - 1 ? ' on' : ''}" x1="${X(k) + (st[1] === nx[1] ? 31 : 0)}" y1="${Y(st[1]) + (st[1] === nx[1] ? 0 : nx[1] > st[1] ? 17 : -17)}" x2="${X(k + 1) - (st[1] === nx[1] ? 34 : 12)}" y2="${Y(nx[1]) + (st[1] === nx[1] ? 0 : nx[1] > st[1] ? -21 : 21)}" marker-end="url(#cya)"/>`; } });
      LOOP.forEach((st, k) => { o += `<rect class="box${k === i ? ' on' : ''}${st[2] ? ' hum' : ''}" x="${X(k) - 31}" y="${Y(st[1]) - 17}" width="62" height="34" rx="8"/><text text-anchor="middle" class="sub" x="${X(k)}" y="${Y(st[1]) + 4}">${st[0]}</text>`; });
      o += `<path class="edge" d="M${X(9)} ${Y(0) - 17} V10 H${X(0)} V${Y(0) - 21}${__(414)}`;
      svg.innerHTML = o; const st = LOOP[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(st[3])}</b>${esc(st[4])}<span class="evi"><span class="pill${st[2] ? ' solid' : ''}">${st[2] === 'required' ? __(415) : st[2] ? __(416) : st[1] === 1 ? __(417) : __(418)}${__(419)}${esc(st[5])}</span>`;
      out.textContent = `${i + 1} / ${LOOP.length}`; el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === LOOP.length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(420); };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(LOOP.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= LOOP.length - 1) i = 0; ev.target.textContent = __(421); timer = setInterval(() => { if (i >= LOOP.length - 1) { stop(); return; } i++; draw(); }, 4200); }
      draw(); });
    draw(); return stop;
  };

  // ---- feature branches ---------------------------------------------------------
  D.branchFlow = el => {
    const ST = [
      [__(422), __(423)],
      [__(424), __(425)],
      [__(426), __(427)],
      [__(428), __(429)],
      [__(430), __(431)],
      [__(432), __(433)],
      [__(434), __(435)],
      [__(436), __(437)]
    ];
    let i = 0, timer = null;
    el.innerHTML = `${__(438)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const dot = (x, y, t, on, cls) => `<circle class="cm${on ? ' on' : ''}${cls ? ' ' + cls : ''}" cx="${x}" cy="${y}" r="11"/>${t ? `<text class="sub" text-anchor="middle" x="${x}" y="${y + (y < 100 ? -18 : 26)}">${t}</text>` : ''}`;
    function draw() { let o = `<text x="14" y="64">main</text><line class="edge" x1="70" y1="60" x2="${i >= 7 ? 700 : i >= 4 ? 470 : 240}" y2="60"/>`;
      o += dot(100, 60, 'a1', false) + dot(200, 60, 'a2', i === 0);
      if (i >= 4) o += dot(430, 60, __(439), i === 4);
      if (i >= 1) { o += `<text x="14" y="154">feat/links</text><path class="edge${i === 1 ? ' on' : ''}" d="M200 71 C 200 150, 240 150, 280 150"/><line class="edge" x1="280" y1="150" x2="${i >= 5 ? 560 : i >= 2 ? 390 : 290}" y2="150"/>`; }
      if (i >= 2) o += dot(300, 150, __(440), i === 2) + dot(380, 150, __(441), i === 2);
      if (i >= 3 && i < 7) o += `<rect class="box${i === 3 || i === 6 ? ' on' : ''}${__(446)}${i >= 6 ? __(442) : i === 5 ? __(443) : __(444)}</text><text class="sub" text-anchor="middle" x="663" y="170">${i >= 6 ? __(445) : 'preview-142.app'}</text>`;
      if (i >= 5) o += `<path class="edge${i === 5 ? ' on' : ''}" d="M430 71 C 430 130, 470 150, 500 150"/>` + dot(520, 150, __(447), i === 5);
      if (i >= 7) o += `<path class="edge on" d="M531 150 C 590 150, 600 60, 629 60"/>` + dot(640, 60, 'squash', true) + `${__(448)}`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(ST[i][0])}</b>${ST[i][1]}`; out.textContent = `${i + 1} / ${ST.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === ST.length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(449); };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(ST.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= ST.length - 1) i = 0; ev.target.textContent = __(450); timer = setInterval(() => { if (i >= ST.length - 1) { stop(); return; } i++; draw(); }, 3200); }
      draw(); });
    draw(); return stop;
  };

  // ---- deploy strategies ----------------------------------------------------
  D.deployViz = el => {
    const o6 = 'oooooo', F = (srv, pct, err, t, m, idle) => ({ srv, pct, err, t, m, idle });
    const PLAN = {
      rolling: { name: __(451), good: [F(o6, 0, 0, __(452), __(453)), F('nnoooo', 33, 0, __(454), __(455)), F('nnnnoo', 67, 0, __(456), __(457)), F('nnnnnn', 100, 0, __(458), __(459))],
        bad: [F(o6, 0, 0, __(460), __(461)), F('nnoooo', 33, 33, __(462), __(463)), F('oooooo', 0, 0, __(464), __(465))] },
      bluegreen: { name: __(466), good: [F(o6, 0, 0, __(467), __(468), 'xxxxxx'), F(o6, 0, 0, __(469), __(470), 'nnnnnn'), F('nnnnnn', 100, 0, __(471), __(472), 'oooooo'), F('nnnnnn', 100, 0, __(473), __(474), 'oooooo')],
        bad: [F(o6, 0, 0, __(475), __(476), 'xxxxxx'), F(o6, 0, 0, __(477), __(478), 'nnnnnn'), F('nnnnnn', 100, 100, __(479), __(480), 'oooooo'), F(o6, 0, 0, __(481), __(482), 'nnnnnn')] },
      canary: { name: __(483), good: [F(o6, 0, 0, __(484), ''), F('nooooo', 5, 0, __(485), __(486)), F('nnnooo', 50, 0, __(487), __(488)), F('nnnnnn', 100, 0, __(489), __(490))],
        bad: [F(o6, 0, 0, __(491), ''), F('nooooo', 5, 5, __(492), __(493)), F(o6, 0, 0, __(494), __(495))] },
      flag: { name: __(496), good: [F('nnnnnn', 0, 0, __(497), __(498)), F('nnnnnn', 5, 0, __(499), __(500)), F('nnnnnn', 50, 0, __(501), __(502)), F('nnnnnn', 100, 0, __(503), __(504))],
        bad: [F('nnnnnn', 0, 0, __(505), __(506)), F('nnnnnn', 5, 5, __(507), __(508)), F('nnnnnn', 0, 0, __(509), __(510))] }
    };
    let strat = 'canary', bad = false, i = 0, timer = null;
    el.innerHTML = `${__(511)}${Object.keys(PLAN).map(k => `<button class="btn" data-s="${k}">${PLAN[k].name}</button>`).join('')}${__(512)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const fr = () => PLAN[strat][bad ? 'bad' : 'good'];
    function draw() { const f = fr()[i]; let o = `${__(513)}`;
      [...f.srv].forEach((c, k) => { o += `<rect class="srv ${c === 'n' ? 'new' : 'old'}" x="${20 + k * 76}" y="34" width="66" height="44" rx="8"/><text text-anchor="middle" x="${53 + k * 76}" y="61">${c === 'n' ? 'v2' : 'v1'}</text>`; });
      if (f.idle) { o += `<text class="sub" x="500" y="24">${f.idle[0] === 'x' ? '' : __(514)}</text>`; [...f.idle].forEach((c, k) => { if (c !== 'x') o += `<rect class="srv idle" x="${500 + (k % 3) * 70}" y="${34 + Math.floor(k / 3) * 26}" width="62" height="20" rx="5"/><text class="sub" text-anchor="middle" x="${531 + (k % 3) * 70}" y="${48 + Math.floor(k / 3) * 26}">${c === 'n' ? 'v2' : 'v1'}</text>`; }); }
      o += `${__(517)}${strat === 'flag' ? __(515) : __(516)}${__(518)}${f.pct}%</text><rect class="srv old" x="20" y="120" width="680" height="18" rx="9"/><rect class="srv new" x="20" y="120" width="${6.8 * f.pct}" height="18" rx="9"/>`;
      o += `${__(519)}${f.err}%</text><rect class="srv old" x="20" y="174" width="680" height="14" rx="7"/><rect class="srv err" x="20" y="174" width="${6.8 * f.err}" height="14" rx="7"/>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.t)}</b>${esc(f.m)}`; out.textContent = `${i + 1} / ${fr().length}`;
      el.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === strat));
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === fr().length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(520); };
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (b.dataset.s) { stop(); strat = b.dataset.s; i = 0; }
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(fr().length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= fr().length - 1) i = 0; b.textContent = __(521); timer = setInterval(() => { if (i >= fr().length - 1) { stop(); return; } i++; draw(); }, 2400); }
      draw(); });
    el.querySelector('[data-bad]').addEventListener('change', ev => { stop(); bad = ev.target.checked; i = 0; draw(); });
    draw(); return stop;
  };

  // ---- step-through diagrams --------------------------------------------------
  D.vEnvs = el => flow(el, {
    w: 760, h: 240, label: __(522),
    nodes: [n('local', 14, 40, __(523), __(524)), n('ci', 162, 40, __(525), __(526)), n('prev', 310, 40, __(527), __(528)), n('stage', 458, 40, __(529), __(530)), n('prod', 606, 40, __(531), __(532)),
      n('img', 162, 160, __(533), __(534), 270), n('cfg', 458, 160, __(535), __(536), 272)],
    edges: [e('local', 'ci', __(537)), e('ci', 'prev'), e('prev', 'stage', __(538)), e('stage', 'prod', __(539)), e('ci', 'img', __(540))],
    steps: [
      s(__(541), __(542), ['local']),
      s(__(543), __(544), ['ci', 'img'], ['local-ci', 'ci-img']),
      s(__(545), __(546), ['prev'], ['ci-prev']),
      s(__(547), __(548), ['stage'], ['prev-stage']),
      s(__(549), __(550), ['prod'], ['stage-prod']),
      s(__(551), __(552), ['img']),
      s(__(553), __(554), ['cfg'])
    ]
  });
  D.vIac = el => flow(el, {
    w: 760, h: 240, label: __(555),
    frames: [{ x: 8, y: 8, w: 232, h: 224, label: __(556) }],
    nodes: [n('dock', 24, 34, 'Dockerfile', __(557), 200), n('pipe', 24, 98, __(558), __(559), 200), n('iac', 24, 162, __(560), __(561), 200),
      n('image', 310, 34, __(562), __(563), 150), n('run', 310, 98, __(564), __(565), 150), n('plan', 310, 162, 'Plan', __(566), 150), n('envs', 560, 98, __(567), __(568), 190)],
    edges: [e('dock', 'image', __(569)), e('pipe', 'run'), e('iac', 'plan'), e('image', 'envs'), e('run', 'envs', __(570)), e('plan', 'envs', __(571))],
    steps: [
      s(__(572), __(573), ['dock', 'pipe', 'iac']),
      s(__(574), __(575), ['dock', 'image'], ['dock-image']),
      s(__(576), __(577), ['pipe', 'run'], ['pipe-run']),
      s(__(578), __(579), ['iac', 'plan'], ['iac-plan']),
      s(__(580), __(581), ['plan', 'envs'], ['plan-envs', 'run-envs', 'image-envs']),
      s(__(582), __(583), ['plan'])
    ]
  });
  D.vTddAi = el => flow(el, {
    w: 760, h: 240, label: __(584),
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: __(585) }, { x: 8, y: 128, w: 744, h: 104, label: __(586) }],
    nodes: [n('cases', 20, 36, __(587), __(588), 150), n('lock', 250, 36, __(589), __(590), 150), n('hid', 480, 36, __(591), __(592), 130), n('ok', 640, 36, __(593), null, 100),
      n('tests', 130, 160, __(594), __(595), 140), n('impl', 330, 160, __(596), __(597), 140), n('mut', 530, 160, __(598), __(599), 170)],
    edges: [e('cases', 'tests'), e('tests', 'lock'), e('lock', 'impl'), e('impl', 'hid'), e('hid', 'mut'), e('mut', 'ok')],
    steps: [
      s(__(600), __(601), ['cases']),
      s(__(602), __(603), ['tests'], ['cases-tests']),
      s(__(604), __(605), ['lock'], ['tests-lock']),
      s(__(606), __(607), ['impl'], ['lock-impl']),
      s(__(608), __(609), ['hid'], ['impl-hid']),
      s(__(610), __(611), ['mut'], ['hid-mut']),
      s(__(612), __(613), ['ok'], ['mut-ok'])
    ]
  });
})();

}
