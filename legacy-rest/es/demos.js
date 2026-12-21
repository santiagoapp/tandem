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
      ${cfg.steps.some(s => s.log) ? '<div class="tracelog"></div>' : ''}
      <div class="ctl"><button class="btn" data-a="prev">Atrás</button><button class="btn primary" data-a="next">Siguiente paso</button>
      <button class="btn" data-a="play">Reproducir</button><output></output></div>`;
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
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = 'Reproducir'; }
    el.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(cfg.steps.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === cfg.steps.length - 1) i = 0;
        e.target.textContent = 'Pausa';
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
      el.innerHTML = `<div class="hd">Pruébalo: una sesión larga o cuatro repasos cortos de memoria</div>
        <div class="ctl"><button class="btn" data-m="cram" aria-pressed="${mode === 'cram'}">Estudiar una vez, intenso</button>
        <button class="btn" data-m="spaced" aria-pressed="${mode === 'spaced'}">Recordar los días 1, 4, 10 y 21</button></div>
        <div class="scroll"><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Recuerdo a lo largo de 30 días con una sola sesión de estudio frente a cuatro repasos espaciados">
        <line class="edge" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="edge" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>
        <text class="sub" x="${L - 6}" y="${T + 4}" text-anchor="end">100%</text><text class="sub" x="${L - 6}" y="${B + 4}" text-anchor="end">0</text>
        ${[0, 10, 20, 30].map(d => `<text class="sub" x="${x(d)}" y="${B + 18}" text-anchor="middle">día ${d}</text>`).join('')}
        <polyline points="${(mode === 'spaced' ? cram : sp).pts}" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>
        <polyline points="${a.pts}" fill="none" stroke="var(--line)" stroke-width="3"/>
        <circle cx="${x(days)}" cy="${y(a.end)}" r="5" fill="var(--line)"/>
        <text x="${x(days) - 10}" y="${y(a.end) - 10}" text-anchor="end">queda ${Math.round(a.end * 100)}% el día 30</text>
        </svg></div>
        <figcaption>Un modelo ilustrativo del efecto de espaciado, trazado a partir de una curva de olvido exponencial en la que cada recuerdo exitoso frena el olvido posterior. La forma es lo que respalda la investigación; los porcentajes exactos no son mediciones.</figcaption>`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; draw(); } });
    draw();
  };

  D.radar = (el, ctx) => {
    const axes = ctx.axes;
    const lv = ['Nunca lo toqué', 'Conozco los términos', 'Lo hice con ayuda', 'Lo hago sin ayuda', 'Podría enseñarlo'];
    const sk = ctx.state.skill;
    el.innerHTML = `<div class="hd">¿Dónde estás hoy?</div><div class="two"><div class="sliders">${axes.map(a =>
      `<label for="sk-${a.id}">${esc(a.label)}<output id="sko-${a.id}"></output><input type="range" id="sk-${a.id}" min="0" max="4" step="1" value="${sk[a.id] ?? 1}"></label>`).join('')}</div>
      <svg class="dg" style="min-width:0" viewBox="0 0 320 300" role="img" aria-label="Gráfico de radar con el nivel que te asignas en cada área"></svg></div>
      <div class="verdict" aria-live="polite"></div>
      <figcaption>Tus valoraciones se guardan junto con tu progreso. Valora lo que puedes hacer sin un asistente de IA abierto.</figcaption>`;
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
        ? 'Te valoras como autónomo en todas las áreas. Ve directo al <a href="#capstone">proyecto final</a> y demuéstralo con un producto lanzado.'
        : `Capítulo sugerido para empezar: <a href="#${axes[first].id}"><b>${esc(axes[first].label)}</b></a>, la primera área que todavía no dominas sin ayuda. Hojea los capítulos anteriores y haz sus autoevaluaciones para confirmarlo.`;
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
      { st: ['fact(4)'], ln: 1, t: 'main llama a fact(4). Se apila un frame: guarda n = 4 y adónde hay que volver.' },
      { st: ['fact(4)', 'fact(3)'], ln: 3, t: 'fact(4) no puede terminar hasta conocer fact(3). Se pausa en la línea 3 y se apila un frame nuevo.' },
      { st: ['fact(4)', 'fact(3)', 'fact(2)'], ln: 3, t: 'Otra vez lo mismo. Cada frame tiene su propio n. Todavía no se multiplicó nada.' },
      { st: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'], ln: 2, t: 'Caso base: n es 1, así que esta llamada devuelve 1 sin recursión. Sin esta línea la pila crece hasta desbordarse.' },
      { st: ['fact(4)', 'fact(3)', 'fact(2) → 2 × 1 = 2'], ln: 3, t: 'fact(1) se desapila. fact(2) continúa donde se había pausado y devuelve 2.' },
      { st: ['fact(4)', 'fact(3) → 3 × 2 = 6'], ln: 3, t: 'fact(2) se desapila. fact(3) devuelve 6.' },
      { st: ['fact(4) → 4 × 6 = 24'], ln: 3, t: 'fact(3) se desapila. fact(4) le devuelve 24 a main y la pila queda vacía otra vez.' }
    ];
    const code = ['function fact(n) {', '  if (n <= 1) return 1;', '  return n * fact(n - 1);', '}'];
    let i = 0;
    function draw() {
      const s = steps[i];
      el.innerHTML = `<div class="hd">Recorre una llamada recursiva paso a paso</div><div class="stackwrap">
        <pre>${code.map((c, k) => k === s.ln - 1 ? `<b style="color:var(--line)">${esc(c)}   ◀</b>` : esc(c)).join('\n')}</pre>
        <div><div class="sub mono" style="margin-bottom:6px">pila de llamadas (arriba, la que se ejecuta)</div><div class="stack">${s.st.map(f => `<div>${esc(f)}</div>`).join('')}</div></div></div>
        <div class="cap" aria-live="polite">${esc(s.t)}</div>
        <div class="ctl"><button class="btn" data-a="p" ${i === 0 ? 'disabled' : ''}>Atrás</button><button class="btn primary" data-a="n" ${i === steps.length - 1 ? 'disabled' : ''}>Siguiente paso</button><output>${i + 1} / ${steps.length}</output></div>
        <figcaption>Un stack trace es esta imagen impresa: el frame que falló, quien lo llamó y quien llamó a ese. Algunos lenguajes imprimen primero el frame más reciente; Python lo imprime al final.</figcaption>`;
    }
    el.addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'p') i--; if (a === 'n') i++; if (a) draw(); });
    draw();
  };

  // ---- stage 2 ------------------------------------------------------------
  D.bigO = el => {
    const rows = [
      ['O(1)', 'búsqueda por hash', n => 0],
      ['O(log n)', 'búsqueda binaria', n => Math.log10(Math.max(1, Math.log2(n)))],
      ['O(n)', 'una pasada', n => Math.log10(n)],
      ['O(n log n)', 'buen ordenamiento', n => Math.log10(n * Math.max(1, Math.log2(n)))],
      ['O(n²)', 'bucles anidados', n => 2 * Math.log10(n)],
      ['O(2ⁿ)', 'todos los subconjuntos', n => n * 0.30103]
    ];
    const fmtT = l => { // l = log10(seconds)
      if (l > 17.6) return 'más de lo que ha existido el universo';
      const s = Math.pow(10, l);
      if (s < 1e-6) return 'menos de un microsegundo';
      if (s < 1e-3) return (s * 1e6).toFixed(0) + ' µs';
      if (s < 1) return (s * 1e3).toFixed(0) + ' ms';
      if (s < 120) return s.toFixed(1) + ' s';
      if (s < 7200) return (s / 60).toFixed(0) + ' min';
      if (s < 172800) return (s / 3600).toFixed(0) + ' horas';
      if (s < 3.15e7 * 2) return (s / 86400).toFixed(0) + ' días';
      return Number((s / 3.15e7).toPrecision(2)).toLocaleString('en-US') + ' años';
    };
    el.innerHTML = `<div class="hd">Arrastra n y mira cómo se separan las curvas</div>
      <div class="ctl"><label for="bigo-n">Tamaño de la entrada n <input type="range" id="bigo-n" min="0" max="60" value="30"></label><output></output></div>
      <div class="bigo">${rows.map(r => `<div class="r"><b>${r[0]}</b><div class="tr"><i></i></div><span></span></div>`).join('')}</div>
      <figcaption>Las barras usan una escala logarítmica: cada paso igual hacia la derecha es 10× más trabajo. Los tiempos suponen 100 millones de operaciones simples por segundo. Con n = 1,000,000, la diferencia entre n log n y n² es la diferencia entre un parpadeo y unas cuantas horas.</figcaption>`;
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
    el.innerHTML = `<div class="hd">Haz clic en un número para elegirlo como objetivo y lanza la carrera</div>
      <div><div class="mono" style="margin-bottom:4px">Búsqueda lineal: revisa cada celda desde la izquierda <output id="sr-lo"></output></div><div class="cells" data-r="lin"></div></div>
      <div><div class="mono" style="margin-bottom:4px">Búsqueda binaria: parte a la mitad el rango ordenado cada vez <output id="sr-bo"></output></div><div class="cells" data-r="bin"></div></div>
      <div class="ctl"><button class="btn primary">Carrera</button></div>
      <figcaption>La búsqueda binaria necesita como máximo 5 o 6 revisiones para 32 elementos ordenados y unas 20 para un millón. Solo funciona porque los datos están ordenados, y por esa misma razón el índice de una base de datos se mantiene en orden.</figcaption>`;
    const lin = el.querySelector('[data-r=lin]'), bin = el.querySelector('[data-r=bin]');
    function paint(row, seen, cur, hit) {
      row.innerHTML = arr.map((v, k) => `<b data-k="${k}" class="${k === tgt ? 'tgt ' : ''}${hit === k ? 'hit' : cur === k ? 'cur' : seen.has(k) ? 'seen' : ''}">${v}</b>`).join('');
    }
    function reset() { clearInterval(timer); paint(lin, new Set(), -1, -1); paint(bin, new Set(), -1, -1); el.querySelector('#sr-lo').textContent = ''; el.querySelector('#sr-bo').textContent = ''; }
    function run() {
      reset();
      let li = 0, lo = 0, hi = arr.length - 1, ls = new Set(), bs = new Set(), ld = false, bd = false, lc = 0, bc = 0;
      const tick = () => {
        if (!ld) { lc++; if (li === tgt) { ld = true; paint(lin, ls, -1, li); } else { paint(lin, ls, li, -1); ls.add(li); li++; } el.querySelector('#sr-lo').textContent = `· ${lc} revisiones`; }
        if (!bd) {
          bc++; const mid = (lo + hi) >> 1;
          if (mid === tgt) { bd = true; paint(bin, bs, -1, mid); }
          else { paint(bin, bs, mid, -1); if (arr[mid] < arr[tgt]) { for (let k = lo; k <= mid; k++) bs.add(k); lo = mid + 1; } else { for (let k = mid; k <= hi; k++) bs.add(k); hi = mid - 1; } }
          el.querySelector('#sr-bo').textContent = `· ${bc} revisiones`;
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
    el.innerHTML = `<div class="hd">El mismo laberinto, dos formas de explorarlo</div>
      <div class="ctl"><button class="btn" data-m="bfs" aria-pressed="true">En anchura (cola)</button><button class="btn" data-m="dfs" aria-pressed="false">En profundidad (pila)</button><button class="btn primary" data-a="run">Explorar</button></div>
      <div class="gridw"></div><div class="cap" aria-live="polite">El verde es el inicio, el rojo es la meta y las celdas oscuras son paredes.</div>
      <figcaption>La búsqueda en anchura (breadth-first) se expande como una onda y garantiza el camino más corto en un grafo sin pesos. La búsqueda en profundidad (depth-first) sigue un pasillo hasta el final antes de retroceder: usa menos memoria y no garantiza el camino más corto. La resolución de dependencias, la planificación de rutas y «personas que quizá conozcas» son, todas, uno de estos dos recorridos.</figcaption>`;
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
      const fin = () => { paint(new Set(order), new Set(path)); cap.innerHTML = `<b>${mode === 'bfs' ? 'En anchura' : 'En profundidad'}</b>Exploró ${order.length} celdas y encontró un camino de ${path.length - 1} pasos${mode === 'bfs' ? ', el más corto posible.' : '. Ejecuta la búsqueda en anchura para comparar.'}`; };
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
    let hot = -1, hotKey = '', msg = 'Ya hay cinco claves guardadas. Agrega la tuya o busca una.';
    function draw() {
      const n = buckets.reduce((a, b) => a + b.length, 0);
      el.querySelector('.buckets').innerHTML = buckets.map((b, k) => `<div class="b${k === hot ? ' on' : ''}"><b>${k}</b><div class="ch">${b.map(x => `<span class="chip${k === hot && x === hotKey ? ' on' : ''}">${esc(x)}</span>`).join('') || '<span class="sub mono" style="color:var(--muted)">vacío</span>'}</div></div>`).join('');
      el.querySelector('.cap').innerHTML = msg;
      el.querySelector('output').textContent = `${n} claves en ${NB} buckets · factor de carga ${(n / NB).toFixed(2)}`;
    }
    el.innerHTML = `<div class="hd">Una tabla hash con ocho buckets</div>
      <form class="ctl"><label for="hash-key">Clave <input type="text" id="hash-key" maxlength="14" value="maya" autocomplete="off"></label>
      <button class="btn primary" data-a="add">Guardar</button><button class="btn" data-a="find" type="button">Buscar</button><output></output></form>
      <div class="buckets"></div><div class="cap" aria-live="polite"></div>
      <figcaption>La función hash convierte la clave en un número, y el número elige un bucket, así que una búsqueda salta directo a una lista corta en vez de recorrerlo todo. A medida que sube el factor de carga, las cadenas se alargan y las búsquedas se vuelven más lentas; las tablas reales se redimensionan antes de que eso pase.</figcaption>`;
    const inp = el.querySelector('input');
    function act(kind) {
      const k = inp.value.trim().toLowerCase(); if (!k) return;
      const h = hash(k), b = h % NB; hot = b; hotKey = k;
      const at = buckets[b].indexOf(k);
      if (kind === 'add') {
        if (at < 0) buckets[b].push(k);
        msg = `<b>hash("${esc(k)}") = ${h}</b>${h} mod ${NB} = ${b}, así que va al bucket ${b}${at >= 0 ? ' (ya estaba ahí)' : buckets[b].length > 1 ? `. Ese bucket ya tenía ${buckets[b].length - 1}: una colisión, resuelta por encadenamiento.` : '.'}`;
      } else {
        msg = `<b>hash("${esc(k)}") = ${h} → bucket ${b}</b>${at >= 0 ? `Encontrada tras comparar ${at + 1} clave${at ? 's' : ''}, de ${buckets.reduce((a, x) => a + x.length, 0)} guardadas.` : `No encontrada, tras comparar solo ${buckets[b].length} clave${buckets[b].length === 1 ? '' : 's'} de ese bucket.`}`;
      }
      draw();
    }
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); act('add'); });
    el.querySelector('[data-a=find]').addEventListener('click', () => act('find'));
    draw();
  };

  // ---- stage 3 ------------------------------------------------------------
  D.requestTrip = el => flow(el, {
    w: 760, h: 250, label: 'El recorrido de una solicitud web desde el navegador hasta la base de datos y de vuelta',
    nodes: [
      { id: 'br', x: 10, y: 100, w: 100, label: 'Navegador' }, { id: 'dns', x: 150, y: 16, w: 110, label: 'DNS', sub: 'nombre → IP' },
      { id: 'cdn', x: 300, y: 100, w: 110, label: 'CDN / edge', sub: 'fin de TLS' }, { id: 'app', x: 460, y: 100, w: 120, label: 'Servidor app', sub: 'tu código' },
      { id: 'cache', x: 630, y: 16, w: 110, label: 'Caché', sub: 'memoria' }, { id: 'db', x: 630, y: 180, w: 110, label: 'Base de datos', sub: 'disco' }
    ],
    edges: [
      { id: 'e1', from: 'br', to: 'dns', label: 'consulta' }, { id: 'e2', from: 'br', to: 'cdn', label: 'TCP + TLS, luego HTTP', off: -8 }, { id: 'e3', from: 'cdn', to: 'app', label: 'reenvío', off: -8 },
      { id: 'e4', from: 'app', to: 'cache', label: 'get' }, { id: 'e5', from: 'app', to: 'db', label: 'SQL' },
      { id: 'e6', from: 'app', to: 'cdn', label: 'respuesta', off: 8 }, { id: 'e7', from: 'cdn', to: 'br', label: 'HTML / JSON', off: 8 }
    ],
    steps: [
      { title: '1. Presionas Enter', text: 'El navegador separa la URL en un esquema (https), un nombre de host y una ruta. Todo lo que sigue consiste en convertir ese nombre en bytes en una pantalla.', nodes: ['br'] },
      { title: '2. DNS: encontrar la dirección', text: 'Un resolver convierte el nombre de host en una dirección IP, normalmente desde una caché. Una respuesta de DNS lenta o equivocada rompe el sitio antes de que tu código llegue a ejecutarse.', nodes: ['br', 'dns'], edges: ['e1'] },
      { title: '3. Conectar y cifrar', text: 'TCP establece un flujo confiable y ordenado; TLS demuestra la identidad del servidor y lo cifra. Estos handshakes cuestan viajes de ida y vuelta, y por eso las conexiones se reutilizan.', nodes: ['br', 'cdn'], edges: ['e2'] },
      { title: '4. La solicitud HTTP', text: 'Un método (GET, POST), una ruta, encabezados y quizá un cuerpo. HTTP no tiene estado: el servidor sabe quién eres solo por lo que trae esta solicitud, como una cookie o un token.', nodes: ['cdn', 'app'], edges: ['e2', 'e3'] },
      { title: '5. Se ejecuta tu código', text: 'El enrutamiento elige un handler. Este autentica, valida la entrada y luego pide datos. Una caché responde desde memoria en menos de un milisegundo cuando puede.', nodes: ['app', 'cache'], edges: ['e4'] },
      { title: '6. La base de datos hace la parte difícil', text: 'Si el dato no está en la caché, la consulta va a la base de datos, que usa un índice para no leer todas las filas. La mayoría de las páginas lentas son lentas aquí.', nodes: ['app', 'db'], edges: ['e5'] },
      { title: '7. Respuesta y renderizado', text: 'Un código de estado, encabezados y un cuerpo viajan de vuelta. El navegador analiza, trae más recursos, ejecuta JavaScript y pinta. Los usuarios sienten el total, no un salto en particular.', nodes: ['app', 'cdn', 'br'], edges: ['e6', 'e7'] }
    ]
  });

  D.indexScan = el => {
    let key = 42, timer = null;
    const leaves = Array.from({ length: 16 }, (_, k) => [k * 4 + 1, k * 4 + 4]);
    el.innerHTML = `<div class="hd">Encuentra una fila entre 64, guardadas de a cuatro por página de disco</div>
      <div class="ctl"><label for="ix-key">Buscar el id <input type="range" id="ix-key" min="1" max="64" value="42"></label><output></output>
      <button class="btn" data-a="scan">Recorrer toda la tabla</button><button class="btn primary" data-a="idx">Usar el índice</button></div>
      <div class="tree"><div class="lv" data-l="0" style="grid-template-columns:1fr;max-width:200px"></div><div class="lv" data-l="1" style="grid-template-columns:repeat(4,1fr)"></div><div class="lv" data-l="2" style="grid-template-columns:repeat(16,1fr)"></div></div>
      <div class="cap" aria-live="polite">Las dos filas de arriba son el índice (un B-tree). La fila de abajo son las 16 páginas de datos de la tabla.</div>
      <figcaption>Cada caja es una página que la base de datos tiene que leer. Un recorrido completo lee páginas hasta encontrar la fila; el B-tree lee una página por nivel. Con 64 filas son 3 lecturas frente a un máximo de 16. Con 100 millones de filas son unas 4 lecturas frente a millones, y por eso un índice faltante es la causa más común de una consulta lenta.</figcaption>`;
    const out = el.querySelector('output'), cap = el.querySelector('.cap');
    function paint(on, hit) {
      el.querySelector('[data-l="0"]').innerHTML = `<div class="nd${on.has('r') ? ' on' : ''}">raíz: 17 | 33 | 49</div>`;
      el.querySelector('[data-l="1"]').innerHTML = [0, 1, 2, 3].map(k => `<div class="nd${on.has('i' + k) ? ' on' : ''}">${k * 16 + 1}–${k * 16 + 16}</div>`).join('');
      el.querySelector('[data-l="2"]').innerHTML = leaves.map((l, k) => `<div class="nd${hit === k ? ' hit' : on.has('l' + k) ? ' on' : ''}">${l[0]}<br>${l[1]}</div>`).join('');
      out.textContent = 'id = ' + key;
    }
    function run(kind) {
      clearInterval(timer);
      const leaf = (key - 1) >> 2, seq = kind === 'idx' ? ['r', 'i' + ((key - 1) >> 4), 'l' + leaf] : Array.from({ length: leaf + 1 }, (_, k) => 'l' + k);
      const on = new Set(); let i = 0;
      const fin = () => { seq.forEach(s => on.add(s)); paint(on, leaf); cap.innerHTML = `<b>${kind === 'idx' ? 'Búsqueda por índice' : 'Recorrido completo'}: ${seq.length} lectura${seq.length > 1 ? 's' : ''} de página</b>${kind === 'idx' ? 'Raíz, una rama, una hoja. El costo crece con la altura del árbol, no con el tamaño de la tabla.' : 'Todas las páginas anteriores a la coincidencia se leyeron y se descartaron. Duplica la tabla y duplicas el trabajo.'}`; };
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
    const mods = ['Pedidos', 'Facturación', 'Catálogo', 'Usuarios'];
    const info = {
      mono: ['Gran bola de lodo', 'Un solo desplegable, una sola base de datos, y cualquier código puede llamar a cualquier otro. Rápido para empezar. Se vuelve lento de cambiar porque cada edición puede romper algo lejano. El problema son los límites que faltan, no que haya un solo desplegable.'],
      modular: ['Monolito modular', 'Sigue siendo un solo desplegable y un solo servidor de base de datos, pero cada módulo es dueño de sus tablas y solo se llega a él por su interfaz pública. Obtienes límites claros con llamadas dentro del proceso, un solo despliegue y transacciones normales. Es la opción sensata por defecto para un producto nuevo.'],
      micro: ['Microservicios', 'Cada servicio se despliega solo y es dueño de sus datos. Los equipos lanzan de forma independiente y las partes escalan por separado. A cambio, cada llamada puede fallar o ser lenta, la consistencia de los datos pasa a ser tu trabajo, y necesitas trazas y automatización para ver qué está pasando. Vale la pena cuando la presión del equipo o de la escala está medida, no pronosticada.']
    };
    let m = 'modular';
    function svg() {
      const x = k => 60 + k * 165;
      let h = `<defs><marker id="asm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      if (m !== 'micro') {
        h += `<rect class="frame" x="30" y="20" width="700" height="${m === 'mono' ? 130 : 130}" rx="12"/><text class="sub" x="42" y="38">un solo proceso desplegable</text>`;
        mods.forEach((n, k) => h += `<rect class="box${m === 'modular' ? ' on' : ''}" x="${x(k)}" y="62" width="125" height="50" rx="8"/><text x="${x(k) + 62}" y="91" text-anchor="middle">${n}</text>`);
        if (m === 'mono') {
          [[0, 1], [1, 2], [2, 3]].forEach(([a, b]) => h += `<line class="edge" x1="${x(a) + 125}" y1="78" x2="${x(b) - 6}" y2="78" marker-end="url(#asm)"/><line class="edge" x1="${x(b)}" y1="98" x2="${x(a) + 131}" y2="98" marker-end="url(#asm)"/>`);
          h += `<path class="edge" d="M${x(0) + 62} 62 C ${x(0) + 62} 34, ${x(2) + 62} 34, ${x(2) + 62} 56" marker-end="url(#asm)"/><path class="edge" d="M${x(3) + 62} 112 C ${x(3) + 62} 142, ${x(1) + 62} 142, ${x(1) + 62} 118" marker-end="url(#asm)"/>`;
          h += `<text class="sub" x="380" y="170" text-anchor="middle">todo lee y escribe todas las tablas</text>`;
        } else {
          [[0, 1], [1, 3], [0, 2]].forEach(([a, b], q) => q < 2 ? h += `<line class="edge" x1="${x(a) + 125}" y1="87" x2="${x(b) - 6}" y2="87" marker-end="url(#asm)"/>` : h += `<path class="edge" d="M${x(a) + 62} 62 C ${x(a) + 62} 40, ${x(b) + 62} 40, ${x(b) + 62} 56" marker-end="url(#asm)"/>`);
          h += `<text class="sub" x="380" y="170" text-anchor="middle">las llamadas pasan solo por interfaces públicas; cada módulo es dueño de su esquema</text>`;
        }
        h += `<rect class="box" x="230" y="190" width="300" height="40" rx="8"/><text x="380" y="214" text-anchor="middle">${m === 'mono' ? 'una base de datos compartida' : 'una base · orders.* · billing.* · catalog.* · users.*'}</text>`;
        mods.forEach((_, k) => h += `<line class="edge" x1="${x(k) + 62}" y1="112" x2="${330 + k * 34}" y2="184" marker-end="url(#asm)"/>`);
      } else {
        mods.forEach((n, k) => {
          h += `<rect class="frame" x="${x(k) - 12}" y="20" width="149" height="210" rx="12"/><rect class="box on" x="${x(k)}" y="42" width="125" height="50" rx="8"/><text x="${x(k) + 62}" y="71" text-anchor="middle">${n}</text>
            <rect class="box" x="${x(k) + 12}" y="170" width="100" height="40" rx="8"/><text x="${x(k) + 62}" y="194" text-anchor="middle">BD propia</text>
            <line class="edge" x1="${x(k) + 62}" y1="92" x2="${x(k) + 62}" y2="164" marker-end="url(#asm)"/>`;
          if (k < 3) h += `<line class="edge on" x1="${x(k) + 125}" y1="67" x2="${x(k + 1) - 6}" y2="67" marker-end="url(#asm)"/><text class="elabel on" x="${x(k) + 145}" y="58" text-anchor="middle">red</text>`;
        });
        h += `<text class="sub" x="380" y="250" text-anchor="middle">cada flecha entre servicios es una llamada de red que puede agotar su tiempo de espera</text>`;
      }
      return h;
    }
    function draw() {
      el.innerHTML = `<div class="hd">Tres formas de organizar los mismos cuatro módulos</div>
        <div class="ctl">${[['mono', 'Sin límites'], ['modular', 'Monolito modular'], ['micro', 'Microservicios']].map(([k, l]) => `<button class="btn" data-m="${k}" aria-pressed="${k === m}">${l}</button>`).join('')}</div>
        <div class="scroll"><svg class="dg" viewBox="0 0 760 262" role="img" aria-label="Diagrama de arquitectura: ${esc(info[m][0])}">${svg()}</svg></div>
        <div class="cap" aria-live="polite"><b>${info[m][0]}</b>${info[m][1]}</div>
        <figcaption>Lo que cambia entre las tres es dónde están los límites y qué los cruza: una llamada a función, una interfaz o la red.</figcaption>`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { m = e.target.dataset.m; draw(); } });
    draw();
  };

  D.scaleUp = el => flow(el, {
    w: 760, h: 300, label: 'Un sistema que crece de un solo servidor a una arquitectura escalada, un cuello de botella a la vez',
    nodes: [
      { id: 'u', x: 10, y: 120, w: 80, label: 'Usuarios' }, { id: 'cdn', x: 120, y: 20, w: 100, label: 'CDN', sub: 'estáticos' },
      { id: 'lb', x: 130, y: 120, w: 100, label: 'Balanceador' }, { id: 'a1', x: 280, y: 80, w: 100, label: 'App 1' }, { id: 'a2', x: 280, y: 160, w: 100, label: 'App 2' },
      { id: 'c', x: 440, y: 20, w: 100, label: 'Caché' }, { id: 'db', x: 440, y: 120, w: 110, label: 'BD primaria', sub: 'escrituras' },
      { id: 'rr', x: 620, y: 120, w: 120, label: 'Réplicas', sub: 'lecturas' }, { id: 'q', x: 440, y: 230, w: 100, label: 'Cola' }, { id: 'w', x: 620, y: 230, w: 120, label: 'Workers', sub: 'email, reportes' }
    ],
    edges: [
      { id: 'u-a1', from: 'u', to: 'a1' }, { id: 'u-lb', from: 'u', to: 'lb' }, { id: 'u-cdn', from: 'u', to: 'cdn' }, { id: 'lb-a1', from: 'lb', to: 'a1' }, { id: 'lb-a2', from: 'lb', to: 'a2' },
      { id: 'a1-db', from: 'a1', to: 'db' }, { id: 'a2-db', from: 'a2', to: 'db' }, { id: 'a1-c', from: 'a1', to: 'c' }, { id: 'db-rr', from: 'db', to: 'rr', label: 'replica' },
      { id: 'a2-q', from: 'a2', to: 'q', label: 'encola' }, { id: 'q-w', from: 'q', to: 'w' }
    ],
    steps: [
      { title: '1. Un servidor', text: 'App y base de datos en una sola máquina. Esto atiende a más usuarios de lo que la mayoría espera, y es el lugar correcto para empezar: nada que coordinar, nada que mantener consistente.', show: ['u', 'a1'], nodes: ['a1'], edges: ['u-a1'] },
      { title: '2. Separar la base de datos', text: '<i>Presión:</i> la app y la base de datos pelean por la misma CPU y memoria. <i>Movida:</i> darle a la base de datos su propia máquina. <i>Costo nuevo:</i> ahora cada consulta cruza una red.', show: ['u', 'a1', 'db'], nodes: ['db'], edges: ['a1-db'] },
      { title: '3. Balanceador de carga y un segundo servidor de app', text: '<i>Presión:</i> un solo servidor de app es un punto único de falla. <i>Movida:</i> ejecutar varios detrás de un balanceador de carga. <i>Costo nuevo:</i> los servidores deben ser sin estado, así que las sesiones salen de la memoria del proceso.', show: ['u', 'lb', 'a1', 'a2', 'db'], nodes: ['lb', 'a2'], edges: ['u-lb', 'lb-a1', 'lb-a2'] },
      { title: '4. Poner en caché las lecturas frecuentes', text: '<i>Presión:</i> las mismas consultas costosas se ejecutan miles de veces. <i>Movida:</i> guardar los resultados en memoria. <i>Costo nuevo:</i> datos obsoletos, y decidir cuándo invalidarlos, que es uno de los problemas difíciles.', show: ['u', 'lb', 'a1', 'a2', 'db', 'c'], nodes: ['c'], edges: ['a1-c'] },
      { title: '5. Réplicas de lectura', text: '<i>Presión:</i> las lecturas superan a las escrituras y la primaria está saturada. <i>Movida:</i> copiar los datos a réplicas y leer de ellas. <i>Costo nuevo:</i> retraso de replicación, así que un usuario puede no ver su propia escritura por un momento.', show: ['u', 'lb', 'a1', 'a2', 'db', 'c', 'rr'], nodes: ['rr'], edges: ['db-rr'] },
      { title: '6. Encolar el trabajo lento', text: '<i>Presión:</i> las solicitudes esperan por emails, exportaciones o llamadas a modelos. <i>Movida:</i> encolar el job y responder ya; los workers lo terminan después. <i>Costo nuevo:</i> los jobs pueden ejecutarse dos veces, así que los handlers deben ser idempotentes.', show: ['u', 'lb', 'a1', 'a2', 'db', 'c', 'rr', 'q', 'w'], nodes: ['q', 'w'], edges: ['a2-q', 'q-w'] },
      { title: '7. CDN en el borde', text: '<i>Presión:</i> los usuarios lejanos esperan imágenes y scripts. <i>Movida:</i> servir los archivos estáticos desde ubicaciones cercanas a ellos. Cada paso hasta aquí quitó un cuello de botella medido y agregó una concesión; ese par es toda la habilidad del diseño de sistemas.', nodes: ['cdn'], edges: ['u-cdn'] }
    ]
  });

  // ---- stage 5 ------------------------------------------------------------
  D.pipeline = el => {
    const stages = ['Commit', 'Lint + tipos', 'Pruebas unitarias', 'Integración', 'Despliegue 5%', 'Producción'];
    let timer = null;
    el.innerHTML = `<div class="hd">Envía un commit por el pipeline</div>
      <div class="ctl"><label for="pl-bug"><input type="checkbox" id="pl-bug" checked> Este commit tiene un bug</label>
      <label for="pl-tests"><input type="checkbox" id="pl-tests" checked> El pipeline ejecuta pruebas automatizadas</label><button class="btn primary">Push</button></div>
      <div class="scroll"><div class="pipe">${stages.map(s => `<div>${s}</div>`).join('')}</div></div>
      <div class="cap" aria-live="polite">Haz push del commit; luego apaga las pruebas y haz push otra vez.</div>
      <figcaption>El pipeline es donde resulta más barato atrapar un error. Con la IA escribiendo cada vez más código, esta comprobación automática es lo que te permite aceptar cambios rápido sin aceptar sus bugs.</figcaption>`;
    const cells = [...el.querySelectorAll('.pipe div')], cap = el.querySelector('.cap');
    function run() {
      clearInterval(timer);
      const bug = el.querySelector('#pl-bug').checked, tests = el.querySelector('#pl-tests').checked;
      cells.forEach(c => c.className = ''); let i = 0;
      const step = () => {
        if (i > 0) cells[i - 1].className = 'ok';
        if (i >= cells.length) { clearInterval(timer);
          cap.innerHTML = !bug && !tests ? '<b>En producción, y sin probar</b>No se ejecutó ninguna prueba sobre este cambio. Esta vez resultó estar bien. Te enteraste en producción, que es el lugar más caro para enterarse.' : bug ? '<b>El bug está en producción</b>Nada lo revisó en el camino. Los usuarios lo encuentran, se convierte en un incidente, y empeoran tanto tu tasa de fallos por cambio como tu tiempo de recuperación. La revisión por sí sola no escaló al volumen de cambios.' : '<b>En producción en minutos</b>Cambio pequeño, todos los controles en verde, lanzado primero al 5% y después a todos. Así se ve una frecuencia de despliegue alta con una tasa de fallos por cambio baja.';
          if (bug) cells[cells.length - 1].className = 'fail'; return; }
        const skip = !tests && (i === 2 || i === 3);
        if (bug && tests && i === 2) { cells[i].className = 'fail'; clearInterval(timer); cap.innerHTML = '<b>Detenido en las pruebas unitarias</b>Una prueba que falló lo atrapó unos dos minutos después del push. No se alertó a nadie de guardia y ningún usuario lo vio. Quien lo escribió lo arregla mientras todavía tiene el contexto en la cabeza. Este bug tenía una prueba. Las pruebas solo atrapan lo que describen, y por eso el lanzamiento al 5% y el monitoreo que lo acompaña siguen importando.'; return; }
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
    el.innerHTML = `<div class="hd">Escribe cualquier cosa y mira, más o menos, lo que lee un modelo</div>
      <label for="tok-in" class="src">Tu texto</label><textarea id="tok-in">The deployment failed because the migration wasn't idempotent.</textarea>
      <div class="toks"></div><div class="stats"></div>
      <figcaption>Una aproximación para formarte la intuición: los tokenizadores reales usan fragmentos de palabra aprendidos y difieren entre modelos. Lo que sí perdura: los modelos leen y facturan por tokens, las palabras comunes son un solo token mientras que las raras se parten en varios, y el inglés promedia unos cuatro caracteres por token.</figcaption>`;
    const ta = el.querySelector('textarea'), toks = el.querySelector('.toks'), stats = el.querySelector('.stats');
    function draw() {
      const parts = ta.value.match(/\s?[A-Za-zÀ-ÿ]+|\s?\d+|\s?[^\sA-Za-zÀ-ÿ\d]/g) || [];
      const out = [];
      parts.forEach(p => { const w = p.trim(); if (w.length > 7 && /[A-Za-z]/.test(w)) { const lead = p.length - w.length; out.push(p.slice(0, lead + 4)); for (let k = 4; k < w.length; k += 4) out.push(w.slice(k, k + 4)); } else out.push(p); });
      toks.innerHTML = out.map(t => `<span>${esc(t)}</span>`).join('');
      const n = out.length, ch = ta.value.length;
      stats.innerHTML = `<div><b>${ch}</b><small>caracteres</small></div><div><b>≈ ${n}</b><small>tokens</small></div><div><b>${n ? (ch / n).toFixed(1) : '0'}</b><small>caracteres por token</small></div><div><b>≈ ${Math.round(1e6 / Math.max(n, 1)).toLocaleString('en-US')}</b><small>copias de esto caben en un contexto de 1M de tokens</small></div>`;
    }
    ta.addEventListener('input', draw); draw();
  };

  D.agentLoop = el => flow(el, {
    w: 720, h: 240, label: 'El bucle del agente: el modelo elige una herramienta, el harness la ejecuta, el resultado se agrega al contexto, y se repite',
    nodes: [
      { id: 'ctx', x: 20, y: 100, w: 150, h: 50, label: 'Ventana de contexto', sub: 'objetivo + historial' }, { id: 'm', x: 250, y: 100, w: 130, h: 50, label: 'Modelo', sub: 'decide el próximo paso' },
      { id: 't', x: 480, y: 30, w: 130, h: 50, label: 'Uso de herramienta', sub: 'ejecutar, leer, editar' }, { id: 'r', x: 480, y: 170, w: 130, h: 50, label: 'Resultado', sub: 'salida, errores' },
      { id: 'done', x: 250, y: 4, w: 130, h: 50, label: 'Respuesta final', sub: 'sin más llamadas' }
    ],
    edges: [
      { id: 'c-m', from: 'ctx', to: 'm', label: 'lee todo' }, { id: 'm-t', from: 'm', to: 't', label: 'solicita' }, { id: 't-r', from: 't', to: 'r', label: 'el harness la ejecuta' },
      { id: 'r-c', from: 'r', to: 'ctx', label: 'se agrega al contexto', elbow: true }, { id: 'm-d', from: 'm', to: 'done', label: 'termina' }
    ],
    steps: [
      { title: 'El objetivo entra al contexto', text: 'Pides: «the cart total test is failing, fix it». El modelo ve solo lo que hay en su ventana de contexto: tu mensaje, las instrucciones del proyecto y las descripciones de las herramientas.', nodes: ['ctx'], log: 'user: the cart total test is failing, fix it' },
      { title: 'El modelo elige una acción', text: 'No intenta adivinar un arreglo. Pide ejecutar las pruebas, porque el mensaje de falla es información que todavía no puede ver.', nodes: ['m', 't'], edges: ['c-m', 'm-t'], log: 'model → tool: run `npm test`' },
      { title: 'El harness la ejecuta; el resultado vuelve', text: 'El modelo nunca ejecuta nada por sí mismo. El programa que lo rodea ejecuta la herramienta y agrega la salida al contexto.', nodes: ['r', 'ctx'], edges: ['t-r', 'r-c'], log: 'result: 1 failed: cart.total expected 2700, got 2430' },
      { title: 'Leer y después editar', text: 'Con la información nueva, lee <code>cart.js</code>, descubre que el descuento se aplica dos veces y solicita una edición. Cada turno es el mismo bucle.', nodes: ['m', 't'], edges: ['c-m', 'm-t'], log: 'model → tool: read cart.js · edit line 14' },
      { title: 'Verificar con la misma comprobación', text: 'Vuelve a ejecutar las pruebas. Una comprobación que el agente puede ejecutar por su cuenta es lo que convierte «parece plausible» en «pasa». Sin ella, la suite de pruebas eres tú.', nodes: ['t', 'r', 'ctx'], edges: ['t-r', 'r-c'], log: 'result: 12 passed, 0 failed' },
      { title: 'Terminar', text: 'No hay más llamadas a herramientas: el bucle termina con un resumen. Fíjate en lo que creció todo el tiempo: el contexto. Las sesiones largas lo llenan, cuestan más y se desvían, y por eso el contexto es el recurso que administras.', nodes: ['m', 'done'], edges: ['c-m', 'm-d'], log: 'model: fixed. The discount was applied twice in total()' }
    ]
  });

  D.ragFlow = el => flow(el, {
    w: 760, h: 240, label: 'Generación aumentada por recuperación: se indexan los documentos una vez y luego se recuperan los fragmentos relevantes para cada pregunta',
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: 'una vez, por adelantado: indexación' }, { x: 8, y: 122, w: 744, h: 110, label: 'en cada pregunta' }],
    nodes: [
      { id: 'docs', x: 30, y: 36, w: 110, label: 'Documentos' }, { id: 'chunk', x: 200, y: 36, w: 110, label: 'Fragmentos' }, { id: 'emb', x: 370, y: 36, w: 130, label: 'Modelo embedding' }, { id: 'vs', x: 580, y: 36, w: 140, label: 'Índice vectorial' },
      { id: 'q', x: 30, y: 160, w: 110, label: 'Pregunta' }, { id: 'ret', x: 200, y: 160, w: 130, label: 'Recuperar top k', sub: '+ keywords, rerank' }, { id: 'p', x: 400, y: 160, w: 130, label: 'Prompt', sub: 'pregunta + fragmentos' }, { id: 'llm', x: 600, y: 160, w: 120, label: 'Modelo', sub: 'cita las fuentes' }
    ],
    edges: [
      { id: 'd-c', from: 'docs', to: 'chunk', label: 'divide' }, { id: 'c-e', from: 'chunk', to: 'emb' }, { id: 'e-v', from: 'emb', to: 'vs', label: 'vectores' },
      { id: 'q-r', from: 'q', to: 'ret' }, { id: 'v-r', from: 'vs', to: 'ret', label: 'más cercanos' }, { id: 'r-p', from: 'ret', to: 'p' }, { id: 'p-l', from: 'p', to: 'llm' }
    ],
    steps: [
      { title: 'El problema', text: 'Un modelo conoce solo sus datos de entrenamiento y lo que hay en su contexto. Los documentos de tu empresa no están en ninguno de los dos, y son demasiado grandes o demasiado recientes para pegarlos enteros.', nodes: ['docs', 'q'] },
      { title: 'Indexar: dividir y generar embeddings', text: 'Los documentos se cortan en fragmentos (chunks). Un modelo de embeddings convierte cada fragmento en un vector, una lista de números donde los significados parecidos quedan cerca.', nodes: ['chunk', 'emb', 'vs'], edges: ['d-c', 'c-e', 'e-v'] },
      { title: 'Recuperar', text: 'La pregunta se convierte en embedding de la misma forma y se traen los fragmentos más cercanos. Combinar esto con búsqueda por palabras clave y un paso de reranking es una forma común de mejorar lo que se obtiene.', nodes: ['q', 'ret', 'vs'], edges: ['q-r', 'v-r'] },
      { title: 'Aumentar el prompt', text: 'Los fragmentos recuperados se ponen en el prompt junto con la pregunta y la instrucción de responder solo a partir de ellos y de citar qué fragmento respalda cada afirmación.', nodes: ['ret', 'p'], edges: ['r-p'] },
      { title: 'Generar y después evaluar las dos mitades', text: 'Cuando una respuesta es incorrecta, averigua qué mitad falló: ¿la recuperación no trajo el fragmento correcto, o el modelo usó mal uno bueno? Se arreglan de formas distintas, así que mídelas por separado.', nodes: ['p', 'llm'], edges: ['p-l'] }
    ]
  });

  D.trifecta = el => {
    const parts = [['data', 'Acceso a datos privados', 'tus archivos, tu correo, tu base de datos'], ['untrusted', 'Exposición a contenido no confiable', 'páginas web, emails, issues, PDF'], ['out', 'Una forma de enviar datos hacia afuera', 'solicitudes HTTP, email, publicaciones']];
    const on = { data: true, untrusted: true, out: false };
    function draw() {
      const all = parts.every(p => on[p[0]]), c = [[150, 95], [105, 170], [195, 170]];
      el.innerHTML = `<div class="hd">Dale capacidades a un agente y observa el riesgo</div><div class="two"><div class="ctl" style="flex-direction:column;align-items:stretch">${parts.map(p =>
        `<button class="btn" data-k="${p[0]}" aria-pressed="${on[p[0]]}" style="text-align:left">${p[1]}<br><span style="font-weight:400;font-size:12.5px">${p[2]}</span></button>`).join('')}</div>
        <svg class="dg" style="min-width:0" viewBox="0 0 300 260" role="img" aria-label="Tres círculos superpuestos: datos privados, contenido no confiable y comunicación externa">
        ${parts.map((p, k) => `<circle cx="${c[k][0]}" cy="${c[k][1]}" r="68" fill="${on[p[0]] ? (all ? 'var(--bad)' : 'var(--line)') : 'none'}" fill-opacity=".2" stroke="${on[p[0]] ? (all ? 'var(--bad)' : 'var(--line)') : 'currentColor'}" stroke-width="2" ${on[p[0]] ? '' : 'stroke-dasharray="4 4" opacity=".5"'}/>`).join('')}
        <text x="150" y="60" text-anchor="middle">datos privados</text><text x="62" y="215" text-anchor="middle">no confiable</text><text x="238" y="215" text-anchor="middle">envío afuera</text>
        ${all ? '<text x="150" y="152" text-anchor="middle" style="font-weight:700;fill:var(--bad)">exfiltración</text>' : ''}</svg></div>
        <div class="verdict${all ? ' danger' : ''}" aria-live="polite">${all ? '<b>Las tres juntas: la trifecta letal.</b> Un texto escondido en una página web o en un email puede indicarle al agente que lea tus datos privados y los envíe afuera. Ninguna redacción del prompt lo impide de forma confiable. Quita una capacidad, o exige una aprobación humana en la acción que envía datos hacia afuera.' : `<b>${parts.filter(p => on[p[0]]).length} de 3.</b> Una instrucción inyectada todavía puede engañar al agente, pero no puede a la vez alcanzar datos privados y sacarlos. Este es el objetivo de diseño: nunca darle las tres a una misma sesión de agente sin un control mecánico.`}</div>
        <figcaption>«Trifecta letal» (lethal trifecta) es el nombre que Simon Willison le dio a esta combinación. Los modelos no distinguen de forma confiable las instrucciones de los datos, así que la defensa está en lo que el agente tiene permitido hacer.</figcaption>`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { on[b.dataset.k] = !on[b.dataset.k]; draw(); } });
    draw();
  };

  // ---- stage 7 ------------------------------------------------------------
  D.rice = el => {
    const rows = [['Invitaciones de equipo', 800, 2, 80, 3], ['Modo oscuro', 2500, 0.5, 90, 2], ['Resumen con IA de cada ticket', 1200, 2, 50, 6], ['Arreglar la búsqueda lenta', 3000, 1, 100, 1]];
    el.innerHTML = `<div class="hd">Puntúa cuatro funcionalidades candidatas. Edita cualquier número.</div><div class="scroll"><table>
      <tr><th>Idea</th><th>Alcance<br>usuarios / trimestre</th><th>Impacto<br>0.25 a 3</th><th>Confianza<br>%</th><th>Esfuerzo<br>semanas-persona</th><th>Puntaje</th></tr>
      ${rows.map((r, k) => `<tr><td>${r[0]}</td>${[1, 2, 3, 4].map(c => `<td><input type="number" id="rice-${k}-${c}" aria-label="${r[0]} ${['', 'alcance', 'impacto', 'confianza', 'esfuerzo'][c]}" value="${r[c]}" min="0" step="any"></td>`).join('')}<td class="score"></td></tr>`).join('')}</table></div>
      <div class="cap" aria-live="polite"></div>
      <figcaption>RICE = Reach × Impact × Confidence ÷ Effort (alcance × impacto × confianza ÷ esfuerzo). La aritmética es trivial; el valor está en que te obliga a anotar una estimación de quién se beneficia y qué tan seguro estás. Fíjate en qué lugar queda la emocionante funcionalidad de IA cuando admites un 50% de confianza y seis semanas de esfuerzo.</figcaption>`;
    const cap = el.querySelector('.cap'), cells = [...el.querySelectorAll('.score')];
    function draw() {
      const sc = rows.map((r, k) => { const v = c => +el.querySelector(`#rice-${k}-${c}`).value || 0; return v(4) > 0 ? v(1) * v(2) * v(3) / 100 / v(4) : 0; });
      sc.forEach((s, k) => cells[k].textContent = Math.round(s).toLocaleString('en-US'));
      const order = sc.map((s, k) => [s, rows[k][0]]).sort((a, b) => b[0] - a[0]);
      cap.innerHTML = `<b>Construir primero: ${esc(order[0][1])}</b>Luego ${order.slice(1).map(o => esc(o[1])).join(', luego ')}. Toma el orden como el inicio de una conversación sobre las estimaciones, no como la decisión.`;
    }
    el.addEventListener('input', draw); draw();
  };

  D.unitEcon = el => {
    const f = [['price', 'Precio por usuario al mes', 5, 100, 1, 30, '$'], ['ai', 'Costo de inferencia de IA por usuario al mes', 0, 60, 1, 4, '$'], ['cogs', 'Hosting y soporte por usuario al mes', 0, 20, 1, 3, '$'], ['churn', 'Churn mensual', 1, 15, 0.5, 4, '%'], ['cac', 'Costo de adquirir un cliente', 20, 800, 10, 240, '$']];
    el.innerHTML = `<div class="hd">¿Este producto es un negocio? Mueve los controles deslizantes.</div>
      <div class="sliders">${f.map(x => `<label for="ue-${x[0]}">${x[1]}<output></output><input type="range" id="ue-${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>
      <div class="stats"></div><div class="verdict" aria-live="polite"></div>
      <figcaption>Margen bruto = (precio − costo de atender) ÷ precio. Valor de vida del cliente = ganancia bruta mensual ÷ churn mensual. El software clásico casi no cuesta nada por cada usuario adicional; una funcionalidad de IA tiene un costo real en cada solicitud. Sube el costo de inferencia para ver por qué la elección del modelo, la caché y los límites de uso son decisiones de negocio.</figcaption>`;
    const stats = el.querySelector('.stats'), verdict = el.querySelector('.verdict');
    function draw() {
      const v = {}; f.forEach(x => { const i = el.querySelector('#ue-' + x[0]); v[x[0]] = +i.value; i.previousElementSibling.textContent = x[6] === '$' ? '$' + i.value : i.value + '%'; });
      const gp = v.price - v.ai - v.cogs, gm = gp / v.price * 100, ltv = gp / (v.churn / 100), ratio = ltv / v.cac, pay = gp > 0 ? v.cac / gp : Infinity;
      const cls = (ok, mid) => ok ? 'fine' : mid ? '' : 'warn';
      stats.innerHTML = `<div class="${cls(gm >= 70, gm >= 50)}"><b>${gm.toFixed(0)}%</b><small>margen bruto</small></div><div><b>$${Math.round(Math.max(ltv, 0)).toLocaleString('en-US')}</b><small>valor de vida (LTV)</small></div>
        <div class="${cls(ratio >= 3, ratio >= 1)}"><b>${ratio > 0 ? ratio.toFixed(1) : '0'} : 1</b><small>LTV sobre CAC</small></div><div class="${cls(pay <= 12, pay <= 24)}"><b>${isFinite(pay) ? pay.toFixed(0) + ' meses' : 'nunca'}</b><small>recuperación del CAC</small></div>`;
      const bad = gp <= 0 ? 'Cada usuario pierde dinero todos los meses. Crecer lo empeora.' : ratio < 1 ? 'Pagas más por ganar un cliente de lo que ese cliente te va a devolver.' : ratio < 3 ? 'Funciona, pero con poco margen. Una regla práctica común busca un valor de vida de al menos tres veces el costo de adquisición.' : '';
      verdict.className = 'verdict' + (bad && ratio < 1 || gp <= 0 ? ' danger' : '');
      verdict.innerHTML = bad || 'Saludable con estos supuestos: cada cliente devuelve varias veces lo que costó ganarlo. Ahora pregúntate de qué supuesto estás menos seguro.';
    }
    el.addEventListener('input', draw); draw();
  };

  // ---- security -----------------------------------------------------------
  D.sqli = el => {
    el.innerHTML = `<div class="hd">Escribe en el formulario de login como lo haría un atacante</div>
      <div class="ctl"><label for="sqli-in">Campo de email <input type="text" id="sqli-in" value="ana@example.com" style="min-width:min(300px,70vw)" autocomplete="off" spellcheck="false"></label>
      <button class="btn" data-v="' OR '1'='1' --">Prueba: ' OR '1'='1' --</button><button class="btn" data-v="ana@example.com">Restablecer</button></div>
      <div><div class="mono src">Armada concatenando cadenas</div><pre data-o="bad"></pre></div>
      <div><div class="mono src">Consulta parametrizada</div><pre data-o="good"></pre></div>
      <div class="verdict" aria-live="polite"></div>
      <figcaption>La inyección ocurre cada vez que se permite que los datos se conviertan en código: SQL, HTML (cross-site scripting), comandos de shell y, ahora, prompts. El arreglo tiene siempre la misma forma: mantener los datos en un canal separado del de las instrucciones. Los prompts son el único caso en que ese canal todavía no existe, y por eso la seguridad de los agentes se apoya en limitar los permisos.</figcaption>`;
    const inp = el.querySelector('input'), bad = el.querySelector('[data-o=bad]'), good = el.querySelector('[data-o=good]'), v = el.querySelector('.verdict');
    function draw() {
      const x = inp.value, inj = /'/.test(x);
      bad.innerHTML = `SELECT * FROM users WHERE email = '<b style="color:${inj ? 'var(--bad)' : 'var(--line)'}">${esc(x)}</b>'`;
      good.innerHTML = `SELECT * FROM users WHERE email = $1\n-- $1 = <b style="color:var(--good)">${esc(JSON.stringify(x))}</b>   sent separately, always treated as a value`;
      v.className = 'verdict' + (inj ? ' danger' : '');
      v.innerHTML = inj ? '<b>La comilla cerró la cadena antes de tiempo.</b> Todo lo que viene después ahora es parte del comando SQL. Con el payload clásico la condición siempre es verdadera y la consulta devuelve a todos los usuarios. La versión parametrizada busca un usuario cuyo email sea literalmente ese texto raro, y no encuentra a nadie.' : 'Entrada normal: las dos consultas se comportan igual. Por eso este bug sobrevive a las pruebas. Solo aparece cuando alguien envía una entrada que no imaginaste.';
    }
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.v !== undefined) { inp.value = e.target.dataset.v; draw(); } });
    draw();
  };

  D.idor = el => {
    let check = false, id = 1042;
    function draw() {
      const mine = id === 1042, leak = !check && !mine;
      el.innerHTML = `<div class="hd">Iniciaste sesión como Ana. Su factura es la número 1042.</div>
        <div class="ctl"><label for="idor-id">Pedir la factura <input type="number" id="idor-id" value="${id}" min="1040" max="1045" style="width:110px"></label>
        <label for="idor-ck"><input type="checkbox" id="idor-ck" ${check ? 'checked' : ''}> El servidor comprueba que la factura sea de quien la pide</label></div>
        <pre>GET /api/invoices/${id}
Cookie: session=ana

HTTP ${mine ? '200 OK' : check ? '404 Not Found' : '200 OK'}
${mine ? '{ "id": 1042, "customer": "Ana",  "total": 180.00 }' : check ? '{ "error": "not found" }' : `{ "id": ${id}, "customer": "${['Li', 'Omar', '', 'Zoe', 'Raj', 'Maya'][id - 1040]}", "total": ${(id * 7 % 900 + 40).toFixed(2)} }`}</pre>
        <div class="verdict${leak ? ' danger' : ''}" aria-live="polite">${leak ? '<b>Control de acceso roto.</b> Ana inició sesión correctamente, y acaba de leer la factura de otro cliente cambiando un número. El servidor confirmó <em>quién</em> es y nunca preguntó <em>si este registro es suyo</em>.' : mine ? 'Su propia factura. Ahora cambia el número a 1043.' : '<b>Bloqueado.</b> La consulta se limitó a quien llama: <code>WHERE id = $1 AND owner_id = $2</code>. Devolver 404 en vez de 403 además evita confirmar que la factura existe.'}</div>
        <figcaption>El control de acceso roto (broken access control) es el primer punto del OWASP Top 10. Tanto los escáneres como el código generado lo pasan por alto con facilidad, porque nada en el código se ve mal: la comprobación que falta es una regla de negocio que solo tú conoces. Pruébalo directamente, pidiendo los datos de otra cuenta en una prueba automatizada.</figcaption>`;
    }
    el.addEventListener('input', e => { if (e.target.id === 'idor-id') { id = Math.max(1040, Math.min(1045, +e.target.value || 1042)); if (id === 1042 || e.target.value.length >= 4) { draw(); const n = el.querySelector('#idor-id'); n.focus(); } } });
    el.addEventListener('change', e => { if (e.target.id === 'idor-ck') { check = e.target.checked; draw(); } });
    draw();
  };

  D.layers = el => {
    const steps = ['Robar una contraseña con phishing', 'Iniciar sesión', 'Llegar a la base de datos', 'Leer todos los datos de clientes', 'Salir sin ser detectado'];
    const ctrls = [['mfa', 'Inicio de sesión resistente al phishing (passkeys)', 1, 'La contraseña robada no sirve de nada por sí sola.'], ['lp', 'Mínimo privilegio', 2, 'Esta cuenta no puede llegar a la base de datos de ninguna forma.'], ['enc', 'Aislamiento y cifrado por tenant', 3, 'El atacante ve las filas de un solo tenant, no las de todos.'], ['mon', 'Logs y alertas', 4, 'Se dispara una alerta por la exportación inusual y se revoca la sesión.']];
    const on = { mfa: false, lp: false, enc: false, mon: true };
    function draw() {
      const stop = ctrls.filter(c => on[c[0]]).sort((a, b) => a[2] - b[2])[0];
      const reach = stop ? stop[2] : steps.length;
      el.innerHTML = `<div class="hd">Un atacante tiene la contraseña de un empleado. Enciende y apaga las defensas.</div>
        <div class="ctl">${ctrls.map(c => `<button class="btn" data-k="${c[0]}" aria-pressed="${on[c[0]]}">${c[1]}</button>`).join('')}</div>
        <div class="scroll"><div class="pipe" style="grid-template-columns:repeat(5,minmax(110px,1fr))">${steps.map((s, k) => `<div class="${k < reach ? 'fail' : k === reach ? 'ok' : ''}" ${k > reach ? 'style="opacity:.4"' : ''}>${k === reach ? 'Bloqueado: ' : ''}${s}</div>`).join('')}</div></div>
        <div class="verdict${reach >= 4 ? ' danger' : ''}" aria-live="polite">${!stop ? '<b>Brecha completa, sin detectar.</b> Bastó una contraseña robada porque no había nada detrás del login.' : `<b>Detenido en «${steps[reach]}».</b> ${stop[3]} ${reach >= 3 ? 'El daño ya estaba hecho antes de eso, así que las capas anteriores siguen importando.' : 'Las capas posteriores nunca tuvieron que actuar, y aun así vale la pena tenerlas para el día en que esta falle.'}`}</div>
        <figcaption>Defensa en profundidad: da por hecho que cualquier control fallará por sí solo, incluidos aquellos de los que estás orgulloso. Los pasos en rojo son los que el atacante completó. Las técnicas de ataque nuevas suelen vencer una capa; un diseño con varias capas independientes te da tiempo para parchar.</figcaption>`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { on[b.dataset.k] = !on[b.dataset.k]; draw(); } });
    draw();
  };

  D.supplyChain = el => flow(el, {
    w: 760, h: 250, label: 'Un ataque a la cadena de suministro de software que avanza desde la cuenta comprometida de un mantenedor hasta tus secretos de producción',
    nodes: [
      { id: 'm', x: 10, y: 30, w: 130, label: 'Mantenedor', sub: 'phishing a su cuenta' }, { id: 'r', x: 200, y: 30, w: 130, label: 'Reg. de paquetes', sub: 'versión nueva' },
      { id: 'ci', x: 400, y: 30, w: 130, label: 'Tu CI', sub: 'instala lo último' }, { id: 's', x: 600, y: 30, w: 140, label: 'Secretos de CI', sub: 'tokens, claves cloud' },
      { id: 'p', x: 600, y: 170, w: 140, label: 'Producción' }, { id: 'o', x: 200, y: 170, w: 130, label: 'Otros paquetes', sub: 'el gusano se propaga' }
    ],
    edges: [
      { id: 'm-r', from: 'm', to: 'r', label: 'publica' }, { id: 'r-ci', from: 'r', to: 'ci', label: 'npm install' }, { id: 'ci-s', from: 'ci', to: 's', label: 'el script los lee' },
      { id: 's-p', from: 's', to: 'p', label: 'entra el atacante' }, { id: 's-o', from: 's', to: 'o', label: 'publica con tokens robados' }
    ],
    steps: [
      { title: 'Hoy no hiciste nada mal', text: 'Tu aplicación depende de cientos de paquetes escritos por desconocidos, y cada uno de ellos depende de más. Tu código es una parte pequeña de lo que entregas.', nodes: ['r', 'ci'] },
      { title: '1. Un mantenedor cae en un phishing', text: 'El atacante obtiene permisos de publicación sobre un paquete popular y lanza una versión nueva con un script de instalación malicioso. <i>Defensa del lado del mantenedor:</i> inicio de sesión resistente al phishing y publicación confiable (trusted publishing) desde CI en lugar de tokens de larga duración.', nodes: ['m', 'r'], edges: ['m-r'] },
      { title: '2. Tu build lo incorpora', text: 'Un rango de versiones como <code>^2.1.0</code> toma la versión nueva automáticamente. <i>Defensas:</i> versiona un lockfile e instala estrictamente a partir de él; espera unos días antes de adoptar versiones nuevas (un período de espera o cooldown), porque la mayoría de las versiones maliciosas se detectan rápido.', nodes: ['r', 'ci'], edges: ['r-ci'] },
      { title: '3. El script de instalación se ejecuta con tus secretos', text: 'Lee todos los tokens que el build puede ver. <i>Defensas:</i> desactiva por defecto los scripts de instalación, dale a cada job solo los secretos que necesita y prefiere credenciales de corta duración antes que claves guardadas.', nodes: ['ci', 's'], edges: ['ci-s'] },
      { title: '4. Se propaga y llega a producción', text: 'Los tokens del registro robados publican más paquetes infectados, y las claves de la nube robadas abren tu producción. <i>Defensas:</i> tokens de alcance limitado, fijar las actions de CI de terceros a un hash de commit, alertas ante publicaciones inusuales y la capacidad de rotar rápido todos los secretos.', nodes: ['s', 'p', 'o'], edges: ['s-p', 's-o'] },
      { title: 'El patrón', text: 'Ningún paso requirió un exploit ingenioso. Cada uno fue una configuración por defecto que quedó abierta. Por eso las fallas de la cadena de suministro ocupan el tercer lugar del OWASP Top 10:2025, y los asistentes de IA suman una vuelta más: a veces sugieren paquetes que no existen, y los atacantes luego los registran.', nodes: ['m', 'r', 'ci', 's', 'p', 'o'] }
    ]
  });

  // ---- working with agents ------------------------------------------------
  D.specLoop = el => flow(el, {
    w: 760, h: 230, label: 'El ciclo entre un ingeniero y un agente de código para una entrega vertical de trabajo',
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: 'tú' }, { x: 8, y: 128, w: 744, h: 92, label: 'agente' }],
    nodes: [
      { id: 'spec', x: 20, y: 36, w: 150, label: 'Escribe la entrega', sub: 'criterios, no-objetivos' }, { id: 'ok', x: 230, y: 36, w: 120, label: 'Edita el plan', sub: 'aprueba' },
      { id: 'rev', x: 470, y: 36, w: 120, label: 'Revisa el diff', sub: 'según el riesgo' }, { id: 'ship', x: 630, y: 36, w: 100, label: 'Merge', sub: 'sesión nueva' },
      { id: 'plan', x: 130, y: 156, w: 120, label: 'Plan', sub: 'archivos, pruebas' }, { id: 'test', x: 310, y: 156, w: 120, label: 'Escribe pruebas', sub: 'primero fallan' },
      { id: 'code', x: 470, y: 156, w: 120, label: 'Implementa', sub: 'ejecuta el check' }
    ],
    edges: [
      { id: 's-p', from: 'spec', to: 'plan' }, { id: 'p-o', from: 'plan', to: 'ok' }, { id: 'o-t', from: 'ok', to: 'test' }, { id: 't-c', from: 'test', to: 'code' },
      { id: 'c-r', from: 'code', to: 'rev' }, { id: 'r-s', from: 'rev', to: 'ship' }
    ],
    steps: [
      { title: '1. Defines la entrega vertical', text: 'Una pieza delgada que un usuario podría ver, escrita como criterios de aceptación y una lista de lo que queda fuera del alcance. Una entrada vaga aquí es la causa principal de un resultado equivocado más adelante.', nodes: ['spec'] },
      { title: '2. El agente propone un plan', text: 'Lee el código y enumera los archivos que va a tocar, las pruebas que va a agregar y todo lo que no esté claro en tu entrega. Todavía no cambió nada.', nodes: ['plan'], edges: ['s-p'] },
      { title: '3. Editas el plan', text: 'Este es el lugar más barato para corregir el rumbo. Quita la abstracción de más, señálale el helper que ya existe, responde sus preguntas. Después aprueba.', nodes: ['ok'], edges: ['p-o'] },
      { title: '4. Primero las pruebas', text: 'El agente escribe pruebas a partir de tus criterios y te las muestra fallando. Las repasas: ¿describen lo que pediste? Ahora son la definición de terminado.', nodes: ['test'], edges: ['o-t'] },
      { title: '5. Implementar contra la comprobación', text: 'Escribe código y ejecuta el comando de comprobación hasta que todo pasa, haciendo commits a medida que avanza. Puede hacerlo solo porque distingue lo que pasa de lo que falla.', nodes: ['code'], edges: ['t-c'] },
      { title: '6. Revisas el diff', text: 'Lee los cambios, no el resumen. Reparte tu atención según el riesgo: línea por línea en autenticación, dinero y datos; más ligera en el resto. Pregunta qué no verificó.', nodes: ['rev'], edges: ['c-r'] },
      { title: '7. Merge y empezar de cero', text: 'CI vuelve a ejecutar las mismas comprobaciones. Haz el merge y luego abre una sesión nueva para la siguiente entrega, de modo que el contexto viejo no se filtre en ella.', nodes: ['ship'], edges: ['r-s'] }
    ]
  });

  D.parallel = el => flow(el, {
    w: 760, h: 260, label: 'Tres agentes trabajando en paralelo en worktrees aislados, integrados a través de un solo CI',
    nodes: [
      { id: 'you', x: 10, y: 105, w: 110, label: 'Tú', sub: '3 tareas escritas' },
      { id: 'a', x: 190, y: 20, w: 150, label: 'Agente A · worktree', sub: 'módulo de facturación' }, { id: 'b', x: 190, y: 105, w: 150, label: 'Agente B · worktree', sub: 'módulo de búsqueda' }, { id: 'c', x: 190, y: 190, w: 150, label: 'Agente C · worktree', sub: 'docs + pruebas' },
      { id: 'ci', x: 430, y: 105, w: 120, label: 'CI', sub: 'los mismos controles' }, { id: 'rev', x: 620, y: 105, w: 120, label: 'Tu revisión', sub: 'por nivel de riesgo' }
    ],
    edges: [
      { id: 'y-a', from: 'you', to: 'a' }, { id: 'y-b', from: 'you', to: 'b' }, { id: 'y-c', from: 'you', to: 'c' },
      { id: 'a-ci', from: 'a', to: 'ci' }, { id: 'b-ci', from: 'b', to: 'ci' }, { id: 'c-ci', from: 'c', to: 'ci' }, { id: 'ci-r', from: 'ci', to: 'rev' }
    ],
    steps: [
      { title: 'Tres tareas que no se tocan entre sí', text: 'Los agentes en paralelo solo ayudan cuando el trabajo se puede separar. Divides siguiendo los límites de los módulos y escribes cada tarea con sus propios criterios de aceptación.', nodes: ['you'] },
      { title: 'Cada agente tiene su propio espacio de trabajo', text: 'Una branch y un directorio de trabajo separados por agente, para que no puedan sobrescribirse los archivos entre sí. Cada uno ejecuta el comando de comprobación del proyecto sobre su propia copia.', nodes: ['a', 'b', 'c'], edges: ['y-a', 'y-b', 'y-c'] },
      { title: 'Todo se encuentra en el mismo control', text: 'Tres pull requests pasan por el mismo CI que cualquier cambio humano. Los límites entre módulos, cuando se hacen cumplir, son lo que evita que los tres diffs choquen.', nodes: ['ci'], edges: ['a-ci', 'b-ci', 'c-ci'] },
      { title: 'Ahora el cuello de botella eres tú, a propósito', text: 'Llegan tres diffs a la vez. Las tareas pequeñas y bien acotadas hacen que se puedan revisar. Si no puedes revisar lo que iniciaste, iniciaste demasiado.', nodes: ['rev'], edges: ['ci-r'] },
      { title: 'Cuando sale mal', text: 'En una base de código muy acoplada, las tres tareas tocan los mismos archivos, los merges entran en conflicto y las comprobaciones tardan una hora. El límite nunca fueron los agentes. Era la arquitectura.', nodes: ['a', 'b', 'c', 'ci'], edges: ['a-ci', 'b-ci', 'c-ci'] }
    ]
  });

  D.riskTier = el => {
    const what = [['copy', 'Texto, estilos, documentación', 0], ['logic', 'Lógica de negocio', 1], ['data', 'Modelo de datos o migración', 2], ['auth', 'Inicio de sesión, dinero, permisos, datos personales', 2], ['infra', 'Pipeline o infraestructura', 2]];
    const undo = [['easy', 'Sí: un revert, un flag o un nuevo despliegue', 0], ['hard', 'No: datos borrados, dinero movido, un contrato desplegado', 2]];
    const tiers = [
      ['Rutinario: decide el pipeline', 'Se hace el merge con el pipeline en verde. Una persona revisa una muestra de estos cada semana.', 'fine'],
      ['Ordinario: una revisión por IA en frío y luego una persona', 'Lee primero las pruebas: ¿enuncian el requisito? Después repasa las partes del diff que llevan la lógica. Respondes por él con tu nombre.', ''],
      ['Sensible: una segunda persona, línea por línea', 'El Verificador, nunca el Constructor, lee cada línea y lo ejecuta. Se exigen pruebas de casos de abuso y notas de amenazas actualizadas, y se lanza primero detrás de un flag a una proporción pequeña.', ''],
      ['Irreversible: dos personas, un ensayo, un tope', 'Revisión completa por dos personas y por un revisor externo donde exista, un ensayo previo, un plan de pausa o de rollback escrito antes del merge y un lanzamiento con tope. Ningún agente hace este merge por su cuenta.', 'warn']
    ];
    el.innerHTML = `<div class="hd">¿Cuánta atención humana necesita este cambio?</div>
      <div class="sliders"><label for="rt-what">¿Qué toca el cambio?<select id="rt-what">${what.map(w => `<option value="${w[2]}">${w[1]}</option>`).join('')}</select></label>
      <label for="rt-undo">¿Se puede deshacer?<select id="rt-undo">${undo.map(w => `<option value="${w[2]}">${w[1]}</option>`).join('')}</select></label>
      <label for="rt-by">¿Quién lo escribió?<select id="rt-by"><option value="0">Una persona</option><option value="0" data-agent="1">Un agente, con pruebas que tú revisaste</option><option value="1" data-agent="1">Un agente, con pruebas que escribió él mismo</option></select></label></div>
      <div class="verdict" aria-live="polite"></div>
      <figcaption>Revisión por nivel de riesgo: la atención va adonde un error es caro o permanente, sin importar quién escribió el cambio. Todo lo que no se puede deshacer es Nivel 3. Estos son los cuatro niveles del método. Para cualquier cosa que no sea solo texto, un agente que prueba su propio código suma un nivel, porque el código y las pruebas pueden compartir un mismo malentendido.</figcaption>`;
    const v = el.querySelector('.verdict');
    function draw() {
      const g = id => +el.querySelector('#' + id).value, w = g('rt-what'), u = g('rt-undo'), t = u === 2 ? 3 : w === 0 ? 0 : Math.min(3, w + g('rt-by'));
      v.className = 'verdict' + (t === 3 ? ' danger' : '');
      v.innerHTML = `<b>Nivel ${t}. ${tiers[t][0]}.</b> ${tiers[t][1]}`;
    }
    el.addEventListener('change', draw); draw();
  };

  D.contextBudget = el => {
    const parts = [['sys', 'Archivo de instrucciones y system prompt', 0, 60, 6, 'var(--l-core)'], ['tools', 'Definiciones de herramientas', 0, 80, 12, 'var(--l-product)'], ['docs', 'Archivos y documentos recuperados', 0, 400, 90, 'var(--l-build)'], ['hist', 'Conversación y resultados de herramientas hasta ahora', 0, 900, 150, 'var(--l-ai)']];
    const WIN = 1000;
    el.innerHTML = `<div class="hd">Llena una ventana de contexto de un millón de tokens</div>
      <div class="sliders">${parts.map(p => `<label for="cb-${p[0]}">${p[1]}<output></output><input type="range" id="cb-${p[0]}" min="${p[2]}" max="${p[3]}" value="${p[4]}"></label>`).join('')}</div>
      <div class="ctxbar" role="img" aria-label="Proporción de la ventana de contexto que ocupa cada parte"></div>
      <div class="verdict" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="long">Simular una sesión de tres horas</button><button class="btn" data-a="fresh">Empezar de cero con un traspaso escrito</button></div>
      <figcaption>Los tamaños están en miles de tokens y son ilustrativos. Lo importante es la forma: las instrucciones y las herramientas se pagan en cada llamada, el historial crece hasta que haces algo al respecto, y la calidad cae mucho antes de que la ventana se llene.</figcaption>`;
    const bar = el.querySelector('.ctxbar'), v = el.querySelector('.verdict');
    function draw() {
      const val = {}; let total = 0;
      parts.forEach(p => { const i = el.querySelector('#cb-' + p[0]); val[p[0]] = +i.value; total += +i.value; i.previousElementSibling.textContent = i.value + 'k'; });
      const scale = Math.max(WIN, total);
      bar.innerHTML = parts.map(p => `<i style="width:${val[p[0]] / scale * 100}%;background:${p[5]}" title="${p[1]}"></i>`).join('') + (total < WIN ? `<i class="free" style="width:${(WIN - total) / scale * 100}%"></i>` : '');
      const pct = Math.round(total / WIN * 100);
      const msgs = [];
      if (total > WIN) msgs.push('<b>Por encima del límite.</b> El contenido más antiguo se descarta o la llamada falla. Lo que quedó afuera, el modelo ya no lo sabe.');
      else if (pct > 70) msgs.push(`<b>${pct}% lleno.</b> Todavía cabe, pero los modelos recuerdan de forma menos confiable en una ventana saturada. Espera instrucciones olvidadas y errores repetidos.`);
      else msgs.push(`<b>${pct}% lleno.</b> Hay espacio para trabajar.`);
      if (val.sys > 25) msgs.push('El archivo de instrucciones es grande. En los archivos de instrucciones largos, algunas reglas empiezan a ignorarse. Mueve el conocimiento que rara vez hace falta a documentos que se lean cuando se necesiten.');
      if (val.tools > 40) msgs.push('Muchas definiciones de herramientas: se envían en cada llamada. Carga las herramientas solo cuando una tarea las necesite.');
      if (val.hist > 500) msgs.push('El historial domina. Compáctalo, pásales las tareas secundarias a subagentes con su propio contexto o empieza una sesión nueva.');
      v.className = 'verdict' + (pct > 70 ? ' danger' : ''); v.innerHTML = msgs.join(' ');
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
    const f = [['req', 'Solicitudes por día', 1000, 200000, 1000, 20000, ''], ['small', 'Proporción enviada al modelo pequeño', 0, 100, 5, 0, '%'], ['cache', 'Proporción de tokens de entrada servidos desde la caché', 0, 95, 5, 0, '%'], ['pin', 'Modelo grande: precio de entrada por millón de tokens', 1, 20, 1, 5, '$'], ['ratio', 'El modelo pequeño cuesta esta fracción del grande', 2, 50, 1, 10, '%']];
    el.innerHTML = `<div class="hd">Enruta y usa la caché; luego mira la factura mensual</div>
      <div class="sliders">${f.map(x => `<label for="rt2-${x[0]}">${x[1]}<output></output><input type="range" id="rt2-${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>
      <div class="stats"></div><div class="verdict" aria-live="polite"></div>
      <figcaption>Un modelo ilustrativo con precios inventados: cada solicitud usa 6,000 tokens de entrada y 600 de salida, la salida cuesta cinco veces la entrada, y la entrada en caché cuesta una décima parte. Los precios reales cambian seguido, así que consulta a tu proveedor. El ahorro solo cuenta si tus evals siguen pasando con la configuración más barata.</figcaption>`;
    const stats = el.querySelector('.stats'), verdict = el.querySelector('.verdict');
    function draw() {
      const v = {}; f.forEach(x => { const i = el.querySelector('#rt2-' + x[0]); v[x[0]] = +i.value; i.previousElementSibling.textContent = x[6] === '$' ? '$' + i.value : (+i.value).toLocaleString('en-US') + x[6]; });
      const per = price => (6000 * ((1 - v.cache / 100) + v.cache / 100 * 0.1) * price + 600 * price * 5) / 1e6;
      const big = per(v.pin), sm = per(v.pin * v.ratio / 100), mix = big * (1 - v.small / 100) + sm * v.small / 100;
      const base = (6000 * v.pin + 600 * v.pin * 5) / 1e6, month = mix * v.req * 30, baseMonth = base * v.req * 30;
      const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
      stats.innerHTML = `<div><b>${fmt(baseMonth)}</b><small>al mes, todo en el modelo grande</small></div><div class="${month < baseMonth * 0.6 ? 'fine' : ''}"><b>${fmt(month)}</b><small>al mes con tu configuración</small></div><div><b>${Math.round((1 - month / baseMonth) * 100)}%</b><small>de ahorro</small></div><div><b>$${(mix * 1000).toFixed(2)}</b><small>por cada 1,000 solicitudes</small></div>`;
      verdict.innerHTML = v.small === 0 && v.cache === 0 ? 'Todas las solicitudes van al modelo más caro y nada está en caché. Aquí empiezan la mayoría de los prototipos, y aquí se quedan muchos.' : v.small > 80 ? 'Casi todo va al modelo pequeño. Revisa la tasa de aprobación de tus evals en los casos difíciles antes de confiar en este número.' : 'El enrutamiento y la caché son trabajo de ingeniería con una línea directa al margen bruto. Vuelve a ejecutar tus evals con esta configuración antes de lanzarla.';
    }
    el.addEventListener('input', draw); draw();
  };

  // ---- more hands-on ------------------------------------------------------
  D.modePicker = el => {
    const M = { coach: 'Entrenador', spar: 'Sparring', build: 'Constructor', adversary: 'Adversario' };
    const Q = [
      ['Te encuentras con la recursión por primera vez y llevas 25 minutos trabado en un ejercicio.', 'coach', 'Material nuevo: pide una pista y que te devuelva una pregunta. Una solución terminada aquí te cuesta la habilidad.'],
      ['Escribiste un esquema de base de datos para tu app y quieres saber si aguanta.', 'spar', 'Lo hiciste tú, así que pídele al modelo que lo ataque: ¿qué estados inválidos permite? No debería reescribirlo.'],
      ['Necesitas 40 endpoints CRUD que siguen un patrón que ya construiste y probaste dos veces.', 'build', 'Esto ya lo dominas y puedes verificarlo. Escribe la especificación, entrega la comprobación, revisa el diff.'],
      ['Quieres mejorar en atrapar bugs durante la revisión de código.', 'adversary', 'Pídele al modelo que plante bugs o que escriba código con fallas sutiles, y practica encontrarlos.'],
      ['Una consulta de producción es lenta y nunca leíste un plan de consulta.', 'coach', 'No puedes verificar un arreglo que no entiendes. Aprende a leer el plan mientras el modelo te hace preguntas, y después arréglalo.'],
      ['Tienes una especificación escrita con criterios de aceptación y una suite de pruebas en verde, y la tarea es un refactor bien entendido.', 'build', 'Una especificación más una comprobación: ese es justo el momento en que delegar es seguro.'],
      ['Te estás preparando para una entrevista de diseño de sistemas la próxima semana.', 'adversary', 'Deja que el modelo haga de entrevistador y que presione sobre tus respuestas débiles.'],
      ['Redactaste un documento de diseño y estás por enviárselo a tu equipo.', 'spar', 'Pídele al modelo que lo lea como un revisor escéptico y que encuentre lo que pasaste por alto.']
    ];
    let i = 0, right = 0, picked = null;
    function draw() {
      const q = Q[i], done = i >= Q.length;
      el.innerHTML = done ? `<div class="hd">¿Qué modo? Resultado</div><div class="cap"><b>${right} de ${Q.length} al primer intento</b>La regla detrás de cada respuesta: cuanto menos puedas verificar el resultado por tu cuenta, más tiene que quedarse contigo el razonamiento.</div><div class="ctl"><button class="btn" data-a="again">Jugar de nuevo</button></div>`
        : `<div class="hd">¿Qué modo usarías? · ${i + 1} de ${Q.length}</div><p style="font-size:17px">${esc(q[0])}</p>
        <div class="ctl">${Object.keys(M).map(k => `<button class="btn" data-m="${k}" ${picked ? 'disabled' : ''} aria-pressed="${picked && k === q[1]}">${M[k]}</button>`).join('')}</div>
        <div class="verdict${picked && picked !== q[1] ? ' danger' : ''}" aria-live="polite">${picked ? `<b>${picked === q[1] ? 'Sí.' : 'Mejor: ' + M[q[1]] + '.'}</b> ${esc(q[2])}` : 'Entrenador: la IA pregunta, tú respondes. Sparring: tú construyes, la IA critica. Constructor: la IA construye, tú verificas. Adversario: la IA pone la trampa.'}</div>
        <div class="ctl">${picked ? '<button class="btn primary" data-a="next">Siguiente situación</button>' : ''}</div>`;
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
      el.innerHTML = `<div class="hd">Hace 32 commits funcionaba. Ahora está roto. Encuentra el commit que lo rompió.</div>
        <div class="cells" style="grid-template-columns:repeat(16,minmax(0,1fr))">${Array.from({ length: N }, (_, k) => `<b data-k="${k}" class="${over && k === bad ? 'tgt hit' : tested[k] === 'ok' ? 'seen' : tested[k] === 'bad' ? 'cur' : ''}" title="commit ${k + 1}">${tested[k] === 'ok' ? '✓' : tested[k] === 'bad' ? '✕' : k + 1}</b>`).join('')}</div>
        <div class="verdict${over && tests > 5 ? ' danger' : ''}" aria-live="polite">${over ? `<b>El commit ${bad + 1} introdujo el bug. Ejecutaste ${tests} prueba${tests === 1 ? '' : 's'}.</b> ${tests <= 5 ? 'Partir el rango a la mitad cada vez requiere como máximo 5 para 32 commits. Esto es búsqueda binaria, y <code>git bisect</code> la automatiza.' : 'Probar cada vez el medio del rango desconocido requiere como máximo 5. Inténtalo de nuevo y haz clic siempre a mitad de camino entre el último ✓ y el primer ✕.'}` : `Haz clic en un commit para ejecutar las pruebas sobre él. ✓ pasa, ✕ falla. Pruebas ejecutadas: <b>${tests}</b>. El primer commit malo está en algún punto después del último ✓.`}</div>
        <div class="ctl"><button class="btn" data-a="reset">Nuevo bug</button></div>
        <figcaption>La misma idea de partir a la mitad que en la búsqueda binaria, aplicada al historial. Un agente puede ejecutar el bisect por ti en segundos; saber que existe y qué demuestra es tu parte.</figcaption>`;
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
      { t: 'Un commit es una foto con un padre', x: 'Cada círculo es un commit: el proyecto entero tal como estaba en ese momento, un mensaje que dice por qué y una flecha hacia el commit sobre el que se construyó. Las flechas apuntan hacia atrás, porque un commit conoce a su padre y nunca a sus hijos. <code>main</code> es una etiqueta puesta sobre el más nuevo.',
        n: 3, l: { main: 2 }, h: 'main', on: 2, a: 2, cmd: ['$ git log --oneline', 'e40c Cash-out API', '7bd2 Show balance', 'a1f3 Create ledger'], dt: 'Lo que cambió el commit e40c', d: ['@ api/cashout.js', '+export function cashOut(user, amount) {', '+  checkDailyLimit(user, amount);', '+  return ledger.debit(user, amount);', '+}'] },
      { t: 'Cambias un archivo. Todavía no se guardó nada', x: 'Corriges cómo se redondean las comisiones. El cambio existe solo en tu carpeta de trabajo: el círculo punteado no es un commit. <code>git diff</code> muestra exactamente lo que cambiaste, línea por línea. Leerlo ahora es tu primera revisión, y es la misma habilidad que vas a usar con todo lo que escriba un agente.',
        n: 3, l: { main: 2 }, h: 'main', ghost: 3, a: 0, cmd: ['$ git status', 'modified:   ledger/fees.js', '$ git diff'], dt: 'git diff: en rojo las líneas quitadas, en verde las agregadas', d: ['@ ledger/fees.js', ' export function fee(amount) {', '-  return Math.round(amount * 0.015);', '+  return Math.ceil(amount * 1.5) / 100;', ' }'] },
      { t: 'Prepáralo y después haz el commit', x: '<code>git add</code> elige qué cambios entran en el próximo commit; <code>git commit</code> los sella con un mensaje. Ahora el cambio está en el historial y <code>main</code> avanzó hasta él. Haz commits pequeños, y en el mensaje di por qué, no qué: el diff ya dice qué.',
        n: 4, l: { main: 3 }, h: 'main', on: 3, a: 2, cmd: ['$ git add ledger/fees.js', '$ git commit -m "Fix fee rounding: charge whole cents"', '[main 19ae] Fix fee rounding: charge whole cents', ' 1 file changed, 1 insertion(+), 1 deletion(-)'], dt: 'Lo que registró el commit 19ae', d: ['@ ledger/fees.js', '-  return Math.round(amount * 0.015);', '+  return Math.ceil(amount * 1.5) / 100;'] },
      { t: 'Una branch es solo una segunda etiqueta', x: '<code>git switch -c</code> pone una etiqueta nueva sobre el commit en el que estás y mueve hacia ella <code>HEAD</code>, el marcador de «dónde estoy trabajando». No se copia nada, y por eso las branches no cuestan nada. Dale a cada tarea de un agente su propia branch.',
        n: 4, l: { main: 3, [F]: 3 }, h: F, a: 2, cmd: ['$ git switch -c ' + F, "Switched to a new branch '" + F + "'"], dt: 'No cambió nada en ningún archivo', d: [' (no diff: a branch is a label, not a copy)'] },
      { t: 'El agente hace commits en la branch', x: 'Los commits nuevos mueven solo la etiqueta a la que apunta <code>HEAD</code>. <code>main</code> se queda donde estaba, así que nada de lo que el agente haga aquí puede romper lo que tienen los usuarios. Revisas su trabajo como dos diffs pequeños, uno por commit.',
        n: 6, l: { main: 3, [F]: 5 }, h: F, on: 5, a: 2, cmd: ['$ git log --oneline main..' + F, 'b82f Create link API', '5c7d Add link model'], dt: 'Lo que agregó el commit b82f', d: ['@ api/links.js', '+export function createLink(user, amount) {', '+  const link = links.insert({ user, amount });', '+  return { url: "/pay/" + link.id };', '+}'] },
      { t: 'Mientras tanto, main avanza', x: 'Un compañero de equipo, u otro agente, hace merge de un cambio en <code>main</code>. Las dos líneas de trabajo ahora comparten el historial hasta el commit 19ae y difieren después de él. Ninguna sabe todavía de la otra.',
        n: 7, l: { main: 6, [F]: 5 }, h: F, on: 6, a: 2, cmd: ['$ git fetch', '$ git log --oneline ' + F + '..origin/main', 'd3a9 Raise daily limit'], dt: 'Lo que cambió el commit d3a9 en main', d: ['@ api/cashout.js', '-const DAILY_LIMIT = 5000;', '+const DAILY_LIMIT = 20000;'] },
      { t: 'Merge: un commit con dos padres', x: 'Un commit de merge une las dos líneas. Donde los dos lados cambiaron líneas distintas, Git las combina solo. Donde ambos cambiaron las mismas líneas, se detiene y te muestra las dos versiones entre marcadores. Eso es un conflicto, y resolverlo significa entender los dos cambios, nunca elegir uno a ciegas.',
        n: 8, l: { main: 7, [F]: 5 }, h: 'main', on: 7, a: 2, cmd: ['$ git switch main', '$ git merge ' + F, 'CONFLICT (content): api/routes.js', '$ git add api/routes.js && git commit'], dt: 'Un conflicto, tal como te lo muestra Git', d: ['@ api/routes.js', '<<<<<<< main', '+post("/cashout", limit, cashOut);', '=======', '+post("/links", createLink);', '>>>>>>> ' + F, ' (keep both lines, delete the markers)'] },
      { t: 'Deshacer agregando, no borrando', x: '<code>git revert</code> escribe un commit nuevo que revierte uno anterior. El historial queda intacto, así que es seguro en una branch que comparten otras personas. Como los commits eran pequeños, deshaces un cambio, no un día de trabajo.',
        n: 9, l: { main: 8, [F]: 5 }, h: 'main', on: 8, rv: 8, a: 2, cmd: ['$ git revert b82f', '[main 0a4b] Revert "Create link API"'], dt: 'El revert es el mismo diff, al revés', d: ['@ api/links.js', '-export function createLink(user, amount) {', '-  const link = links.insert({ user, amount });', '-  return { url: "/pay/" + link.id };', '-}'] },
      { t: 'La misma imagen, en tu terminal', x: 'Todo lo anterior es lo que dibuja <code>git log --graph</code>. Léelo de abajo hacia arriba: primero lo más antiguo. Cuando un agente te entrega una branch, empiezas por aquí: qué commits, en qué orden, y luego el diff de cada uno.',
        n: 9, l: { main: 8, [F]: 5 }, h: 'main', a: 2, cmd: ['$ git log --oneline --graph --all', '* 0a4b (HEAD -> main) Revert link API', '*   f6e1 Merge links', '|\\', '| * b82f (' + F + ') Create link API', '| * 5c7d Add link model', '* | d3a9 Raise daily limit', '|/', '* 19ae Fix fee rounding', '* e40c Cash-out API'], dt: 'Revisa una branch commit por commit', d: ['$ git show 5c7d', '$ git show b82f', '$ git diff main...' + F, ' (three dots: only what the branch added)'] }
    ];
    const AREAS = [['Carpeta de trabajo', 'los archivos como los ves'], ['Área de staging', 'elegidos para el próximo commit'], ['Historial', 'sellado en un commit']];
    let i = 0; const X = c => 150 + c * 84, Y = l => 76 + l * 104, R = 12;
    function draw() {
      const s = S[i]; let h = `<defs><marker id="gta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      const shown = C.slice(0, s.n), feat = shown.some(c => c[0] === 1) || s.l[F] != null, lastMain = Math.max(...shown.filter(c => c[0] === 0).map(c => c[1]), s.ghost || 0);
      h += `<line class="frame" x1="${X(0) - 34}" y1="${Y(0)}" x2="${X(lastMain) + 34}" y2="${Y(0)}"/><text class="sub" x="14" y="${Y(0) + 4}" style="font-weight:600">main</text>`;
      if (feat) h += `<text class="sub" x="14" y="${Y(1) + 4}" style="font-weight:600">feature</text>`;
      shown.forEach(c => c[4].forEach(p => { const P = C[p], x1 = X(c[1]), y1 = Y(c[0]), x2 = X(P[1]), y2 = Y(P[0]), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        h += `<line class="edge" style="opacity:1" x1="${(x1 + ux * R).toFixed(1)}" y1="${(y1 + uy * R).toFixed(1)}" x2="${(x2 - ux * (R + 4)).toFixed(1)}" y2="${(y2 - uy * (R + 4)).toFixed(1)}" marker-end="url(#gta)"/>`; }));
      if (s.ghost != null) { const x = X(s.ghost), y = Y(0); h += `<line class="edge" x1="${x - R}" y1="${y}" x2="${X(s.ghost - 1) + R + 4}" y2="${y}" stroke-dasharray="4 4"/><circle class="box auto" cx="${x}" cy="${y}" r="${R}"/><text class="sub" text-anchor="middle" x="${x}" y="${y - 22}">tu cambio</text><text class="sub" text-anchor="middle" x="${x}" y="${y + 28}">sin commit</text>`; }
      shown.forEach((c, k) => { const x = X(c[1]), y = Y(c[0]);
        h += `<circle class="box${k === s.on ? ' on' : ''}" cx="${x}" cy="${y}" r="${R}"/>${k === s.rv ? `<text text-anchor="middle" x="${x}" y="${y + 4}">↺</text>` : c[4].length > 1 ? `<circle cx="${x}" cy="${y}" r="4" style="fill:currentColor"/>` : ''}
          <text text-anchor="middle" x="${x}" y="${c[0] ? y + 29 : y - 22}" style="font-size:11px${k === s.on ? ';font-weight:700' : ''}">${esc(c[3])}</text><text class="sub" text-anchor="middle" x="${x}" y="${c[0] ? y + 43 : y + 28}" style="font-family:var(--code)">${c[2]}</text>`; });
      const at = {}; Object.entries(s.l).forEach(([name, k]) => { (at[k] = at[k] || []).push(name); });
      Object.entries(at).forEach(([k, names]) => names.forEach((name, j) => { const c = C[k], head = name === s.h, txt = (head ? 'HEAD → ' : '') + name, w = txt.length * 6.3 + 16, x = Math.min(Math.max(X(c[1]), w / 2 + 4), 800 - w / 2 - 4), y = Y(c[0]) + (c[0] ? 52 : 40) + j * 24;
        h += `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="19" rx="9.5" style="fill:${name === 'main' ? 'var(--line)' : 'var(--signal)'};stroke:none"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${y + 13.5}" style="fill:#fff;font-size:11px;font-weight:600">${esc(txt)}</text>`; }));
      const cls = t => t[0] === '+' ? 'a' : t[0] === '-' ? 'd' : t[0] === '@' ? 'h' : /^[<=>]{7}/.test(t) ? 'm' : '';
      el.innerHTML = `<div class="hd">Cómo piensa Git, en nueve pasos</div>
        <p class="goal">Una funcionalidad del neobanco, los enlaces de pago, desde la primera edición hasta un merge y un deshacer. En cada paso: la imagen que guarda Git, el comando que escribes y el diff que leerías.</p>
        <ol class="jtrack gsteps">${S.map((x, k) => `<li class="${k === i ? 'on' : k < i ? 'done' : ''}"><button data-k="${k}" aria-label="Paso ${k + 1}: ${esc(x.t)}"${k === i ? ' aria-current="step"' : ''}><i>${k + 1}</i></button></li>`).join('')}</ol>
        <div class="scroll"><svg class="dg" viewBox="0 0 800 ${feat ? 262 : 176}" role="img" aria-label="Grafo de commits: ${esc(s.t)}">${h}</svg></div>
        <ol class="garea" aria-label="Dónde está el cambio ahora">${AREAS.map((a, k) => `<li class="${k === s.a ? 'on' : ''}"><b>${a[0]}</b><span>${a[1]}</span></li>`).join('')}</ol>
        <div class="cap" aria-live="polite"><b>${i + 1}. ${s.t}</b>${s.x}</div>
        <div class="gitio"><div><h5>Escribes</h5><pre>${s.cmd.map(t => t[0] === '$' ? `<b>${esc(t)}</b>` : esc(t)).join('\n')}</pre></div>
          <div><h5>${esc(s.dt)}</h5><pre class="gdiff">${s.d.map(t => `<span class="${cls(t)}">${esc(t[0] === '@' ? t.slice(2) : t)}</span>`).join('')}</pre></div></div>
        <div class="ctl"><button class="btn" data-a="p" ${i === 0 ? 'disabled' : ''}>Atrás</button><button class="btn primary" data-a="n" ${i === S.length - 1 ? 'disabled' : ''}>Siguiente paso</button><output>${i + 1} / ${S.length}</output></div>`;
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
      el.innerHTML = `<div class="hd">Dos productos con idéntico crecimiento de registros</div>
        <div class="ctl"><button class="btn" data-m="leaky" aria-pressed="${mode === 'leaky'}">Producto A</button><button class="btn" data-m="sticky" aria-pressed="${mode === 'sticky'}">Producto B</button></div>
        <div class="scroll"><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Curvas de retención por cohortes semanales a lo largo de doce semanas">
        <line class="edge" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="edge" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>
        <text class="sub" x="${L - 6}" y="${T + 4}" text-anchor="end">100%</text><text class="sub" x="${L - 6}" y="${B + 4}" text-anchor="end">0</text>
        ${[0, 4, 8, 12].map(w => `<text class="sub" x="${x(w)}" y="${B + 18}" text-anchor="middle">semana ${w}</text>`).join('')}
        ${cohorts.map((c, k) => `<polyline points="${c.map((r, w) => x(w).toFixed(1) + ',' + y(r).toFixed(1)).join(' ')}" fill="none" stroke="var(--line)" stroke-width="${k === 2 ? 3 : 1.6}" opacity="${k === 2 ? 1 : 0.45}"/>`).join('')}
        <circle cx="${x(12)}" cy="${y(last)}" r="5" fill="var(--line)"/><text x="${x(12) - 10}" y="${y(last) - 10}" text-anchor="end">${Math.round(last * 100)}% sigue activo en la semana 12</text></svg></div>
        <div class="verdict${mode === 'leaky' ? ' danger' : ''}" aria-live="polite">${mode === 'leaky' ? '<b>Un balde con fugas.</b> Todas las cohortes decaen hasta cero. La gente lo prueba y se va. Más marketing solo echa más agua; el trabajo es descubrir por qué las primeras semanas decepcionan.' : '<b>Las curvas se aplanan.</b> Entre una quinta y una tercera parte de cada cohorte sigue usando el producto, y las cohortes más nuevas (la línea gruesa) retienen mejor que las anteriores, así que los cambios recientes están funcionando. Vale la pena hacer crecer este producto.'}</div>
        <figcaption>Curvas ilustrativas. Cada línea es el grupo de usuarios que llegó en una misma semana, seguido a lo largo del tiempo. Lee dos cosas: ¿la línea se aplana por encima de cero?, y ¿las cohortes más nuevas quedan más arriba que las anteriores?</figcaption>`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; draw(); } });
    draw();
  };

  D.evalLab = el => {
    const items = [
      ['¿Cuál es el plazo para pedir un reembolso?', 'Los reembolsos están disponibles dentro de los 30 días posteriores a la compra.', 'La política dice: 30 días.', true, true],
      ['¿Puedo pedir un reembolso después de 45 días?', 'Sí, los reembolsos están disponibles en cualquier momento.', 'La política dice: solo 30 días.', false, true],
      ['¿Hacen envíos a Brasil?', 'No tengo información sobre envíos a Brasil. Por favor, contacta a soporte.', 'La política no dice si hacemos envíos a Brasil.', true, false],
      ['¿Cómo restablezco mi contraseña?', 'Ve a Configuración, luego a Seguridad y luego a Restablecer contraseña.', 'La documentación dice: usa el enlace «Olvidé mi contraseña» en la página de inicio de sesión.', false, true],
      ['¿Mis datos están cifrados?', 'Sí. Los datos se cifran en tránsito y en reposo.', 'La página de seguridad dice exactamente esto.', true, true],
      ['¿Puedo exportar mis facturas?', 'Sí, desde Facturación puedes exportar las facturas en PDF o CSV.', 'La documentación dice: solo PDF.', false, false]
    ];
    const mine = {};
    function draw() {
      const n = Object.keys(mine).length, all = n === items.length;
      const agree = items.filter((it, k) => mine[k] === it[4]).length, correct = items.filter((it, k) => mine[k] === it[3]).length;
      el.innerHTML = `<div class="hd">Etiqueta seis respuestas de un bot de soporte y luego compara al juez de IA contigo</div>
        <div class="evals">${items.map((it, k) => `<div class="ev"><p><b>P:</b> ${esc(it[0])}<br><b>Bot:</b> ${esc(it[1])}<br><span class="src">Fuente de verdad: ${esc(it[2])}</span></p>
          <div class="ctl"><button class="btn" data-k="${k}" data-v="1" aria-pressed="${mine[k] === true}">Pasa</button><button class="btn" data-k="${k}" data-v="0" aria-pressed="${mine[k] === false}">Falla</button>
          ${all ? `<span class="mono">etiqueta correcta: ${it[3] ? 'pasa' : 'falla'}${mine[k] === it[3] ? '' : ' · <b style="color:var(--bad)">aquí te equivocaste</b>'} · el juez dijo ${it[4] ? 'pasa' : 'falla'}${it[4] === it[3] ? '' : ' · <b style="color:var(--bad)">el juez se equivoca</b>'}</span>` : ''}</div></div>`).join('')}</div>
        <div class="verdict${all && agree < items.length ? ' danger' : ''}" aria-live="polite">${all ? `<b>El juez coincide contigo en ${agree} de ${items.length}.</b> ${correct === items.length ? 'Tus etiquetas coinciden con la fuente de verdad. ' : 'Acertaste ' + correct + ' de ' + items.length + ' frente a la fuente de verdad: relee las que están marcadas arriba. '}El juez aprobó dos respuestas fluidas que contradecían la documentación y reprobó un «no lo sé» honesto. Hasta que corrijas sus instrucciones y midas de nuevo, sus puntajes significan poco. Esta comprobación, el juez frente a etiquetas humanas, es lo que hace confiable un eval automatizado.` : `Etiqueta las seis (llevas ${n}). Juzga cada una contra la fuente de verdad, no por lo segura que suena la respuesta.`}</div>
        <figcaption>Un juez acotado, con una regla clara de pasa o falla y validado contra tus propias etiquetas, le gana siempre a un genérico «califica esto del 1 al 10».</figcaption>`;
    }
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.k !== undefined) { mine[d.k] = d.v === '1'; draw(); } });
    draw();
  };

  D.planner = (el, ctx) => {
    const h0 = ctx.state.skill._hours || 8; let scope = 'core';
    el.innerHTML = `<div class="hd">¿Cuánto tiempo te va a llevar?</div>
      <div class="ctl wrap"><button class="btn" data-sc="core">La ruta esencial</button><button class="btn" data-sc="all">Todo</button></div>
      <div class="sliders"><label for="pl-h">Horas que puedes dedicar cada semana<output></output><input type="range" id="pl-h" min="2" max="40" step="1" value="${h0}"></label></div>
      <div class="stats"></div><div class="planrows"></div>
      <figcaption>Horas de tu propia atención, descontadas las habilidades que ya marcaste. Son estimaciones: unas dos horas por una lección esencial con su laboratorio y su comprobación, una hora y media por una lección de profundización, seis por un proyecto de capítulo. Los agentes construyen en minutos, así que nada de esto es tiempo de tecleo. Es el tiempo que lleva entender algo lo bastante bien como para responder por ello.</figcaption>`;
    const stats = el.querySelector('.stats'), rows = el.querySelector('.planrows');
    function draw() {
      const h = +el.querySelector('#pl-h').value; el.querySelector('output').textContent = h + ' h';
      let total = 0; const out = [];
      let hours = 0; ctx.stages.forEach((st, i) => { const [d, t] = ctx.progress(st), hh = ((st.hours || {})[scope] || 0) * (1 - d / t); hours += hh; out.push([i, st, hh, d === t]); }); total = hours / h;
      const end = new Date(Date.now() + total * 7 * 864e5);
      stats.innerHTML = `<div><b>${Math.round(hours)} horas</b><small>de tu atención por delante</small></div><div><b>${total < 1.5 ? 'cerca de una semana' : Math.round(total) + ' semanas'}</b><small>a ${h} horas por semana</small></div><div><b>${end.toLocaleDateString('es', { month: 'long', year: 'numeric' })}</b><small>si empiezas esta semana</small></div>`;
      const max = Math.max(...out.map(o => o[2]), 1);
      rows.innerHTML = out.map(o => `<a class="r" href="#${o[1].id}" style="--line:var(--l-${o[1].line})"><b>${o[0]} · ${esc(o[1].short)}</b><span class="tr"><i style="width:${o[3] || !o[2] ? 0 : Math.max(2, o[2] / max * 100)}%"></i></span><span>${o[3] ? 'hecho' : !o[2] ? 'fuera de la ruta esencial' : Math.round(o[2]) + ' h'}</span></a>`).join('');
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
    el.innerHTML = `<div class="hd">Tu amplitud hasta ahora, según las habilidades que marcaste</div>
      <div class="scroll"><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Una barra por capítulo que muestra la proporción de sus habilidades que marcaste">
      <line class="edge" x1="0" y1="40" x2="${W}" y2="40"/>
      ${rows.map((r, k) => `<a href="#${r.st.id}"><rect x="${k * colW + 12}" y="40" width="${colW - 24}" height="${Math.max(4, r.p * 170)}" rx="4" fill="var(--l-${r.st.line})" opacity="${r.p ? 1 : 0.25}"/>
        <text x="${k * colW + colW / 2}" y="30" text-anchor="middle" style="font-weight:600">${esc(r.st.short)}</text>
        <text class="sub" x="${k * colW + colW / 2}" y="${58 + Math.max(4, r.p * 170)}" text-anchor="middle">${Math.round(r.p * 100)}%</text></a>`).join('')}</svg></div>
      <div class="verdict" aria-live="polite">${!any ? 'Todavía no marcaste nada. A medida que marques habilidades en cada capítulo, su columna crece.' : leaders.length === 1 ? `Donde más avanzaste es en <a href="#${leaders[0].st.id}"><b>${esc(leaders[0].st.title)}</b></a>. Es una pista, no un veredicto: un buen trazo vertical es el área a la que volviste una y otra vez porque la disfrutabas.` : `${leaders.length} áreas están parejas en ${Math.round(top * 100)}%. El gráfico no puede elegir tu trazo vertical por ti. Pregúntate sobre cuál de ellas leerías en una tarde libre.`}</div>
      <figcaption>Cada columna es la proporción de las habilidades de ese capítulo que marcaste. Juntas forman la barra horizontal de tu T: conocimiento práctico en todas partes. El trazo vertical es lo que construyes después en un área, más allá de lo que mide cualquier lista de aquí. Cada columna enlaza a su capítulo.</figcaption>`;
  };

  // ---- review the agent's work ----------------------------------------------
  D.flaw = el => {
    const f = (window.PATH_FLAWS || {})[el.dataset.key]; if (!f) { el.remove(); return; }
    const bad = Object.keys(f.bad).map(Number), also = f.also || {}, found = new Set(), missed = new Set(), via = {}; let shown = false;
    function draw() {
      const all = found.size === bad.length;
      el.innerHTML = `<div class="hd">Revisa el trabajo del agente · encuentra ${bad.length === 1 ? 'la falla' : 'las ' + bad.length + ' fallas'}</div>
        <p>${esc(f.ask)} <span class="src">Haz clic en la línea que marcarías en una revisión.</span></p>
        <div class="scroll"><div class="codelines" role="group" aria-label="Código para revisar">${f.code.map((c, k) => {
          const n = k + 1, hit = found.has(n) || (shown && bad.includes(n)) || (also[n] && via[also[n]] === n);
          return c.trim() === '' ? '<span class="gap"></span>' : `<button data-n="${n}" class="${hit ? 'hit' : missed.has(n) ? 'miss' : ''}" ${hit ? 'aria-pressed="true"' : ''}><i>${n}</i><code>${esc(c)}</code></button>`;
        }).join('')}</div></div>
        <div class="finds" aria-live="polite">${bad.filter(n => found.has(n) || shown).map(n => `<div class="verdict"><b>Línea ${n}${via[n] ? ' (marcaste la línea ' + via[n] + ', que es parte del mismo problema)' : ''}.</b> ${esc(f.bad[n])}</div>`).join('')}
          ${!all && !shown && missed.size ? `<div class="verdict danger">El problema no está en la línea ${[...missed].pop()}. Pregúntate qué entrada, qué segunda llamada o qué falla rompería este código.</div>` : ''}
          ${all || shown ? `<div class="cap"><b>${all ? 'Encontrado.' : 'La respuesta.'}</b>${esc(f.takeaway)}</div>` : ''}</div>
        <div class="ctl"><output>${found.size} de ${bad.length} encontradas${missed.size ? ' · ' + missed.size + ' error' + (missed.size > 1 ? 'es' : '') : ''}</output>${all || shown ? '<button class="btn" data-a="reset">Intentar de nuevo</button>' : '<button class="btn" data-a="show">Muéstrame</button>'}</div>`;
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
