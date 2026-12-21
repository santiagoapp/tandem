// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-demos.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Interactive demos. Each entry takes (el, ctx) and may return a cleanup function.
// ctx = { state, save } so a demo can keep a learner's input between visits.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 0;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- generic step-through diagram -------------------------------------
  // cfg: { w, h, nodes:[{id,x,y,w,h,label,sub}], edges:[{id,from,to,label}],
  //        steps:[{title,text,nodes:[],edges:[],show:[],log}] , frames:[{x,y,w,h,label}] }
  function flow(el, cfg) {
    const id = 'fl' + (++uid);
    let i = 0, timer = null;
    el.innerHTML = `<div class="scroll"><svg class="dg" viewBox="0 0 ${cfg.w} ${cfg.h}" role="img" aria-label="${esc(cfg.label)}"></svg></div>
      <div class="cap" aria-live="polite"></div>
      ${cfg.steps.some(s => s.log) ? '<div class="tracelog"></div>' : ''}${__(0)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output'), log = el.querySelector('.tracelog');
    const N = Object.fromEntries(cfg.nodes.map(n => [n.id, Object.assign({ w: 110, h: 44 }, n)]));
    function anchor(a, b) {
      const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
      const dx = bx - ax, dy = by - ay;
      if (Math.abs(dx) * (a.h + b.h) >= Math.abs(dy) * (a.w + b.w)) {
        return dx > 0 ? [a.x + a.w, ay, b.x - 7, by] : [a.x, ay, b.x + b.w + 7, by];
      }
      return dy > 0 ? [ax, a.y + a.h, bx, b.y - 7] : [ax, a.y, bx, b.y + b.h + 7];
    }
    function draw() {
      const s = cfg.steps[i];
      const vis = n => !s.show || s.show.includes(n);
      let h = `<defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker>
        <marker id="${id}b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk-on" d="M0 0L10 5L0 10z"/></marker></defs>`;
      (cfg.frames || []).forEach(f => {
        if (f.show && !f.show.includes(i)) return;
        h += `<rect class="frame" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="10"/><text class="sub" x="${f.x + 10}" y="${f.y + 16}">${esc(f.label)}</text>`;
      });
      cfg.edges.forEach(e => {
        if (!vis(e.from) || !vis(e.to)) return;
        const on = (s.edges || []).includes(e.id);
        if (e.elbow) { // leave the side of `from`, travel level, then turn up or down into `to`
          const a = N[e.from], b = N[e.to], ay = a.y + a.h / 2, bx = b.x + b.w / 2, left = bx < a.x;
          const sx = left ? a.x : a.x + a.w, ty = ay > b.y ? b.y + b.h + 7 : b.y - 7;
          h += `<path class="edge${on ? ' on' : ''}" d="M${sx} ${ay} H${bx} V${ty}" marker-end="url(#${id}${on ? 'b' : 'a'})"/>`;
          if (e.label) h += `<text class="elabel${on ? ' on' : ''}" text-anchor="middle" x="${(sx + bx) / 2}" y="${ay - 6}">${esc(e.label)}</text>`;
          return;
        }
        const [x1, y1, x2, y2] = anchor(N[e.from], N[e.to]);
        const off = e.off || 0, horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1);
        const p = horiz ? [x1, y1 + off, x2, y2 + off] : [x1 + off, y1, x2 + off, y2];
        h += `<line class="edge${on ? ' on' : ''}" x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" marker-end="url(#${id}${on ? 'b' : 'a'})"/>`;
        if (e.label) h += `<text class="elabel${on ? ' on' : ''}" text-anchor="${horiz ? 'middle' : 'start'}" x="${(p[0] + p[2]) / 2 + (horiz ? 0 : 6)}" y="${(p[1] + p[3]) / 2 + (horiz ? (off > 0 ? 14 : -6) : 4)}">${esc(e.label)}</text>`;
      });
      cfg.nodes.forEach(n0 => {
        const n = N[n0.id]; if (!vis(n.id)) return;
        const on = (s.nodes || []).includes(n.id);
        h += `<rect class="box${on ? ' on' : ''}" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8"/>
          <text text-anchor="middle" x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + (n.sub ? -2 : 4)}">${esc(n.label)}</text>`;
        if (n.sub) h += `<text class="sub" text-anchor="middle" x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + 13}">${esc(n.sub)}</text>`;
      });
      svg.innerHTML = h;
      cap.innerHTML = `<b>${esc(s.title)}</b>${s.text}`;
      out.textContent = `${i + 1} / ${cfg.steps.length}`;
      if (log) log.innerHTML = cfg.steps.slice(0, i + 1).filter(x => x.log).map(x => `<div>${esc(x.log)}</div>`).join('');
      el.querySelector('[data-a=prev]').disabled = i === 0;
      el.querySelector('[data-a=next]').disabled = i === cfg.steps.length - 1;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(1); }
    el.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(cfg.steps.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === cfg.steps.length - 1) i = 0;
        e.target.textContent = __(2);
        timer = setInterval(() => { if (i >= cfg.steps.length - 1) { stop(); return; } i++; draw(); }, 2200);
      }
      draw();
    });
    draw();
    return stop;
  }

  const D = {};

  // ---- stage 0 ------------------------------------------------------------
  D.spacing = el => {
    let mode = 'spaced';
    const W = 640, H = 240, L = 44, B = 200, T = 18, R = 620, days = 30;
    const x = d => L + (R - L) * d / days, y = r => B - (B - T) * r;
    function curve(reviews) {
      let pts = [], S = 1.6, last = 0, rv = reviews.slice(), end = 0;
      for (let d = 0; d <= days; d += 0.25) {
        if (rv.length && d >= rv[0]) { last = rv.shift(); S *= 2.3; }
        end = Math.exp(-(d - last) / S);
        pts.push(`${x(d).toFixed(1)},${y(end).toFixed(1)}`);
      }
      return { pts: pts.join(' '), end };
    }
    function draw() {
      const cram = curve([]), sp = curve([1, 4, 10, 21]);
      const a = mode === 'spaced' ? sp : cram;
      el.innerHTML = `${__(5)}${mode === 'cram'}${__(6)}${mode === 'spaced'}${__(7)}${W} ${H}${__(8)}${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="edge" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>
        <text class="sub" x="${L - 6}" y="${T + 4}" text-anchor="end">100%</text><text class="sub" x="${L - 6}" y="${B + 4}" text-anchor="end">0</text>
        ${[0, 10, 20, 30].map(d => `<text class="sub" x="${x(d)}" y="${B + 18}${__(3)}${d}${__(4)}`).join('')}
        <polyline points="${(mode === 'spaced' ? cram : sp).pts}" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>
        <polyline points="${a.pts}" fill="none" stroke="var(--line)" stroke-width="3"/>
        <circle cx="${x(days)}" cy="${y(a.end)}" r="5" fill="var(--line)"/>
        <text x="${x(days) - 10}" y="${y(a.end) - 10}${__(9)}${Math.round(a.end * 100)}${__(10)}`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; draw(); } });
    draw();
  };

  D.radar = (el, ctx) => {
    const axes = ctx.axes;
    const lv = [__(11), __(12), __(13), __(14), __(15)];
    const sk = ctx.state.skill;
    el.innerHTML = `${__(16)}${axes.map(a =>
      `<label for="sk-${a.id}">${esc(a.label)}<output id="sko-${a.id}"></output><input type="range" id="sk-${a.id}" min="0" max="4" step="1" value="${sk[a.id] ?? 1}"></label>`).join('')}${__(17)}`;
    const svg = el.querySelector('svg'), verdict = el.querySelector('.verdict');
    function draw() {
      const cx = 160, cy = 150, R = 105, n = axes.length;
      const pt = (k, v) => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
      let h = '';
      [0.25, 0.5, 0.75, 1].forEach(r => h += `<polygon points="${axes.map((_, k) => pt(k, r).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="currentColor" opacity=".18"/>`);
      const vals = axes.map(a => +(document.getElementById('sk-' + a.id).value));
      axes.forEach((a, k) => {
        const [lx, ly] = pt(k, 1.17);
        h += `<line x1="${cx}" y1="${cy}" x2="${pt(k, 1)[0]}" y2="${pt(k, 1)[1]}" stroke="currentColor" opacity=".18"/>
          <text class="sub" x="${lx}" y="${ly + 4}" text-anchor="middle">${esc(a.short)}</text>`;
        document.getElementById('sko-' + a.id).textContent = lv[vals[k]];
      });
      h += `<polygon points="${vals.map((v, k) => pt(k, Math.max(v, 0.15) / 4).map(z => z.toFixed(1)).join(',')).join(' ')}" fill="var(--signal)" fill-opacity=".22" stroke="var(--signal)" stroke-width="2.5"/>`;
      svg.innerHTML = h;
      const first = axes.findIndex((a, k) => vals[k] < 3);
      verdict.innerHTML = first < 0
        ? __(18)
        : `${__(19)}${axes[first].id}"><b>${esc(axes[first].label)}${__(20)}`;
    }
    el.addEventListener('input', e => {
      if (!e.target.id.startsWith('sk-')) return;
      sk[e.target.id.slice(3)] = +e.target.value; ctx.save(); draw();
    });
    draw();
  };

  // ---- stage 1 ------------------------------------------------------------
  D.callstack = el => {
    const steps = [
      { st: ['fact(4)'], ln: 1, t: __(21) },
      { st: ['fact(4)', 'fact(3)'], ln: 3, t: __(22) },
      { st: ['fact(4)', 'fact(3)', 'fact(2)'], ln: 3, t: __(23) },
      { st: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'], ln: 2, t: __(24) },
      { st: ['fact(4)', 'fact(3)', 'fact(2) → 2 × 1 = 2'], ln: 3, t: __(25) },
      { st: ['fact(4)', 'fact(3) → 3 × 2 = 6'], ln: 3, t: __(26) },
      { st: ['fact(4) → 4 × 6 = 24'], ln: 3, t: __(27) }
    ];
    const code = ['function fact(n) {', '  if (n <= 1) return 1;', '  return n * fact(n - 1);', '}'];
    let i = 0;
    function draw() {
      const s = steps[i];
      el.innerHTML = `${__(28)}${code.map((c, k) => k === s.ln - 1 ? `<b style="color:var(--line)">${esc(c)}   ◀</b>` : esc(c)).join('\n')}${__(29)}${s.st.map(f => `<div>${esc(f)}</div>`).join('')}</div></div></div>
        <div class="cap" aria-live="polite">${esc(s.t)}</div>
        <div class="ctl"><button class="btn" data-a="p" ${i === 0 ? 'disabled' : ''}${__(30)}${i === steps.length - 1 ? 'disabled' : ''}${__(31)}${i + 1} / ${steps.length}${__(32)}`;
    }
    el.addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'p') i--; if (a === 'n') i++; if (a) draw(); });
    draw();
  };

  // ---- stage 2 ------------------------------------------------------------
  D.bigO = el => {
    const rows = [
      ['O(1)', __(33), n => 0],
      ['O(log n)', __(34), n => Math.log10(Math.max(1, Math.log2(n)))],
      ['O(n)', __(35), n => Math.log10(n)],
      ['O(n log n)', __(36), n => Math.log10(n * Math.max(1, Math.log2(n)))],
      ['O(n²)', __(37), n => 2 * Math.log10(n)],
      ['O(2ⁿ)', __(38), n => n * 0.30103]
    ];
    const fmtT = l => { // l = log10(seconds)
      if (l > 17.6) return __(39);
      const s = Math.pow(10, l);
      if (s < 1e-6) return __(40);
      if (s < 1e-3) return (s * 1e6).toFixed(0) + ' µs';
      if (s < 1) return (s * 1e3).toFixed(0) + ' ms';
      if (s < 120) return s.toFixed(1) + ' s';
      if (s < 7200) return (s / 60).toFixed(0) + __(41);
      if (s < 172800) return (s / 3600).toFixed(0) + __(42);
      if (s < 3.15e7 * 2) return (s / 86400).toFixed(0) + __(43);
      return Number((s / 3.15e7).toPrecision(2)).toLocaleString('en-US') + __(44);
    };
    el.innerHTML = `${__(45)}${rows.map(r => `<div class="r"><b>${r[0]}</b><div class="tr"><i></i></div><span></span></div>`).join('')}${__(46)}`;
    const out = el.querySelector('output'), rs = [...el.querySelectorAll('.r')];
    function draw() {
      const n = Math.round(Math.pow(10, el.querySelector('input').value / 10));
      out.textContent = 'n = ' + n.toLocaleString('en-US');
      rows.forEach((r, k) => {
        const l = r[2](n);
        rs[k].querySelector('i').style.width = Math.max(1.5, Math.min(100, l / 18 * 100)) + '%';
        rs[k].querySelector('span').textContent = r[1] + ' · ' + fmtT(l - 8);
      });
    }
    el.addEventListener('input', draw); draw();
  };

  D.searchRace = el => {
    const arr = Array.from({ length: 32 }, (_, k) => k * 3 + 2);
    let tgt = 27, timer = null;
    el.innerHTML = `${__(47)}`;
    const lin = el.querySelector('[data-r=lin]'), bin = el.querySelector('[data-r=bin]');
    function paint(row, seen, cur, hit) {
      row.innerHTML = arr.map((v, k) => `<b data-k="${k}" class="${k === tgt ? 'tgt ' : ''}${hit === k ? 'hit' : cur === k ? 'cur' : seen.has(k) ? 'seen' : ''}">${v}</b>`).join('');
    }
    function reset() { clearInterval(timer); paint(lin, new Set(), -1, -1); paint(bin, new Set(), -1, -1); el.querySelector('#sr-lo').textContent = ''; el.querySelector('#sr-bo').textContent = ''; }
    function run() {
      reset();
      let li = 0, lo = 0, hi = arr.length - 1, ls = new Set(), bs = new Set(), ld = false, bd = false, lc = 0, bc = 0;
      const tick = () => {
        if (!ld) { lc++; if (li === tgt) { ld = true; paint(lin, ls, -1, li); } else { paint(lin, ls, li, -1); ls.add(li); li++; } el.querySelector('#sr-lo').textContent = `· ${lc}${__(48)}`; }
        if (!bd) {
          bc++; const mid = (lo + hi) >> 1;
          if (mid === tgt) { bd = true; paint(bin, bs, -1, mid); }
          else { paint(bin, bs, mid, -1); if (arr[mid] < arr[tgt]) { for (let k = lo; k <= mid; k++) bs.add(k); lo = mid + 1; } else { for (let k = mid; k <= hi; k++) bs.add(k); hi = mid - 1; } }
          el.querySelector('#sr-bo').textContent = `· ${bc}${__(49)}`;
        }
        if (ld && bd) clearInterval(timer);
      };
      tick(); timer = setInterval(tick, reduced() ? 0 : 380);
    }
    el.addEventListener('click', e => {
      if (e.target.dataset.k) { tgt = +e.target.dataset.k; reset(); }
      else if (e.target.classList.contains('btn')) run();
    });
    reset();
    return () => clearInterval(timer);
  };

  D.graphWalk = el => {
    const C = 17, Rw = 9, S = [4, 1], G = [4, 15];
    const walls = new Set();
    [[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [2, 9], [3, 9], [4, 9], [5, 9], [6, 9], [7, 9], [0, 12], [1, 12], [2, 12], [3, 12], [5, 12], [6, 12], [6, 13]].forEach(([r, c]) => walls.add(r * C + c));
    let mode = 'bfs', timer = null;
    el.innerHTML = `${__(50)}`;
    const grid = el.querySelector('.gridw'), cap = el.querySelector('.cap');
    function paint(vis, path) {
      let h = '';
      for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) {
        const k = r * C + c;
        h += `<i class="${walls.has(k) ? 'w' : r === S[0] && c === S[1] ? 's' : r === G[0] && c === G[1] ? 'g' : path.has(k) ? 'p' : vis.has(k) ? 'v' : ''}"></i>`;
      }
      grid.innerHTML = h;
    }
    function run() {
      clearInterval(timer);
      const start = S[0] * C + S[1], goal = G[0] * C + G[1];
      const prev = new Map([[start, -1]]), order = [], fr = [start], done = new Set();
      const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
      while (fr.length) {
        const cur = mode === 'bfs' ? fr.shift() : fr.pop();
        if (mode === 'dfs') { if (done.has(cur)) continue; done.add(cur); }
        order.push(cur); if (cur === goal) break;
        const r = (cur / C) | 0, c = cur % C;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc, k = nr * C + nc;
          if (nr < 0 || nc < 0 || nr >= Rw || nc >= C || walls.has(k)) continue;
          if (mode === 'bfs') { if (!prev.has(k)) { prev.set(k, cur); fr.push(k); } }
          else if (!done.has(k)) { prev.set(k, cur); fr.push(k); }
        }
      }
      const path = []; for (let k = goal; k !== -1 && k !== undefined; k = prev.get(k)) path.push(k);
      let i = 0; const vis = new Set();
      const fin = () => { paint(new Set(order), new Set(path)); cap.innerHTML = `<b>${mode === 'bfs' ? __(51) : __(52)}${__(55)}${order.length}${__(56)}${path.length - 1}${__(57)}${mode === 'bfs' ? __(53) : __(54)}`; };
      if (reduced()) { fin(); return; }
      timer = setInterval(() => { if (i >= order.length) { clearInterval(timer); fin(); return; } vis.add(order[i++]); paint(vis, new Set()); }, 28);
    }
    el.addEventListener('click', e => {
      if (e.target.dataset.m) { mode = e.target.dataset.m; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); run(); }
      if (e.target.dataset.a === 'run') run();
    });
    paint(new Set(), new Set());
    return () => clearInterval(timer);
  };

  D.hashing = el => {
    const NB = 8, buckets = Array.from({ length: NB }, () => []);
    const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);
    ['ana', 'li', 'omar', 'zoe', 'raj'].forEach(k => buckets[hash(k) % NB].push(k));
    let hot = -1, hotKey = '', msg = __(58);
    function draw() {
      const n = buckets.reduce((a, b) => a + b.length, 0);
      el.querySelector('.buckets').innerHTML = buckets.map((b, k) => `<div class="b${k === hot ? ' on' : ''}"><b>${k}</b><div class="ch">${b.map(x => `<span class="chip${k === hot && x === hotKey ? ' on' : ''}">${esc(x)}</span>`).join('') || __(59)}</div></div>`).join('');
      el.querySelector('.cap').innerHTML = msg;
      el.querySelector('output').textContent = `${__(60)}${n}${__(61)}${NB}${__(62)}${(n / NB).toFixed(2)}`;
    }
    el.innerHTML = `${__(63)}`;
    const inp = el.querySelector('input');
    function act(kind) {
      const k = inp.value.trim().toLowerCase(); if (!k) return;
      const h = hash(k), b = h % NB; hot = b; hotKey = k;
      const at = buckets[b].indexOf(k);
      if (kind === 'add') {
        if (at < 0) buckets[b].push(k);
        msg = `<b>hash("${esc(k)}") = ${h}</b>${h} mod ${NB} = ${b}${__(68)}${b}${__(69)}${at >= 0 ? __(64) : buckets[b].length > 1 ? `${__(65)}${buckets[b].length - 1}${__(66)}` : __(67)}`;
      } else {
        msg = `<b>hash("${esc(k)}") = ${h}${__(79)}${b}${__(80)}${at >= 0 ? `${__(71)}${at + 1}${__(72)}${at ? __(70) : ''}${__(73)}${buckets.reduce((a, x) => a + x.length, 0)}${__(74)}` : `${__(76)}${buckets[b].length}${__(77)}${buckets[b].length === 1 ? '' : __(75)}${__(78)}`}`;
      }
      draw();
    }
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); act('add'); });
    el.querySelector('[data-a=find]').addEventListener('click', () => act('find'));
    draw();
  };

  // ---- stage 3 ------------------------------------------------------------
  D.requestTrip = el => flow(el, {
    w: 760, h: 250, label: __(81),
    nodes: [
      { id: 'br', x: 10, y: 100, w: 100, label: __(82) }, { id: 'dns', x: 150, y: 16, w: 110, label: 'DNS', sub: __(83) },
      { id: 'cdn', x: 300, y: 100, w: 110, label: __(84), sub: __(85) }, { id: 'app', x: 460, y: 100, w: 120, label: __(86), sub: __(87) },
      { id: 'cache', x: 630, y: 16, w: 110, label: __(88), sub: __(89) }, { id: 'db', x: 630, y: 180, w: 110, label: __(90), sub: __(91) }
    ],
    edges: [
      { id: 'e1', from: 'br', to: 'dns', label: __(92) }, { id: 'e2', from: 'br', to: 'cdn', label: __(93), off: -8 }, { id: 'e3', from: 'cdn', to: 'app', label: __(94), off: -8 },
      { id: 'e4', from: 'app', to: 'cache', label: 'get' }, { id: 'e5', from: 'app', to: 'db', label: 'SQL' },
      { id: 'e6', from: 'app', to: 'cdn', label: __(95), off: 8 }, { id: 'e7', from: 'cdn', to: 'br', label: 'HTML / JSON', off: 8 }
    ],
    steps: [
      { title: __(96), text: __(97), nodes: ['br'] },
      { title: __(98), text: __(99), nodes: ['br', 'dns'], edges: ['e1'] },
      { title: __(100), text: __(101), nodes: ['br', 'cdn'], edges: ['e2'] },
      { title: __(102), text: __(103), nodes: ['cdn', 'app'], edges: ['e2', 'e3'] },
      { title: __(104), text: __(105), nodes: ['app', 'cache'], edges: ['e4'] },
      { title: __(106), text: __(107), nodes: ['app', 'db'], edges: ['e5'] },
      { title: __(108), text: __(109), nodes: ['app', 'cdn', 'br'], edges: ['e6', 'e7'] }
    ]
  });

  D.indexScan = el => {
    let key = 42, timer = null;
    const leaves = Array.from({ length: 16 }, (_, k) => [k * 4 + 1, k * 4 + 4]);
    el.innerHTML = `${__(110)}`;
    const out = el.querySelector('output'), cap = el.querySelector('.cap');
    function paint(on, hit) {
      el.querySelector('[data-l="0"]').innerHTML = `<div class="nd${on.has('r') ? ' on' : ''}${__(111)}`;
      el.querySelector('[data-l="1"]').innerHTML = [0, 1, 2, 3].map(k => `<div class="nd${on.has('i' + k) ? ' on' : ''}">${k * 16 + 1}–${k * 16 + 16}</div>`).join('');
      el.querySelector('[data-l="2"]').innerHTML = leaves.map((l, k) => `<div class="nd${hit === k ? ' hit' : on.has('l' + k) ? ' on' : ''}">${l[0]}<br>${l[1]}</div>`).join('');
      out.textContent = 'id = ' + key;
    }
    function run(kind) {
      clearInterval(timer);
      const leaf = (key - 1) >> 2, seq = kind === 'idx' ? ['r', 'i' + ((key - 1) >> 4), 'l' + leaf] : Array.from({ length: leaf + 1 }, (_, k) => 'l' + k);
      const on = new Set(); let i = 0;
      const fin = () => { seq.forEach(s => on.add(s)); paint(on, leaf); cap.innerHTML = `<b>${kind === 'idx' ? __(112) : __(113)}${__(117)}${seq.length}${__(118)}${seq.length > 1 ? __(114) : ''}${__(119)}${kind === 'idx' ? __(115) : __(116)}`; };
      if (reduced()) { fin(); return; }
      timer = setInterval(() => { if (i >= seq.length) { clearInterval(timer); fin(); return; } on.add(seq[i++]); paint(on, -1); }, kind === 'idx' ? 480 : 150);
    }
    el.addEventListener('input', e => { key = +e.target.value; clearInterval(timer); paint(new Set(), -1); });
    el.addEventListener('click', e => { if (e.target.dataset.a) run(e.target.dataset.a); });
    paint(new Set(), -1);
    return () => clearInterval(timer);
  };

  // ---- stage 4 ------------------------------------------------------------
  D.archStyles = el => {
    const mods = [__(120), __(121), __(122), __(123)];
    const info = {
      mono: [__(124), __(125)],
      modular: [__(126), __(127)],
      micro: [__(128), __(129)]
    };
    let m = 'modular';
    function svg() {
      const x = k => 60 + k * 165;
      let h = `<defs><marker id="asm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      if (m !== 'micro') {
        h += `<rect class="frame" x="30" y="20" width="700" height="${m === 'mono' ? 130 : 130}${__(130)}`;
        mods.forEach((n, k) => h += `<rect class="box${m === 'modular' ? ' on' : ''}" x="${x(k)}" y="62" width="125" height="50" rx="8"/><text x="${x(k) + 62}" y="91" text-anchor="middle">${n}</text>`);
        if (m === 'mono') {
          [[0, 1], [1, 2], [2, 3]].forEach(([a, b]) => h += `<line class="edge" x1="${x(a) + 125}" y1="78" x2="${x(b) - 6}" y2="78" marker-end="url(#asm)"/><line class="edge" x1="${x(b)}" y1="98" x2="${x(a) + 131}" y2="98" marker-end="url(#asm)"/>`);
          h += `<path class="edge" d="M${x(0) + 62} 62 C ${x(0) + 62} 34, ${x(2) + 62} 34, ${x(2) + 62} 56" marker-end="url(#asm)"/><path class="edge" d="M${x(3) + 62} 112 C ${x(3) + 62} 142, ${x(1) + 62} 142, ${x(1) + 62} 118" marker-end="url(#asm)"/>`;
          h += `${__(131)}`;
        } else {
          [[0, 1], [1, 3], [0, 2]].forEach(([a, b], q) => q < 2 ? h += `<line class="edge" x1="${x(a) + 125}" y1="87" x2="${x(b) - 6}" y2="87" marker-end="url(#asm)"/>` : h += `<path class="edge" d="M${x(a) + 62} 62 C ${x(a) + 62} 40, ${x(b) + 62} 40, ${x(b) + 62} 56" marker-end="url(#asm)"/>`);
          h += `${__(132)}`;
        }
        h += `<rect class="box" x="230" y="190" width="300" height="40" rx="8"/><text x="380" y="214" text-anchor="middle">${m === 'mono' ? __(133) : __(134)}</text>`;
        mods.forEach((_, k) => h += `<line class="edge" x1="${x(k) + 62}" y1="112" x2="${330 + k * 34}" y2="184" marker-end="url(#asm)"/>`);
      } else {
        mods.forEach((n, k) => {
          h += `<rect class="frame" x="${x(k) - 12}" y="20" width="149" height="210" rx="12"/><rect class="box on" x="${x(k)}" y="42" width="125" height="50" rx="8"/><text x="${x(k) + 62}" y="71" text-anchor="middle">${n}</text>
            <rect class="box" x="${x(k) + 12}" y="170" width="100" height="40" rx="8"/><text x="${x(k) + 62}${__(135)}${x(k) + 62}" y1="92" x2="${x(k) + 62}" y2="164" marker-end="url(#asm)"/>`;
          if (k < 3) h += `<line class="edge on" x1="${x(k) + 125}" y1="67" x2="${x(k + 1) - 6}" y2="67" marker-end="url(#asm)"/><text class="elabel on" x="${x(k) + 145}${__(136)}`;
        });
        h += `${__(137)}`;
      }
      return h;
    }
    function draw() {
      el.innerHTML = `${__(141)}${[['mono', __(138)], ['modular', __(139)], ['micro', __(140)]].map(([k, l]) => `<button class="btn" data-m="${k}" aria-pressed="${k === m}">${l}</button>`).join('')}${__(142)}${esc(info[m][0])}${__(143)}${svg()}</svg></div>
        <div class="cap" aria-live="polite"><b>${info[m][0]}</b>${info[m][1]}${__(144)}`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { m = e.target.dataset.m; draw(); } });
    draw();
  };

  D.scaleUp = el => flow(el, {
    w: 760, h: 300, label: __(145),
    nodes: [
      { id: 'u', x: 10, y: 120, w: 80, label: __(146) }, { id: 'cdn', x: 120, y: 20, w: 100, label: 'CDN', sub: __(147) },
      { id: 'lb', x: 130, y: 120, w: 100, label: __(148) }, { id: 'a1', x: 280, y: 80, w: 100, label: __(149) }, { id: 'a2', x: 280, y: 160, w: 100, label: __(150) },
      { id: 'c', x: 440, y: 20, w: 100, label: __(151) }, { id: 'db', x: 440, y: 120, w: 110, label: __(152), sub: __(153) },
      { id: 'rr', x: 620, y: 120, w: 120, label: __(154), sub: __(155) }, { id: 'q', x: 440, y: 230, w: 100, label: __(156) }, { id: 'w', x: 620, y: 230, w: 120, label: __(157), sub: __(158) }
    ],
    edges: [
      { id: 'u-a1', from: 'u', to: 'a1' }, { id: 'u-lb', from: 'u', to: 'lb' }, { id: 'u-cdn', from: 'u', to: 'cdn' }, { id: 'lb-a1', from: 'lb', to: 'a1' }, { id: 'lb-a2', from: 'lb', to: 'a2' },
      { id: 'a1-db', from: 'a1', to: 'db' }, { id: 'a2-db', from: 'a2', to: 'db' }, { id: 'a1-c', from: 'a1', to: 'c' }, { id: 'db-rr', from: 'db', to: 'rr', label: __(159) },
      { id: 'a2-q', from: 'a2', to: 'q', label: __(160) }, { id: 'q-w', from: 'q', to: 'w' }
    ],
    steps: [
      { title: __(161), text: __(162), show: ['u', 'a1'], nodes: ['a1'], edges: ['u-a1'] },
      { title: __(163), text: __(164), show: ['u', 'a1', 'db'], nodes: ['db'], edges: ['a1-db'] },
      { title: __(165), text: __(166), show: ['u', 'lb', 'a1', 'a2', 'db'], nodes: ['lb', 'a2'], edges: ['u-lb', 'lb-a1', 'lb-a2'] },
      { title: __(167), text: __(168), show: ['u', 'lb', 'a1', 'a2', 'db', 'c'], nodes: ['c'], edges: ['a1-c'] },
      { title: __(169), text: __(170), show: ['u', 'lb', 'a1', 'a2', 'db', 'c', 'rr'], nodes: ['rr'], edges: ['db-rr'] },
      { title: __(171), text: __(172), show: ['u', 'lb', 'a1', 'a2', 'db', 'c', 'rr', 'q', 'w'], nodes: ['q', 'w'], edges: ['a2-q', 'q-w'] },
      { title: __(173), text: __(174), nodes: ['cdn'], edges: ['u-cdn'] }
    ]
  });

  // ---- stage 5 ------------------------------------------------------------
  D.pipeline = el => {
    const stages = ['Commit', __(175), __(176), __(177), __(178), __(179)];
    let timer = null;
    el.innerHTML = `${__(180)}${stages.map(s => `<div>${s}</div>`).join('')}${__(181)}`;
    const cells = [...el.querySelectorAll('.pipe div')], cap = el.querySelector('.cap');
    function run() {
      clearInterval(timer);
      const bug = el.querySelector('#pl-bug').checked, tests = el.querySelector('#pl-tests').checked;
      cells.forEach(c => c.className = ''); let i = 0;
      const step = () => {
        if (i > 0) cells[i - 1].className = 'ok';
        if (i >= cells.length) { clearInterval(timer);
          cap.innerHTML = !bug && !tests ? __(182) : bug ? __(183) : __(184);
          if (bug) cells[cells.length - 1].className = 'fail'; return; }
        const skip = !tests && (i === 2 || i === 3);
        if (bug && tests && i === 2) { cells[i].className = 'fail'; clearInterval(timer); cap.innerHTML = __(185); return; }
        cells[i].className = skip ? '' : 'run'; if (skip) cells[i].style.opacity = .35; else cells[i].style.opacity = 1;
        i++;
      };
      cells.forEach(c => c.style.opacity = 1);
      if (reduced()) { while (timer !== 0 && i <= cells.length) { const before = i; step(); if (i === before) break; } return; }
      step(); timer = setInterval(step, 520);
    }
    el.querySelector('.btn').addEventListener('click', run);
    return () => clearInterval(timer);
  };

  // ---- stage 6 ------------------------------------------------------------
  D.tokens = el => {
    el.innerHTML = `${__(186)}`;
    const ta = el.querySelector('textarea'), toks = el.querySelector('.toks'), stats = el.querySelector('.stats');
    function draw() {
      const parts = ta.value.match(/\s?[A-Za-zÀ-ÿ]+|\s?\d+|\s?[^\sA-Za-zÀ-ÿ\d]/g) || [];
      const out = [];
      parts.forEach(p => { const w = p.trim(); if (w.length > 7 && /[A-Za-z]/.test(w)) { const lead = p.length - w.length; out.push(p.slice(0, lead + 4)); for (let k = 4; k < w.length; k += 4) out.push(w.slice(k, k + 4)); } else out.push(p); });
      toks.innerHTML = out.map(t => `<span>${esc(t)}</span>`).join('');
      const n = out.length, ch = ta.value.length;
      stats.innerHTML = `<div><b>${ch}${__(187)}${n}${__(188)}${n ? (ch / n).toFixed(1) : '0'}${__(189)}${Math.round(1e6 / Math.max(n, 1)).toLocaleString('en-US')}${__(190)}`;
    }
    ta.addEventListener('input', draw); draw();
  };

  D.agentLoop = el => flow(el, {
    w: 720, h: 240, label: __(191),
    nodes: [
      { id: 'ctx', x: 20, y: 100, w: 150, h: 50, label: __(192), sub: __(193) }, { id: 'm', x: 250, y: 100, w: 130, h: 50, label: __(194), sub: __(195) },
      { id: 't', x: 480, y: 30, w: 130, h: 50, label: __(196), sub: __(197) }, { id: 'r', x: 480, y: 170, w: 130, h: 50, label: __(198), sub: __(199) },
      { id: 'done', x: 250, y: 4, w: 130, h: 50, label: __(200), sub: __(201) }
    ],
    edges: [
      { id: 'c-m', from: 'ctx', to: 'm', label: __(202) }, { id: 'm-t', from: 'm', to: 't', label: __(203) }, { id: 't-r', from: 't', to: 'r', label: __(204) },
      { id: 'r-c', from: 'r', to: 'ctx', label: __(205), elbow: true }, { id: 'm-d', from: 'm', to: 'done', label: __(206) }
    ],
    steps: [
      { title: __(207), text: __(208), nodes: ['ctx'], log: 'user: the cart total test is failing, fix it' },
      { title: __(209), text: __(210), nodes: ['m', 't'], edges: ['c-m', 'm-t'], log: 'model → tool: run `npm test`' },
      { title: __(211), text: __(212), nodes: ['r', 'ctx'], edges: ['t-r', 'r-c'], log: 'result: 1 failed: cart.total expected 2700, got 2430' },
      { title: __(213), text: __(214), nodes: ['m', 't'], edges: ['c-m', 'm-t'], log: 'model → tool: read cart.js · edit line 14' },
      { title: __(215), text: __(216), nodes: ['t', 'r', 'ctx'], edges: ['t-r', 'r-c'], log: 'result: 12 passed, 0 failed' },
      { title: __(217), text: __(218), nodes: ['m', 'done'], edges: ['c-m', 'm-d'], log: 'model: fixed. The discount was applied twice in total()' }
    ]
  });

  D.ragFlow = el => flow(el, {
    w: 760, h: 240, label: __(219),
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: __(220) }, { x: 8, y: 122, w: 744, h: 110, label: __(221) }],
    nodes: [
      { id: 'docs', x: 30, y: 36, w: 110, label: __(222) }, { id: 'chunk', x: 200, y: 36, w: 110, label: __(223) }, { id: 'emb', x: 370, y: 36, w: 130, label: __(224) }, { id: 'vs', x: 580, y: 36, w: 140, label: __(225) },
      { id: 'q', x: 30, y: 160, w: 110, label: __(226) }, { id: 'ret', x: 200, y: 160, w: 130, label: __(227), sub: __(228) }, { id: 'p', x: 400, y: 160, w: 130, label: 'Prompt', sub: __(229) }, { id: 'llm', x: 600, y: 160, w: 120, label: __(230), sub: __(231) }
    ],
    edges: [
      { id: 'd-c', from: 'docs', to: 'chunk', label: __(232) }, { id: 'c-e', from: 'chunk', to: 'emb' }, { id: 'e-v', from: 'emb', to: 'vs', label: __(233) },
      { id: 'q-r', from: 'q', to: 'ret' }, { id: 'v-r', from: 'vs', to: 'ret', label: __(234) }, { id: 'r-p', from: 'ret', to: 'p' }, { id: 'p-l', from: 'p', to: 'llm' }
    ],
    steps: [
      { title: __(235), text: __(236), nodes: ['docs', 'q'] },
      { title: __(237), text: __(238), nodes: ['chunk', 'emb', 'vs'], edges: ['d-c', 'c-e', 'e-v'] },
      { title: __(239), text: __(240), nodes: ['q', 'ret', 'vs'], edges: ['q-r', 'v-r'] },
      { title: __(241), text: __(242), nodes: ['ret', 'p'], edges: ['r-p'] },
      { title: __(243), text: __(244), nodes: ['p', 'llm'], edges: ['p-l'] }
    ]
  });

  D.trifecta = el => {
    const parts = [['data', __(245), __(246)], ['untrusted', __(247), __(248)], ['out', __(249), __(250)]];
    const on = { data: true, untrusted: true, out: false };
    function draw() {
      const all = parts.every(p => on[p[0]]), c = [[150, 95], [105, 170], [195, 170]];
      el.innerHTML = `${__(255)}${parts.map(p =>
        `<button class="btn" data-k="${p[0]}" aria-pressed="${on[p[0]]}" style="text-align:left">${p[1]}<br><span style="font-weight:400;font-size:12.5px">${p[2]}</span></button>`).join('')}${__(256)}${parts.map((p, k) => `<circle cx="${c[k][0]}" cy="${c[k][1]}" r="68" fill="${on[p[0]] ? (all ? 'var(--bad)' : 'var(--line)') : 'none'}" fill-opacity=".2" stroke="${on[p[0]] ? (all ? 'var(--bad)' : 'var(--line)') : 'currentColor'}" stroke-width="2" ${on[p[0]] ? '' : 'stroke-dasharray="4 4" opacity=".5"'}/>`).join('')}${__(257)}${all ? __(251) : ''}</svg></div>
        <div class="verdict${all ? ' danger' : ''}" aria-live="polite">${all ? __(252) : `${__(253)}${parts.filter(p => on[p[0]]).length}${__(254)}`}${__(258)}`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { on[b.dataset.k] = !on[b.dataset.k]; draw(); } });
    draw();
  };

  // ---- stage 7 ------------------------------------------------------------
  D.rice = el => {
    const rows = [[__(259), 800, 2, 80, 3], [__(260), 2500, 0.5, 90, 2], [__(261), 1200, 2, 50, 6], [__(262), 3000, 1, 100, 1]];
    el.innerHTML = `${__(267)}${rows.map((r, k) => `<tr><td>${r[0]}</td>${[1, 2, 3, 4].map(c => `<td><input type="number" id="rice-${k}-${c}" aria-label="${r[0]} ${['', __(263), __(264), __(265), __(266)][c]}" value="${r[c]}" min="0" step="any"></td>`).join('')}<td class="score"></td></tr>`).join('')}${__(268)}`;
    const cap = el.querySelector('.cap'), cells = [...el.querySelectorAll('.score')];
    function draw() {
      const sc = rows.map((r, k) => { const v = c => +el.querySelector(`#rice-${k}-${c}`).value || 0; return v(4) > 0 ? v(1) * v(2) * v(3) / 100 / v(4) : 0; });
      sc.forEach((s, k) => cells[k].textContent = Math.round(s).toLocaleString('en-US'));
      const order = sc.map((s, k) => [s, rows[k][0]]).sort((a, b) => b[0] - a[0]);
      cap.innerHTML = `${__(270)}${esc(order[0][1])}${__(271)}${order.slice(1).map(o => esc(o[1])).join(__(269))}${__(272)}`;
    }
    el.addEventListener('input', draw); draw();
  };

  D.unitEcon = el => {
    const f = [['price', __(273), 5, 100, 1, 30, '$'], ['ai', __(274), 0, 60, 1, 4, '$'], ['cogs', __(275), 0, 20, 1, 3, '$'], ['churn', __(276), 1, 15, 0.5, 4, '%'], ['cac', __(277), 20, 800, 10, 240, '$']];
    el.innerHTML = `${__(278)}${f.map(x => `<label for="ue-${x[0]}">${x[1]}<output></output><input type="range" id="ue-${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}${__(279)}`;
    const stats = el.querySelector('.stats'), verdict = el.querySelector('.verdict');
    function draw() {
      const v = {}; f.forEach(x => { const i = el.querySelector('#ue-' + x[0]); v[x[0]] = +i.value; i.previousElementSibling.textContent = x[6] === '$' ? '$' + i.value : i.value + '%'; });
      const gp = v.price - v.ai - v.cogs, gm = gp / v.price * 100, ltv = gp / (v.churn / 100), ratio = ltv / v.cac, pay = gp > 0 ? v.cac / gp : Infinity;
      const cls = (ok, mid) => ok ? 'fine' : mid ? '' : 'warn';
      stats.innerHTML = `<div class="${cls(gm >= 70, gm >= 50)}"><b>${gm.toFixed(0)}${__(282)}${Math.round(Math.max(ltv, 0)).toLocaleString('en-US')}${__(283)}${cls(ratio >= 3, ratio >= 1)}"><b>${ratio > 0 ? ratio.toFixed(1) : '0'}${__(284)}${cls(pay <= 12, pay <= 24)}"><b>${isFinite(pay) ? pay.toFixed(0) + __(280) : __(281)}${__(285)}`;
      const bad = gp <= 0 ? __(286) : ratio < 1 ? __(287) : ratio < 3 ? __(288) : '';
      verdict.className = 'verdict' + (bad && ratio < 1 || gp <= 0 ? ' danger' : '');
      verdict.innerHTML = bad || __(289);
    }
    el.addEventListener('input', draw); draw();
  };

  // ---- security -----------------------------------------------------------
  D.sqli = el => {
    el.innerHTML = `${__(290)}`;
    const inp = el.querySelector('input'), bad = el.querySelector('[data-o=bad]'), good = el.querySelector('[data-o=good]'), v = el.querySelector('.verdict');
    function draw() {
      const x = inp.value, inj = /'/.test(x);
      bad.innerHTML = `SELECT * FROM users WHERE email = '<b style="color:${inj ? 'var(--bad)' : 'var(--line)'}">${esc(x)}</b>'`;
      good.innerHTML = `SELECT * FROM users WHERE email = $1\n-- $1 = <b style="color:var(--good)">${esc(JSON.stringify(x))}</b>   sent separately, always treated as a value`;
      v.className = 'verdict' + (inj ? ' danger' : '');
      v.innerHTML = inj ? __(291) : __(292);
    }
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.v !== undefined) { inp.value = e.target.dataset.v; draw(); } });
    draw();
  };

  D.idor = el => {
    let check = false, id = 1042;
    function draw() {
      const mine = id === 1042, leak = !check && !mine;
      el.innerHTML = `${__(296)}${id}" min="1040" max="1045" style="width:110px"></label>
        <label for="idor-ck"><input type="checkbox" id="idor-ck" ${check ? 'checked' : ''}${__(297)}${id}
Cookie: session=ana

HTTP ${mine ? '200 OK' : check ? '404 Not Found' : '200 OK'}
${mine ? '{ "id": 1042, "customer": "Ana",  "total": 180.00 }' : check ? '{ "error": "not found" }' : `{ "id": ${id}, "customer": "${['Li', 'Omar', '', 'Zoe', 'Raj', 'Maya'][id - 1040]}", "total": ${(id * 7 % 900 + 40).toFixed(2)} }`}</pre>
        <div class="verdict${leak ? ' danger' : ''}" aria-live="polite">${leak ? __(293) : mine ? __(294) : __(295)}${__(298)}`;
    }
    el.addEventListener('input', e => { if (e.target.id === 'idor-id') { id = Math.max(1040, Math.min(1045, +e.target.value || 1042)); if (id === 1042 || e.target.value.length >= 4) { draw(); const n = el.querySelector('#idor-id'); n.focus(); } } });
    el.addEventListener('change', e => { if (e.target.id === 'idor-ck') { check = e.target.checked; draw(); } });
    draw();
  };

  D.layers = el => {
    const steps = [__(299), __(300), __(301), __(302), __(303)];
    const ctrls = [['mfa', __(304), 1, __(305)], ['lp', __(306), 2, __(307)], ['enc', __(308), 3, __(309)], ['mon', __(310), 4, __(311)]];
    const on = { mfa: false, lp: false, enc: false, mon: true };
    function draw() {
      const stop = ctrls.filter(c => on[c[0]]).sort((a, b) => a[2] - b[2])[0];
      const reach = stop ? stop[2] : steps.length;
      el.innerHTML = `${__(319)}${ctrls.map(c => `<button class="btn" data-k="${c[0]}" aria-pressed="${on[c[0]]}">${c[1]}</button>`).join('')}</div>
        <div class="scroll"><div class="pipe" style="grid-template-columns:repeat(5,minmax(110px,1fr))">${steps.map((s, k) => `<div class="${k < reach ? 'fail' : k === reach ? 'ok' : ''}" ${k > reach ? 'style="opacity:.4"' : ''}>${k === reach ? __(312) : ''}${s}</div>`).join('')}</div></div>
        <div class="verdict${reach >= 4 ? ' danger' : ''}" aria-live="polite">${!stop ? __(313) : `${__(316)}${steps[reach]}${__(317)}${stop[3]}${__(318)}${reach >= 3 ? __(314) : __(315)}`}${__(320)}`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { on[b.dataset.k] = !on[b.dataset.k]; draw(); } });
    draw();
  };

  D.supplyChain = el => flow(el, {
    w: 760, h: 250, label: __(321),
    nodes: [
      { id: 'm', x: 10, y: 30, w: 130, label: __(322), sub: __(323) }, { id: 'r', x: 200, y: 30, w: 130, label: __(324), sub: __(325) },
      { id: 'ci', x: 400, y: 30, w: 130, label: __(326), sub: __(327) }, { id: 's', x: 600, y: 30, w: 140, label: __(328), sub: __(329) },
      { id: 'p', x: 600, y: 170, w: 140, label: __(330) }, { id: 'o', x: 200, y: 170, w: 130, label: __(331), sub: __(332) }
    ],
    edges: [
      { id: 'm-r', from: 'm', to: 'r', label: __(333) }, { id: 'r-ci', from: 'r', to: 'ci', label: 'npm install' }, { id: 'ci-s', from: 'ci', to: 's', label: __(334) },
      { id: 's-p', from: 's', to: 'p', label: __(335) }, { id: 's-o', from: 's', to: 'o', label: __(336) }
    ],
    steps: [
      { title: __(337), text: __(338), nodes: ['r', 'ci'] },
      { title: __(339), text: __(340), nodes: ['m', 'r'], edges: ['m-r'] },
      { title: __(341), text: __(342), nodes: ['r', 'ci'], edges: ['r-ci'] },
      { title: __(343), text: __(344), nodes: ['ci', 's'], edges: ['ci-s'] },
      { title: __(345), text: __(346), nodes: ['s', 'p', 'o'], edges: ['s-p', 's-o'] },
      { title: __(347), text: __(348), nodes: ['m', 'r', 'ci', 's', 'p', 'o'] }
    ]
  });

  // ---- working with agents ------------------------------------------------
  D.specLoop = el => flow(el, {
    w: 760, h: 230, label: __(349),
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: __(350) }, { x: 8, y: 128, w: 744, h: 92, label: __(351) }],
    nodes: [
      { id: 'spec', x: 20, y: 36, w: 150, label: __(352), sub: __(353) }, { id: 'ok', x: 230, y: 36, w: 120, label: __(354), sub: __(355) },
      { id: 'rev', x: 470, y: 36, w: 120, label: __(356), sub: __(357) }, { id: 'ship', x: 630, y: 36, w: 100, label: __(358), sub: __(359) },
      { id: 'plan', x: 130, y: 156, w: 120, label: __(360), sub: __(361) }, { id: 'test', x: 310, y: 156, w: 120, label: __(362), sub: __(363) },
      { id: 'code', x: 470, y: 156, w: 120, label: __(364), sub: __(365) }
    ],
    edges: [
      { id: 's-p', from: 'spec', to: 'plan' }, { id: 'p-o', from: 'plan', to: 'ok' }, { id: 'o-t', from: 'ok', to: 'test' }, { id: 't-c', from: 'test', to: 'code' },
      { id: 'c-r', from: 'code', to: 'rev' }, { id: 'r-s', from: 'rev', to: 'ship' }
    ],
    steps: [
      { title: __(366), text: __(367), nodes: ['spec'] },
      { title: __(368), text: __(369), nodes: ['plan'], edges: ['s-p'] },
      { title: __(370), text: __(371), nodes: ['ok'], edges: ['p-o'] },
      { title: __(372), text: __(373), nodes: ['test'], edges: ['o-t'] },
      { title: __(374), text: __(375), nodes: ['code'], edges: ['t-c'] },
      { title: __(376), text: __(377), nodes: ['rev'], edges: ['c-r'] },
      { title: __(378), text: __(379), nodes: ['ship'], edges: ['r-s'] }
    ]
  });

  D.parallel = el => flow(el, {
    w: 760, h: 260, label: __(380),
    nodes: [
      { id: 'you', x: 10, y: 105, w: 110, label: __(381), sub: __(382) },
      { id: 'a', x: 190, y: 20, w: 150, label: __(383), sub: __(384) }, { id: 'b', x: 190, y: 105, w: 150, label: __(385), sub: __(386) }, { id: 'c', x: 190, y: 190, w: 150, label: __(387), sub: __(388) },
      { id: 'ci', x: 430, y: 105, w: 120, label: 'CI', sub: __(389) }, { id: 'rev', x: 620, y: 105, w: 120, label: __(390), sub: __(391) }
    ],
    edges: [
      { id: 'y-a', from: 'you', to: 'a' }, { id: 'y-b', from: 'you', to: 'b' }, { id: 'y-c', from: 'you', to: 'c' },
      { id: 'a-ci', from: 'a', to: 'ci' }, { id: 'b-ci', from: 'b', to: 'ci' }, { id: 'c-ci', from: 'c', to: 'ci' }, { id: 'ci-r', from: 'ci', to: 'rev' }
    ],
    steps: [
      { title: __(392), text: __(393), nodes: ['you'] },
      { title: __(394), text: __(395), nodes: ['a', 'b', 'c'], edges: ['y-a', 'y-b', 'y-c'] },
      { title: __(396), text: __(397), nodes: ['ci'], edges: ['a-ci', 'b-ci', 'c-ci'] },
      { title: __(398), text: __(399), nodes: ['rev'], edges: ['ci-r'] },
      { title: __(400), text: __(401), nodes: ['a', 'b', 'c', 'ci'], edges: ['a-ci', 'b-ci', 'c-ci'] }
    ]
  });

  D.riskTier = el => {
    const what = [['copy', __(402), 0], ['logic', __(403), 1], ['data', __(404), 2], ['auth', __(405), 2], ['infra', __(406), 2]];
    const undo = [['easy', __(407), 0], ['hard', __(408), 2]];
    const tiers = [
      [__(409), __(410), 'fine'],
      [__(411), __(412), ''],
      [__(413), __(414), ''],
      [__(415), __(416), 'warn']
    ];
    el.innerHTML = `${__(417)}${what.map(w => `<option value="${w[2]}">${w[1]}</option>`).join('')}${__(418)}${undo.map(w => `<option value="${w[2]}">${w[1]}</option>`).join('')}${__(419)}`;
    const v = el.querySelector('.verdict');
    function draw() {
      const g = id => +el.querySelector('#' + id).value, w = g('rt-what'), u = g('rt-undo'), t = u === 2 ? 3 : w === 0 ? 0 : Math.min(3, w + g('rt-by'));
      v.className = 'verdict' + (t === 3 ? ' danger' : '');
      v.innerHTML = `${__(420)}${t}${__(421)}${tiers[t][0]}${__(422)}${tiers[t][1]}`;
    }
    el.addEventListener('change', draw); draw();
  };

  D.contextBudget = el => {
    const parts = [['sys', __(423), 0, 60, 6, 'var(--l-core)'], ['tools', __(424), 0, 80, 12, 'var(--l-product)'], ['docs', __(425), 0, 400, 90, 'var(--l-build)'], ['hist', __(426), 0, 900, 150, 'var(--l-ai)']];
    const WIN = 1000;
    el.innerHTML = `${__(427)}${parts.map(p => `<label for="cb-${p[0]}">${p[1]}<output></output><input type="range" id="cb-${p[0]}" min="${p[2]}" max="${p[3]}" value="${p[4]}"></label>`).join('')}${__(428)}`;
    const bar = el.querySelector('.ctxbar'), v = el.querySelector('.verdict');
    function draw() {
      const val = {}; let total = 0;
      parts.forEach(p => { const i = el.querySelector('#cb-' + p[0]); val[p[0]] = +i.value; total += +i.value; i.previousElementSibling.textContent = i.value + 'k'; });
      const scale = Math.max(WIN, total);
      bar.innerHTML = parts.map(p => `<i style="width:${val[p[0]] / scale * 100}%;background:${p[5]}" title="${p[1]}"></i>`).join('') + (total < WIN ? `<i class="free" style="width:${(WIN - total) / scale * 100}%"></i>` : '');
      const pct = Math.round(total / WIN * 100);
      const msgs = [];
      if (total > WIN) msgs.push(__(429));
      else if (pct > 70) msgs.push(`${__(430)}${pct}${__(431)}`);
      else msgs.push(`${__(432)}${pct}${__(433)}`);
      if (val.sys > 25) msgs.push(__(434));
      if (val.tools > 40) msgs.push(__(435));
      if (val.hist > 500) msgs.push(__(436));
      v.className = 'verdict' + (pct > 70 ? ' danger' : ''); v.innerHTML = msgs.join(__(437));
    }
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      const set = (k, x) => { el.querySelector('#cb-' + k).value = x; };
      if (a === 'long') { set('hist', 820); set('docs', 260); } else { set('hist', 20); set('docs', 60); }
      draw();
    });
    draw();
  };

  D.routing = el => {
    const f = [['req', __(438), 1000, 200000, 1000, 20000, ''], ['small', __(439), 0, 100, 5, 0, '%'], ['cache', __(440), 0, 95, 5, 0, '%'], ['pin', __(441), 1, 20, 1, 5, '$'], ['ratio', __(442), 2, 50, 1, 10, '%']];
    el.innerHTML = `${__(443)}${f.map(x => `<label for="rt2-${x[0]}">${x[1]}<output></output><input type="range" id="rt2-${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}${__(444)}`;
    const stats = el.querySelector('.stats'), verdict = el.querySelector('.verdict');
    function draw() {
      const v = {}; f.forEach(x => { const i = el.querySelector('#rt2-' + x[0]); v[x[0]] = +i.value; i.previousElementSibling.textContent = x[6] === '$' ? '$' + i.value : (+i.value).toLocaleString('en-US') + x[6]; });
      const per = price => (6000 * ((1 - v.cache / 100) + v.cache / 100 * 0.1) * price + 600 * price * 5) / 1e6;
      const big = per(v.pin), sm = per(v.pin * v.ratio / 100), mix = big * (1 - v.small / 100) + sm * v.small / 100;
      const base = (6000 * v.pin + 600 * v.pin * 5) / 1e6, month = mix * v.req * 30, baseMonth = base * v.req * 30;
      const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
      stats.innerHTML = `<div><b>${fmt(baseMonth)}${__(445)}${month < baseMonth * 0.6 ? 'fine' : ''}"><b>${fmt(month)}${__(446)}${Math.round((1 - month / baseMonth) * 100)}${__(447)}${(mix * 1000).toFixed(2)}${__(448)}`;
      verdict.innerHTML = v.small === 0 && v.cache === 0 ? __(449) : v.small > 80 ? __(450) : __(451);
    }
    el.addEventListener('input', draw); draw();
  };

  // ---- more hands-on ------------------------------------------------------
  D.modePicker = el => {
    const M = { coach: __(452), spar: __(453), build: __(454), adversary: __(455) };
    const Q = [
      [__(456), 'coach', __(457)],
      [__(458), 'spar', __(459)],
      [__(460), 'build', __(461)],
      [__(462), 'adversary', __(463)],
      [__(464), 'coach', __(465)],
      [__(466), 'build', __(467)],
      [__(468), 'adversary', __(469)],
      [__(470), 'spar', __(471)]
    ];
    let i = 0, right = 0, picked = null;
    function draw() {
      const q = Q[i], done = i >= Q.length;
      el.innerHTML = done ? `${__(472)}${right}${__(473)}${Q.length}${__(474)}`
        : `${__(481)}${i + 1}${__(482)}${Q.length}${__(483)}${esc(q[0])}</p>
        <div class="ctl">${Object.keys(M).map(k => `<button class="btn" data-m="${k}" ${picked ? 'disabled' : ''} aria-pressed="${picked && k === q[1]}">${M[k]}</button>`).join('')}</div>
        <div class="verdict${picked && picked !== q[1] ? ' danger' : ''}" aria-live="polite">${picked ? `<b>${picked === q[1] ? __(475) : __(476) + M[q[1]] + __(477)}${__(478)}${esc(q[2])}` : __(479)}</div>
        <div class="ctl">${picked ? __(480) : ''}</div>`;
    }
    el.addEventListener('click', e => {
      const d = e.target.dataset || {};
      if (d.m && !picked) { picked = d.m; if (picked === Q[i][1]) right++; draw(); }
      if (d.a === 'next') { i++; picked = null; draw(); }
      if (d.a === 'again') { i = 0; right = 0; picked = null; draw(); }
    });
    draw();
  };

  D.bisect = el => {
    const N = 32; let bad, lo, hi, tested, tests, over;
    function reset() { bad = 3 + Math.floor(Math.random() * (N - 4)); lo = 0; hi = N - 1; tested = {}; tests = 0; over = false; tested[0] = 'ok'; tested[N - 1] = 'bad'; draw(); }
    function draw() {
      el.innerHTML = `${__(493)}${Array.from({ length: N }, (_, k) => `<b data-k="${k}" class="${over && k === bad ? 'tgt hit' : tested[k] === 'ok' ? 'seen' : tested[k] === 'bad' ? 'cur' : ''}" title="commit ${k + 1}">${tested[k] === 'ok' ? '✓' : tested[k] === 'bad' ? '✕' : k + 1}</b>`).join('')}</div>
        <div class="verdict${over && tests > 5 ? ' danger' : ''}" aria-live="polite">${over ? `${__(487)}${bad + 1}${__(488)}${tests}${__(489)}${tests === 1 ? '' : __(484)}${__(490)}${tests <= 5 ? __(485) : __(486)}` : `${__(491)}${tests}${__(492)}`}${__(494)}`;
    }
    el.addEventListener('click', e => {
      if (e.target.dataset.a === 'reset') { reset(); return; }
      const k = e.target.dataset.k; if (k === undefined || over || tested[k]) return;
      tests++; tested[k] = +k >= bad ? 'bad' : 'ok';
      for (let j = 0; j < N; j++) { if (tested[j] === 'ok') lo = Math.max(lo, j); }
      hi = Math.min(...Object.keys(tested).filter(j => tested[j] === 'bad').map(Number));
      if (hi - lo === 1) over = true;
      draw();
    });
    reset();
  };

  D.gitGraph = el => {
    // commits: [lane (0 main, 1 feature), column, hash, message, parents]
    const C = [[0, 0, 'a1f3', 'Create ledger', []], [0, 1, '7bd2', 'Show balance', [0]], [0, 2, 'e40c', 'Cash-out API', [1]], [0, 3, '19ae', 'Fix fee rounding', [2]],
      [1, 4, '5c7d', 'Add link model', [3]], [1, 5, 'b82f', 'Create link API', [4]], [0, 5, 'd3a9', 'Raise daily limit', [3]], [0, 6, 'f6e1', 'Merge links', [6, 5]], [0, 7, '0a4b', 'Revert link API', [7]]];
    const F = 'feat/payment-links';
    // steps: title, text, commits shown, labels {branch: commit}, HEAD branch, newest commit to highlight, where the change is (0 working folder, 1 staged, 2 history), command lines, diff title, diff lines
    const S = [
      { t: __(495), x: __(496),
        n: 3, l: { main: 2 }, h: 'main', on: 2, a: 2, cmd: ['$ git log --oneline', 'e40c Cash-out API', '7bd2 Show balance', 'a1f3 Create ledger'], dt: __(497), d: ['@ api/cashout.js', '+export function cashOut(user, amount) {', '+  checkDailyLimit(user, amount);', '+  return ledger.debit(user, amount);', '+}'] },
      { t: __(498), x: __(499),
        n: 3, l: { main: 2 }, h: 'main', ghost: 3, a: 0, cmd: ['$ git status', 'modified:   ledger/fees.js', '$ git diff'], dt: __(500), d: ['@ ledger/fees.js', ' export function fee(amount) {', '-  return Math.round(amount * 0.015);', '+  return Math.ceil(amount * 1.5) / 100;', ' }'] },
      { t: __(501), x: __(502),
        n: 4, l: { main: 3 }, h: 'main', on: 3, a: 2, cmd: ['$ git add ledger/fees.js', '$ git commit -m "Fix fee rounding: charge whole cents"', '[main 19ae] Fix fee rounding: charge whole cents', ' 1 file changed, 1 insertion(+), 1 deletion(-)'], dt: __(503), d: ['@ ledger/fees.js', '-  return Math.round(amount * 0.015);', '+  return Math.ceil(amount * 1.5) / 100;'] },
      { t: __(504), x: __(505),
        n: 4, l: { main: 3, [F]: 3 }, h: F, a: 2, cmd: ['$ git switch -c ' + F, "Switched to a new branch '" + F + "'"], dt: __(506), d: [' (no diff: a branch is a label, not a copy)'] },
      { t: __(507), x: __(508),
        n: 6, l: { main: 3, [F]: 5 }, h: F, on: 5, a: 2, cmd: ['$ git log --oneline main..' + F, 'b82f Create link API', '5c7d Add link model'], dt: __(509), d: ['@ api/links.js', '+export function createLink(user, amount) {', '+  const link = links.insert({ user, amount });', '+  return { url: "/pay/" + link.id };', '+}'] },
      { t: __(510), x: __(511),
        n: 7, l: { main: 6, [F]: 5 }, h: F, on: 6, a: 2, cmd: ['$ git fetch', '$ git log --oneline ' + F + '..origin/main', 'd3a9 Raise daily limit'], dt: __(512), d: ['@ api/cashout.js', '-const DAILY_LIMIT = 5000;', '+const DAILY_LIMIT = 20000;'] },
      { t: __(513), x: __(514),
        n: 8, l: { main: 7, [F]: 5 }, h: 'main', on: 7, a: 2, cmd: ['$ git switch main', '$ git merge ' + F, 'CONFLICT (content): api/routes.js', '$ git add api/routes.js && git commit'], dt: __(515), d: ['@ api/routes.js', '<<<<<<< main', '+post("/cashout", limit, cashOut);', '=======', '+post("/links", createLink);', '>>>>>>> ' + F, ' (keep both lines, delete the markers)'] },
      { t: __(516), x: __(517),
        n: 9, l: { main: 8, [F]: 5 }, h: 'main', on: 8, rv: 8, a: 2, cmd: ['$ git revert b82f', '[main 0a4b] Revert "Create link API"'], dt: __(518), d: ['@ api/links.js', '-export function createLink(user, amount) {', '-  const link = links.insert({ user, amount });', '-  return { url: "/pay/" + link.id };', '-}'] },
      { t: __(519), x: __(520),
        n: 9, l: { main: 8, [F]: 5 }, h: 'main', a: 2, cmd: ['$ git log --oneline --graph --all', '* 0a4b (HEAD -> main) Revert link API', '*   f6e1 Merge links', '|\\', '| * b82f (' + F + ') Create link API', '| * 5c7d Add link model', '* | d3a9 Raise daily limit', '|/', '* 19ae Fix fee rounding', '* e40c Cash-out API'], dt: __(521), d: ['$ git show 5c7d', '$ git show b82f', '$ git diff main...' + F, ' (three dots: only what the branch added)'] }
    ];
    const AREAS = [[__(522), __(523)], [__(524), __(525)], [__(526), __(527)]];
    let i = 0; const X = c => 150 + c * 84, Y = l => 76 + l * 104, R = 12;
    function draw() {
      const s = S[i]; let h = `<defs><marker id="gta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      const shown = C.slice(0, s.n), feat = shown.some(c => c[0] === 1) || s.l[F] != null, lastMain = Math.max(...shown.filter(c => c[0] === 0).map(c => c[1]), s.ghost || 0);
      h += `<line class="frame" x1="${X(0) - 34}" y1="${Y(0)}" x2="${X(lastMain) + 34}" y2="${Y(0)}"/><text class="sub" x="14" y="${Y(0) + 4}" style="font-weight:600">main</text>`;
      if (feat) h += `<text class="sub" x="14" y="${Y(1) + 4}${__(528)}`;
      shown.forEach(c => c[4].forEach(p => { const P = C[p], x1 = X(c[1]), y1 = Y(c[0]), x2 = X(P[1]), y2 = Y(P[0]), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        h += `<line class="edge" style="opacity:1" x1="${(x1 + ux * R).toFixed(1)}" y1="${(y1 + uy * R).toFixed(1)}" x2="${(x2 - ux * (R + 4)).toFixed(1)}" y2="${(y2 - uy * (R + 4)).toFixed(1)}" marker-end="url(#gta)"/>`; }));
      if (s.ghost != null) { const x = X(s.ghost), y = Y(0); h += `<line class="edge" x1="${x - R}" y1="${y}" x2="${X(s.ghost - 1) + R + 4}" y2="${y}" stroke-dasharray="4 4"/><circle class="box auto" cx="${x}" cy="${y}" r="${R}"/><text class="sub" text-anchor="middle" x="${x}" y="${y - 22}${__(529)}${x}" y="${y + 28}${__(530)}`; }
      shown.forEach((c, k) => { const x = X(c[1]), y = Y(c[0]);
        h += `<circle class="box${k === s.on ? ' on' : ''}" cx="${x}" cy="${y}" r="${R}"/>${k === s.rv ? `<text text-anchor="middle" x="${x}" y="${y + 4}">↺</text>` : c[4].length > 1 ? `<circle cx="${x}" cy="${y}" r="4" style="fill:currentColor"/>` : ''}
          <text text-anchor="middle" x="${x}" y="${c[0] ? y + 29 : y - 22}" style="font-size:11px${k === s.on ? ';font-weight:700' : ''}">${esc(c[3])}</text><text class="sub" text-anchor="middle" x="${x}" y="${c[0] ? y + 43 : y + 28}" style="font-family:var(--code)">${c[2]}</text>`; });
      const at = {}; Object.entries(s.l).forEach(([name, k]) => { (at[k] = at[k] || []).push(name); });
      Object.entries(at).forEach(([k, names]) => names.forEach((name, j) => { const c = C[k], head = name === s.h, txt = (head ? 'HEAD → ' : '') + name, w = txt.length * 6.3 + 16, x = Math.min(Math.max(X(c[1]), w / 2 + 4), 800 - w / 2 - 4), y = Y(c[0]) + (c[0] ? 52 : 40) + j * 24;
        h += `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="19" rx="9.5" style="fill:${name === 'main' ? 'var(--line)' : 'var(--signal)'};stroke:none"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${y + 13.5}" style="fill:#fff;font-size:11px;font-weight:600">${esc(txt)}</text>`; }));
      const cls = t => t[0] === '+' ? 'a' : t[0] === '-' ? 'd' : t[0] === '@' ? 'h' : /^[<=>]{7}/.test(t) ? 'm' : '';
      el.innerHTML = `${__(533)}${S.map((x, k) => `<li class="${k === i ? 'on' : k < i ? 'done' : ''}"><button data-k="${k}${__(531)}${k + 1}${__(532)}${esc(x.t)}"${k === i ? ' aria-current="step"' : ''}><i>${k + 1}</i></button></li>`).join('')}</ol>
        <div class="scroll"><svg class="dg" viewBox="0 0 800 ${feat ? 262 : 176}${__(534)}${esc(s.t)}">${h}${__(535)}${AREAS.map((a, k) => `<li class="${k === s.a ? 'on' : ''}"><b>${a[0]}</b><span>${a[1]}</span></li>`).join('')}</ol>
        <div class="cap" aria-live="polite"><b>${i + 1}. ${s.t}</b>${s.x}${__(536)}${s.cmd.map(t => t[0] === '$' ? `<b>${esc(t)}</b>` : esc(t)).join('\n')}</pre></div>
          <div><h5>${esc(s.dt)}</h5><pre class="gdiff">${s.d.map(t => `<span class="${cls(t)}">${esc(t[0] === '@' ? t.slice(2) : t)}</span>`).join('')}</pre></div></div>
        <div class="ctl"><button class="btn" data-a="p" ${i === 0 ? 'disabled' : ''}${__(537)}${i === S.length - 1 ? 'disabled' : ''}${__(538)}${i + 1} / ${S.length}</output></div>`;
      const sc = el.querySelector('.scroll'), fc = C[s.on != null ? s.on : s.l[s.h]]; if (sc && sc.scrollWidth > sc.clientWidth + 4) sc.scrollLeft = X(fc[1]) / 800 * sc.scrollWidth - sc.clientWidth / 2;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { i = +b.dataset.k; draw(); return; } const a = e.target.dataset.a; if (a === 'p') i--; if (a === 'n') i++; if (a) draw(); });
    draw();
  };

  D.retention = el => {
    let mode = 'leaky';
    const W = 640, H = 240, L = 44, B = 200, T = 18, R = 620;
    const x = w => L + (R - L) * w / 12, y = r => B - (B - T) * r;
    const curve = (floor, k) => Array.from({ length: 13 }, (_, w) => floor + (1 - floor) * Math.exp(-w * k));
    function draw() {
      const cohorts = mode === 'leaky' ? [curve(0, 0.42), curve(0, 0.38), curve(0.01, 0.4)] : [curve(0.22, 0.6), curve(0.28, 0.6), curve(0.34, 0.62)];
      const last = cohorts[2][12];
      el.innerHTML = `${__(543)}${mode === 'leaky'}${__(544)}${mode === 'sticky'}${__(545)}${W} ${H}${__(546)}${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="edge" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>
        <text class="sub" x="${L - 6}" y="${T + 4}" text-anchor="end">100%</text><text class="sub" x="${L - 6}" y="${B + 4}" text-anchor="end">0</text>
        ${[0, 4, 8, 12].map(w => `<text class="sub" x="${x(w)}" y="${B + 18}${__(539)}${w}${__(540)}`).join('')}
        ${cohorts.map((c, k) => `<polyline points="${c.map((r, w) => x(w).toFixed(1) + ',' + y(r).toFixed(1)).join(' ')}" fill="none" stroke="var(--line)" stroke-width="${k === 2 ? 3 : 1.6}" opacity="${k === 2 ? 1 : 0.45}"/>`).join('')}
        <circle cx="${x(12)}" cy="${y(last)}" r="5" fill="var(--line)"/><text x="${x(12) - 10}" y="${y(last) - 10}${__(547)}${Math.round(last * 100)}${__(548)}${mode === 'leaky' ? ' danger' : ''}" aria-live="polite">${mode === 'leaky' ? __(541) : __(542)}${__(549)}`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; draw(); } });
    draw();
  };

  D.evalLab = el => {
    const items = [
      [__(550), __(551), __(552), true, true],
      [__(553), __(554), __(555), false, true],
      [__(556), __(557), __(558), true, false],
      [__(559), __(560), __(561), false, true],
      [__(562), __(563), __(564), true, true],
      [__(565), __(566), __(567), false, false]
    ];
    const mine = {};
    function draw() {
      const n = Object.keys(mine).length, all = n === items.length;
      const agree = items.filter((it, k) => mine[k] === it[4]).length, correct = items.filter((it, k) => mine[k] === it[3]).length;
      el.innerHTML = `${__(591)}${items.map((it, k) => `${__(576)}${esc(it[0])}${__(577)}${esc(it[1])}${__(578)}${esc(it[2])}</span></p>
          <div class="ctl"><button class="btn" data-k="${k}" data-v="1" aria-pressed="${mine[k] === true}${__(579)}${k}" data-v="0" aria-pressed="${mine[k] === false}${__(580)}${all ? `${__(574)}${it[3] ? __(568) : __(569)}${mine[k] === it[3] ? '' : __(570)}${__(575)}${it[4] ? __(571) : __(572)}${it[4] === it[3] ? '' : __(573)}</span>` : ''}</div></div>`).join('')}</div>
        <div class="verdict${all && agree < items.length ? ' danger' : ''}" aria-live="polite">${all ? `${__(585)}${agree}${__(586)}${items.length}${__(587)}${correct === items.length ? __(581) : __(582) + correct + __(583) + items.length + __(584)}${__(588)}` : `${__(589)}${n}${__(590)}`}${__(592)}`;
    }
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.k !== undefined) { mine[d.k] = d.v === '1'; draw(); } });
    draw();
  };

  D.planner = (el, ctx) => {
    const h0 = ctx.state.skill._hours || 8; let scope = 'core';
    el.innerHTML = `${__(593)}${h0}${__(594)}`;
    const stats = el.querySelector('.stats'), rows = el.querySelector('.planrows');
    function draw() {
      const h = +el.querySelector('#pl-h').value; el.querySelector('output').textContent = h + __(595);
      let total = 0; const out = [];
      let hours = 0; ctx.stages.forEach((st, i) => { const [d, t] = ctx.progress(st), hh = ((st.hours || {})[scope] || 0) * (1 - d / t); hours += hh; out.push([i, st, hh, d === t]); }); total = hours / h;
      const end = new Date(Date.now() + total * 7 * 864e5);
      stats.innerHTML = `<div><b>${Math.round(hours)}${__(599)}${total < 1.5 ? __(596) : Math.round(total) + __(597)}${__(600)}${h}${__(601)}${end.toLocaleDateString(__(598), { month: 'long', year: 'numeric' })}${__(602)}`;
      const max = Math.max(...out.map(o => o[2]), 1);
      rows.innerHTML = out.map(o => `<a class="r" href="#${o[1].id}" style="--line:var(--l-${o[1].line})"><b>${o[0]} · ${esc(o[1].short)}</b><span class="tr"><i style="width:${o[3] || !o[2] ? 0 : Math.max(2, o[2] / max * 100)}%"></i></span><span>${o[3] ? __(603) : !o[2] ? __(604) : Math.round(o[2]) + __(605)}</span></a>`).join('');
      el.querySelectorAll('[data-sc]').forEach(b => { const on = b.dataset.sc === scope; b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); });
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) { scope = b.dataset.sc; draw(); } });
    el.addEventListener('input', () => { ctx.state.skill._hours = +el.querySelector('#pl-h').value; ctx.save(); draw(); });
    draw();
  };

  D.tshape = (el, ctx) => {
    const rows = ctx.stages.slice(1, -1).map(st => { const [d, t] = ctx.progress(st); return { st, p: d / t }; });
    const top = Math.max(...rows.map(r => r.p)), leaders = rows.filter(r => r.p === top), any = top > 0;
    const W = 720, colW = W / rows.length, H = 250;
    el.innerHTML = `${__(612)}${W} ${H}${__(613)}${W}" y2="40"/>
      ${rows.map((r, k) => `<a href="#${r.st.id}"><rect x="${k * colW + 12}" y="40" width="${colW - 24}" height="${Math.max(4, r.p * 170)}" rx="4" fill="var(--l-${r.st.line})" opacity="${r.p ? 1 : 0.25}"/>
        <text x="${k * colW + colW / 2}" y="30" text-anchor="middle" style="font-weight:600">${esc(r.st.short)}</text>
        <text class="sub" x="${k * colW + colW / 2}" y="${58 + Math.max(4, r.p * 170)}" text-anchor="middle">${Math.round(r.p * 100)}%</text></a>`).join('')}</svg></div>
      <div class="verdict" aria-live="polite">${!any ? __(606) : leaders.length === 1 ? `${__(607)}${leaders[0].st.id}"><b>${esc(leaders[0].st.title)}${__(608)}` : `${__(609)}${leaders.length}${__(610)}${Math.round(top * 100)}${__(611)}`}${__(614)}`;
  };

  // ---- review the agent's work ----------------------------------------------
  D.flaw = el => {
    const f = (window.PATH_FLAWS || {})[el.dataset.key]; if (!f) { el.remove(); return; }
    const bad = Object.keys(f.bad).map(Number), also = f.also || {}, found = new Set(), missed = new Set(), via = {}; let shown = false;
    function draw() {
      const all = found.size === bad.length;
      el.innerHTML = `${__(632)}${bad.length === 1 ? __(615) : __(616) + bad.length + __(617)}</div>
        <p>${esc(f.ask)}${__(633)}${f.code.map((c, k) => {
          const n = k + 1, hit = found.has(n) || (shown && bad.includes(n)) || (also[n] && via[also[n]] === n);
          return c.trim() === '' ? '<span class="gap"></span>' : `<button data-n="${n}" class="${hit ? 'hit' : missed.has(n) ? 'miss' : ''}" ${hit ? 'aria-pressed="true"' : ''}><i>${n}</i><code>${esc(c)}</code></button>`;
        }).join('')}</div></div>
        <div class="finds" aria-live="polite">${bad.filter(n => found.has(n) || shown).map(n => `${__(620)}${n}${__(621)}${via[n] ? __(618) + via[n] + __(619) : ''}${__(622)}${esc(f.bad[n])}</div>`).join('')}
          ${!all && !shown && missed.size ? `${__(623)}${[...missed].pop()}${__(624)}` : ''}
          ${all || shown ? `<div class="cap"><b>${all ? __(625) : __(626)}</b>${esc(f.takeaway)}</div>` : ''}${__(634)}${found.size}${__(635)}${bad.length}${__(636)}${missed.size ? __(627) + missed.size + __(628) + (missed.size > 1 ? __(629) : '') : ''}</output>${all || shown ? __(630) : __(631)}</div>`;
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-n]'), a = e.target.dataset && e.target.dataset.a;
      if (a === 'show') { shown = true; draw(); return; }
      if (a === 'reset') { found.clear(); missed.clear(); Object.keys(via).forEach(k => delete via[k]); shown = false; draw(); return; }
      if (!b || shown) return;
      const raw = +b.dataset.n, n = bad.includes(raw) ? raw : also[raw]; if (n) { found.add(n); if (n !== raw) via[n] = raw; missed.clear(); } else missed.add(raw);
      draw();
    });
    draw();
  };

  window.PATH_DEMOS = D;
  window.PATH_FLOW = flow;
})();

}
