// Shell: routing, rendering, progress, sync and the tutor.
(function () {
  const { overview, stages } = window.PATH, DEMOS = window.PATH_DEMOS, LABS = window.PATH_LABS || {}, VIS = window.PATH_VIS || {};
  const FLAWS = window.PATH_FLAWS || {}, T = window.PATH_THREAD || { STOPS: {}, LOOP: [], PARTS: [] };
  const MODES = { coach: ['Entrenador', 'la IA pregunta, tú respondes'], spar: ['Sparring', 'tú construyes, la IA critica'], build: ['Constructor', 'la IA construye a partir de tu especificación, tú verificas'], adversary: ['Adversario', 'la IA pone la trampa, tú la encuentras'] };
  const KEY = 'engineer-route.v1';
  const state = { v: 1, done: {}, quiz: {}, skill: {} };
  const $ = (s, r = document) => r.querySelector(s);
  // Diagrams are styled by the stylesheet. Copy the essentials onto the elements too, so they
  // stay legible where the stylesheet is dropped (reader modes, copy and paste, feed readers).
  const rgb = c => { const m = (c || '').match(/-?[\d.]+/g); if (!m) return null; const v = m.slice(0, 3).map(Number); return /^color\(/.test(c) ? v.map(x => x * 255) : v; };
  const grey = c => { const v = rgb(c); return !v || Math.max(...v) - Math.min(...v) < 30; };
  function hardenSvg(svg) {
    const els = [...svg.querySelectorAll('rect,circle,ellipse,path,line,polyline,polygon,text')];
    const want = els.map(n => {
      const cs = getComputedStyle(n), text = n.tagName === 'text', o = {};
      if (text) { o.fill = grey(cs.fill) ? 'currentColor' : cs.fill; o['font-size'] = cs.fontSize; }
      else {
        const noStroke = cs.stroke === 'none';
        o.fill = cs.fill === 'none' ? 'none' : grey(cs.fill) ? (noStroke ? 'currentColor' : 'none') : cs.fill;
        o.stroke = noStroke ? 'none' : grey(cs.stroke) ? 'currentColor' : cs.stroke;
        o['stroke-width'] = cs.strokeWidth;
      }
      return [cs.fill, cs.stroke, o];
    });
    els.forEach((n, k) => { const o = want[k][2]; for (const a in o) if (!n.hasAttribute(a)) { n.setAttribute(a, o[a]); n.dataset.h = (n.dataset.h || '') + a + ' '; } if (n.tagName === 'text') n.style.fontSize = o['font-size']; });
    // An attribute must never change what the stylesheet draws: undo any that did.
    els.forEach((n, k) => { if (!n.dataset.h) return; const cs = getComputedStyle(n); if (cs.fill !== want[k][0] || cs.stroke !== want[k][1]) n.dataset.h.trim().split(' ').forEach(a => { if (a !== 'font-size') n.removeAttribute(a); }); });
  }
  let hardenT = 0;
  function harden(root) { try { root.querySelectorAll('svg').forEach(hardenSvg); } catch (e) { /* cosmetic only */ } }
  if (window.MutationObserver) new MutationObserver(() => { clearTimeout(hardenT); hardenT = setTimeout(() => harden(document.getElementById('view')), 120); }).observe(document.documentElement, { childList: true, subtree: true });

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let curLesson = null, cleanups = [], remoteDoc = null, saveTimer = null, current = null, tutorSend = null, pendingJump = null;

  // ---------------------------------------------------------------- state
  function merge(s) {
    if (!s || typeof s !== 'object') return;
    ['done', 'quiz', 'skill'].forEach(k => { if (s[k] && typeof s[k] === 'object') Object.assign(state[k], s[k]); });
    if (s.track === 'core' || s.track === 'all') state.track = s.track;
  }
  function loadLocal() { try { merge(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* storage unavailable */ } }
  function setSync(t) { const el = $('#sync'); if (el) el.textContent = t; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      if (!remoteDoc) return;
      try { await remoteDoc.set({ v: 1, done: state.done, quiz: state.quiz, skill: state.skill }); setSync('Progreso guardado en tu cuenta'); }
      catch (e) { setSync('Guardado solo en este navegador'); }
    }, 900);
  }
  async function initRemote() {
    if (!window.claude || !window.claude.use) return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc('data/users/' + id + '/progress');
      const snap = await doc.get();
      if (snap.exists) { merge(snap.data()); route(true); }
      remoteDoc = doc; setSync('El progreso se sincroniza con tu cuenta');
    } catch (e) { /* stay local */ }
  }

  // ------------------------------------------------------------- progress
  const key = (st, id) => st.id + '/' + id;
  const stageProgress = st => { const d = st.checklist.filter(c => state.done[key(st, c[0])]).length; return [d, st.checklist.length]; };
  function paintRail() {
    let D = 0, T = 0;
    stages.forEach((st, i) => {
      const [d, t] = stageProgress(st); D += d; T += t;
      const a = $(`.stop[data-id="${st.id}"]`); if (!a) return;
      const r = $('.roundel', a); r.style.setProperty('--p', Math.round(d / t * 100)); r.classList.toggle('full', d === t);
      $('small', a).textContent = `${d}/${t}`; a.setAttribute('aria-label', `Capítulo ${i}: ${st.title}. ${d} de ${t} habilidades marcadas.`);
      a.toggleAttribute('aria-current', false); if (current === st.id) a.setAttribute('aria-current', 'page');
    });
    { const cp = $('.stop[data-id="path"] small'); if (cp) cp.textContent = `${coreKeys().filter(labDone).length}/${coreKeys().length}`; }
    ['map', 'method', 'agents', 'estimate', 'path', 'tests', 'glossary'].forEach(x => { const h = $(`.stop[data-id="${x}"]`); if (h) { h.removeAttribute('aria-current'); if (current === x) h.setAttribute('aria-current', 'page'); } });
    const sc = $('#std-score'), M = window.PATH_METHOD;
    if (sc && M) { const n = M.RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length; $('b', sc).textContent = `${n} de ${M.RULES.length} reglas cumplidas`; }
    $('#overall-bar').style.width = (T ? D / T * 100 : 0) + '%';
    $('#overall-text').textContent = `${D} de ${T} habilidades marcadas`;
    const labKeys = Object.keys(LABS), labsDone = labKeys.filter(k => state.done['lab/' + k]).length;
    $('#labs-text').textContent = `${labsDone} de ${labKeys.length} laboratorios con IA hechos`;
  }
  const RAIL_IC = {"estimate":"<path d=\"M4 16V9M10 16V4M16 16v-5\"/><path d=\"M3 16.5h14\"/>","map":"<circle cx=\"10\" cy=\"10\" r=\"6.5\"/><circle cx=\"10\" cy=\"10\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/>","method":"<circle cx=\"7.5\" cy=\"10\" r=\"4.5\"/><circle cx=\"12.5\" cy=\"10\" r=\"4.5\"/>","agents":"<circle cx=\"10\" cy=\"4.5\" r=\"2\"/><circle cx=\"4.5\" cy=\"15\" r=\"2\"/><circle cx=\"15.5\" cy=\"15\" r=\"2\"/><path d=\"M9 6.3L5.5 13.2M11 6.3l3.5 6.9M6.5 15h7\"/>","path":"<path d=\"M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5\"/>","tests":"<path d=\"M4 10.5l4 4 8-9\"/>","glossary":"<path d=\"M4 15l3.5-10L11 15M5.2 11.8h4.6\"/><circle cx=\"14.5\" cy=\"12.5\" r=\"2.5\"/><path d=\"M17 10v5\"/>"};
  const RAIL_STD = [['map', 'Visión general', '#1D1D1F'], ['method', 'El método', '#D93F24'], ['agents', 'Agentes en acción', '#7B4BD6'], ['estimate', 'Estimar un proyecto', '#A86200'], ['tests', 'Pruebas de campo', '#1E7F5C'], ['path', 'La ruta esencial', '#1F5FBF'], ['glossary', 'Glosario', '#8E8E93']];
  function buildRail() {
    const row = ([id, label, col]) => `<li><a class="stop" data-id="${id}" href="#${id}"><span class="ic" style="background:${col}"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RAIL_IC[id]}</svg></span><b>${label}</b><small></small></a></li>`;
    $('#stops').innerHTML = `<li class="rail-h">El estándar</li>` + RAIL_STD.slice(0, 5).map(row).join('') + `<li class="rail-h">Apréndelo</li>` + RAIL_STD.slice(5).map(row).join('') + `<li class="rail-h">Plan de estudios</li>` +
      stages.map((st, i) => `<li><a class="stop" data-id="${st.id}" href="#${st.id}" style="--line:var(--l-${st.line})" title="Capítulo ${i}: ${esc(st.title)}"><span class="roundel"><b>${i}</b></span><b>${esc(st.short || st.title)}</b><small></small></a></li>`).join('');
  }

  // ------------------------------------------------------------- overview
  // the language switch: the same page and section, in another language
  function buildLangs() {
    if (window.claude) return;   // a Claude artifact serves one language
    const L = (document.documentElement.lang || 'en').slice(0, 2), up = L === 'en' ? '' : '../', LG = [['en', 'English', up + 'index.html'], ['es', 'Español', up + 'es/index.html'], ['zh', '中文', up + 'zh/index.html']];
    const on = ((document.querySelector('meta[name=tandem-langs]') || {}).content || 'en').split(' '), anchor = $('.rail-search'); if (!anchor || $('#langs') || on.length < 2) return;
    anchor.insertAdjacentHTML('afterend', '<div class="langs" id="langs" role="group" aria-label="Language">' + LG.map(x => '<a href="' + x[2] + '" data-lang="' + x[0] + '" lang="' + x[0] + '"' + (x[0] === L ? ' aria-current="true"' : '') + '>' + x[1] + '</a>').filter((x, k) => on.includes(LG[k][0])).join('') + '</div>');
    $('#langs').addEventListener('click', e => { const a = e.target.closest('[data-lang]'); if (!a) return; e.preventDefault(); e.stopPropagation(); if (a.getAttribute('aria-current')) return; location.href = a.getAttribute('href') + location.hash; });
  }
  function routeMapSvg() {
    const n = stages.length, perRow = Math.ceil(n / 2), W = 900, gap = (W - 140) / (perRow - 1);
    // first row runs left to right, second row comes back right to left under it
    const pos = stages.map((_, i) => i < perRow ? [70 + i * gap, 70] : [W - 70 - (i - perRow) * gap, 210]);
    let h = '';
    for (let i = 0; i < n - 1; i++) {
      const [x1, y1] = pos[i], [x2, y2] = pos[i + 1], c = `var(--l-${stages[i + 1].line})`;
      h += y1 === y2 ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`
        : `<path d="M${x1} ${y1} C ${x1 + 90} ${y1}, ${x2 + 90} ${y2}, ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;
    }
    stages.forEach((st, i) => {
      const [x, y] = pos[i], [d, t] = stageProgress(st), full = d === t;
      h += `<a href="#${st.id}" aria-label="Capítulo ${i}: ${esc(st.title)}, ${d} de ${t} hechas"><circle cx="${x}" cy="${y}" r="17" fill="${full ? `var(--l-${st.line})` : 'var(--surface)'}" stroke="var(--l-${st.line})" stroke-width="5"/>
        <text class="code" x="${x}" y="${y + 4}" text-anchor="middle" ${full ? 'style="fill:var(--surface)"' : ''}>${i}</text>
        <text x="${x}" y="${y + 42}" text-anchor="middle" font-size="13.5" font-weight="600">${esc(st.short)}</text>
        <text x="${x}" y="${y + 59}" text-anchor="middle" font-size="11" style="fill:var(--muted)">${esc(st.time.split(',')[0])}</text></a>`;
    });
    return `<svg viewBox="0 0 ${W} 290" role="img" aria-label="Mapa del plan de estudios con ${n} capítulos, desde aprender a aprender hasta el proyecto final">${h}</svg>`;
  }
  function nextStep() {
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i], todo = st.checklist.find(c => !state.done[key(st, c[0])]);
      if (todo) return { st, i, todo: todo[1], started: stages.some(x => stageProgress(x)[0] > 0) };
    }
    return null;
  }
  function renderGlossary() {
    const G = window.PATH_GLOSSARY || [];
    return `<div class="col" style="--line:var(--signal)"><header class="st-head"><div class="meta"><span class="pill solid">Referencia</span><span class="pill">${G.length} términos</span></div>
      <h1>Glosario</h1><p class="lede">Las palabras que usa este estándar, en lenguaje llano, con el capítulo donde se enseña cada una.</p>
      <div class="ctl"><label for="gl-q">Filtrar <input type="text" id="gl-q" placeholder="escribe una palabra" autocomplete="off"></label></div></header>
      <dl class="gloss">${G.map(g => { const st = stages.find(x => x.id === g[2]); return `<div data-t="${esc((g[0] + ' ' + g[1]).toLowerCase())}"><dt>${esc(g[0])}</dt><dd>${esc(g[1])} ${st ? `<a href="#${st.id}">Capítulo ${stages.indexOf(st)}</a>` : ''}</dd></div>`; }).join('')}</dl>
      <nav class="pager"><a href="#map">← Visión general</a></nav></div>`;
  }
  const nLessons = () => stages.reduce((a, x) => a + x.lessons.length, 0);
  const loopBar = on => `<ol class="loopbar" aria-label="Las diez etapas del ciclo">${T.LOOP.map((n, k) => `<li class="${on.includes(k) ? 'on' : ''}">${esc(n)}${on.includes(k) ? '<span class="vh"> (se entrena aquí)</span>' : ''}</li>`).join('')}</ol>`;
  // ---- ranking and the core path
  const RANK = { core: ['Esencial', 'El estándar depende de ella'], depth: ['Profundización', 'Afina tu criterio'], ref: ['Referencia', 'Ábrela cuando surja la necesidad'] };
  const byKey = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? { st, l, i: stages.indexOf(st), k } : null; };
  const labDone = k => !!state.done['lab/' + k];
  const ALL = stages.flatMap((st, i) => st.lessons.map(l => ({ st, l, i, k: st.id + '/' + l.id })));
  const CORE_ORDER = (() => { const set = new Set(T.coreKeys || []), ks = ALL.filter(x => set.has(x.k)).map(x => x.k); ks.forEach((k, n) => { const x = byKey(k); if (x) x.l.coreAt = n; }); return ks; })();
  const coreKeys = () => CORE_ORDER;
  const STD_ORDER = ['map', 'method', 'agents', 'estimate', 'tests'];
  // where a page sits in its sequence, and what comes before and after it
  function seqInfo(st, les) {
    const lk = x => ({ href: '#' + x.k, title: x.l.title, sub: x.l.q || '', where: 'Lección ' + x.i + '.' + (x.st.lessons.indexOf(x.l) + 1) });
    if (st && les) { const key = st.id + '/' + les.id, i = stages.indexOf(st), k = st.lessons.indexOf(les), core = state.track === 'core';
      const fin = { href: '#' + st.id + '/finish', title: 'Termina el capítulo ' + i + ': proyecto y autoevaluación', sub: stages[i + 1] ? 'Luego, capítulo ' + (i + 1) + ' · ' + stages[i + 1].title : '', where: 'Fin del capítulo' };
      if (core) { const keys = coreKeys(), at = keys.indexOf(key), p = ALL.findIndex(x => x.k === key), pos = k2 => ALL.findIndex(x => x.k === k2);
        const prevK = at >= 0 ? keys[at - 1] : keys.filter(k2 => pos(k2) < p).pop(), nextK = at >= 0 ? keys[at + 1] : keys.find(k2 => pos(k2) > p);
        return { crumbs: [['#' + st.id, 'Capítulo ' + i + ' · ' + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: at >= 0 ? 'Lección esencial ' + (at + 1) + ' de ' + keys.length : 'No es una lección esencial', frac: at >= 0 ? (at + 1) / keys.length : 0,
          prev: prevK ? lk(byKey(prevK)) : { href: '#path', title: 'La ruta esencial', where: 'Volver a' }, next: nextK ? lk(byKey(nextK)) : { href: '#path', title: 'Ruta esencial completa', sub: 'Sigue con las lecciones de profundización', where: 'Hecho' }, track: true }; }
      return { crumbs: [['#' + st.id, 'Capítulo ' + i + ' · ' + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: 'Lección ' + (k + 1) + ' de ' + st.lessons.length, frac: (k + 1) / st.lessons.length,
        prev: k > 0 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k - 1].id)) : { href: '#' + st.id, title: 'Capítulo ' + i + ' · ' + st.title, where: 'Volver a' }, next: k < st.lessons.length - 1 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k + 1].id)) : fin, track: true }; }
    if (st) { const i = stages.indexOf(st), a = stages[i - 1], b = stages[i + 1], first = st.lessons[0];
      return { crumbs: [['#map/s-route', 'Plan de estudios'], [null, 'Capítulo ' + i + ' · ' + st.title]], pos: 'Capítulo ' + i + ' de ' + (stages.length - 1), frac: (i + 1) / stages.length,
        prev: a ? { href: '#' + a.id, title: a.title, where: 'Capítulo ' + (i - 1) } : { href: '#map', title: 'Visión general', where: 'Volver a' },
        next: first ? { href: '#' + st.id + '/' + first.id, title: first.title, sub: first.q || '', where: 'Primera lección' } : b ? { href: '#' + b.id, title: b.title, where: 'Capítulo ' + (i + 1) } : null }; }
    const n = STD_ORDER.indexOf(current); if (n < 0) return { crumbs: [['#map', 'Tandem'], [null, PAGE_NAMES[current] || '']], pos: '', frac: 0, prev: { href: '#map', title: 'Visión general', where: 'Volver a' }, next: null };
    const pg = k => k ? { href: '#' + k, title: PAGE_NAMES[k], where: 'El estándar' } : null;
    return { crumbs: [['#map', 'El estándar'], [null, PAGE_NAMES[current]]], pos: 'Parte ' + (n + 1) + ' de ' + STD_ORDER.length, frac: (n + 1) / STD_ORDER.length, prev: pg(STD_ORDER[n - 1]), next: pg(STD_ORDER[n + 1]) || { href: '#path', title: 'La ruta esencial', where: 'Luego apréndelo' } };
  }
  function locBar(q) {
    return `<nav class="locbar" aria-label="Dónde estás"><div class="lb-where">${q.crumbs.map(c => c[0] ? `<a href="${c[0]}">${esc(c[1])}</a><span aria-hidden="true">›</span>` : `<b>${esc(c[1])}</b>`).join('')}</div>
      ${q.track ? `<div class="lb-track" role="group" aria-label="Por qué lecciones avanza Siguiente"><button data-track="all" aria-pressed="${state.track !== 'core'}">Todas las lecciones</button><button data-track="core" aria-pressed="${state.track === 'core'}">Solo esenciales</button></div>` : ''}
      <span class="lb-pos">${esc(q.pos)}</span>
      ${q.prev ? `<a class="lb-btn" href="${q.prev.href}" title="${esc(q.prev.title)}" aria-label="Anterior: ${esc(q.prev.title)}">‹</a>` : '<span class="lb-btn off" aria-hidden="true">‹</span>'}${q.next ? `<a class="lb-btn fw" href="${q.next.href}" title="${esc(q.next.title)}">Siguiente ›</a>` : '<span class="lb-btn off fw" aria-hidden="true">Siguiente ›</span>'}
      <i class="lb-bar" style="width:${Math.round(q.frac * 100)}%"></i></nav>`;
  }
  const seqPager = q => `<nav class="pager lp">${q.prev ? `<a href="${q.prev.href}"><small>← ${esc(q.prev.where || 'Anterior')}</small><b>${esc(q.prev.title)}</b></a>` : '<span></span>'}${q.next ? `<a class="fw" href="${q.next.href}"><small>Siguiente: ${esc(q.next.where || '')} →</small><b>${esc(q.next.title)}</b>${q.next.sub ? `<span>${esc(q.next.sub)}</span>` : ''}</a>` : ''}</nav>`;
  const nextCore = () => { const k = coreKeys().find(x => !labDone(x)); return k ? byKey(k) : null; };
  const rankCount = r => stages.reduce((a, st) => a + st.lessons.filter(l => l.rank === r).length, 0);
  const tag = l => l.rank ? `<span class="rk ${l.rank}" title="${RANK[l.rank][1]}">${RANK[l.rank][0]}</span>` : '';
  const passes = () => `<ol class="passes">
      <li class="core"><span class="eyebrow">Primera pasada</span><b>La ruta esencial</b><span>${rankCount('core')} lecciones, leídas en el orden del ciclo. Suficiente para trabajar según el estándar en un equipo real. Unas 35 horas con los laboratorios.</span><a href="#path">Recorre la ruta esencial →</a></li>
      <li class="depth"><span class="eyebrow">Segunda pasada</span><b>Profundización</b><span>${rankCount('depth')} lecciones que afinan el criterio que la ruta esencial te exige: cómo funcionan por debajo la web, los datos, la arquitectura, los modelos y el dinero. Toma las lecciones de profundización de cada capítulo después de las esenciales.</span></li>
      <li class="ref"><span class="eyebrow">Cuando lo necesites</span><b>Referencia</b><span>${rankCount('ref')} lecciones para abrir cuando surja la necesidad: algoritmos especializados, la evidencia sobre el aprendizaje y material de carrera. Ten presente que existen; léelas cuando hagan falta.</span></li></ol>`;
  function renderPath() {
    const keys = coreKeys(), done = keys.filter(labDone).length, nx = nextCore(); let n = 0;
    return `<div class="col" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">El recorrido</span><span class="pill">${keys.length} lecciones esenciales</span><span class="pill">${done} hechas</span></div>
        <h1>La ruta esencial</h1><p class="lede">El camino más corto para trabajar según el estándar: ${keys.length} lecciones, en el orden de los capítulos, tomando de cada capítulo solo aquello de lo que el estándar no puede prescindir. Cada una dice a qué etapa del ciclo sirve.</p></header>
      <section class="block"><h2><small>Cómo recorrerla</small>Tres pasadas, en este orden</h2>${passes()}
        <div class="prose"><p><strong>En cada lección, los mismos cinco pasos:</strong> lee la idea, opera cada figura hasta que puedas predecirla, mira dónde vive en el neobanco, haz el laboratorio con tu asistente y ejecuta la comprobación. Una lección cuenta como hecha cuando pasa la comprobación de su laboratorio, no cuando llegas al final de la página.</p></div>
        ${nx ? `<a class="next" href="#${nx.k}"><span class="eyebrow">${done ? 'Continúa la ruta esencial' : 'Empieza aquí'} · paso ${keys.indexOf(nx.k) + 1} de ${keys.length}</span><b>${esc(nx.l.title)}</b><span>${esc(nx.l.q || '')}</span></a>` : '<div class="next"><span class="eyebrow">Ruta esencial completa</span><b>Hiciste todos los laboratorios esenciales.</b><span>Haz la segunda pasada: las lecciones de profundización de cada capítulo.</span></div>'}</section>
      <section class="block"><h2><small>Antes de empezar</small>Lee las dos partes normativas</h2>
        <ol class="path"><li><a href="#map" data-goto="s-loop"><i>·</i><span><b>El ciclo</b><small>Diez etapas, quién hace cada una y el deber de seguridad en todas. Reprodúcelo una vuelta completa.</small></span><em></em></a></li>
        <li><a href="#method"><i>·</i><span><b>Tandem, el método</b><small>Cómo trabajan juntos personas, equipos y agentes: roles, niveles de riesgo, la guardia, el agente coordinador y veinticinco reglas.</small></span><em></em></a></li></ol></section>
      ${stages.map((st, i) => { const ls = keys.map(byKey).filter(x => x.st === st); return ls.length ? `<section class="part"><h3><span>Capítulo ${i}</span>${esc(st.title)}</h3><ol class="path">${ls.map(x => `<li class="${labDone(x.k) ? 'done' : ''}"><a href="#${x.k}" data-settrack="core"><i>${x.l.coreAt + 1}</i><span><b>${esc(x.l.title)}</b><small>${esc(x.l.q || '')}</small><small class="from">Sirve a: ${esc(x.l.serves || '')}</small></span><em>${labDone(x.k) ? 'laboratorio hecho' : ''}</em></a></li>`).join('')}</ol></section>` : ''; }).join('')}
      <section class="block"><h2><small>Después de la ruta esencial</small>La segunda pasada, capítulo por capítulo</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Capítulo</th><th>Lecciones de profundización</th><th>Referencia</th></tr>${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a></td><td>${st.lessons.filter(l => l.rank === 'depth').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join('; ') || '—'}</td><td>${st.lessons.filter(l => l.rank === 'ref').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join('; ') || '—'}</td></tr>`).join('')}</table></div></section>
      <nav class="pager"><a href="#map">← El estándar</a><a href="#method">El método →</a></nav></div>`;
  }
  function renderOverview() {
    const o = overview, nx = nextStep();
    return `<div class="col wide" style="--line:var(--signal)">
      <header class="hero"><span class="eyebrow">Un estándar abierto para ingenieros de software · versión ${window.TANDEM.version} · ${window.TANDEM.date}</span>
        <h1>La IA escribe el código. <em>Tú</em> respondes por él.</h1>
        <p class="lede">Los agentes abarataron la producción de código. Lo que ahora se paga es todo lo que rodea al código: elegir el enfoque correcto, demostrar que el resultado es correcto, mantenerlo seguro y decidir qué vale la pena construir. Este es un estándar para hacer ese trabajo, para una nueva generación de ingenieros y los equipos a los que se suman. Tiene cuatro partes, y cada una es algo que puedes operar, no solo leer.</p>
        <div class="three four4">
          <a href="#" data-jump="s-loop"><span class="eyebrow">1 · El ciclo</span><b>DevSecOps con IA dentro</b><span>Diez etapas en círculo. Seguridad y evidencia en cada una. Una persona es obligatoria en tres y revisa según el riesgo en una cuarta.</span></a>
          <a href="#method"><span class="eyebrow">2 · El método</span><b>Tandem</b><span>Cómo trabajan juntos personas, equipos y agentes: roles, niveles de riesgo, la guardia sobre lo que está en ejecución, un agente coordinador que sabe cuándo preguntar a una persona y veinticinco reglas contra las que evaluar a un equipo.</span></a>
          <a href="#" data-jump="s-product"><span class="eyebrow">3 · El producto de referencia</span><b>Un neobanco pequeño, operado con agentes</b><span>Cinco personas y sus agentes operan un banco para freelancers que cobran desde el exterior, sobre rieles de stablecoins. Los agentes hacen el trabajo mecánico que antes llenaba departamentos enteros. Cada lección dice dónde vive su idea en él.</span></a>
          <a href="#" data-jump="s-route"><span class="eyebrow">4 · El plan de estudios</span><b>${stages.length} capítulos, ${nLessons()} lecciones</b><span>Lo que un ingeniero tiene que saber para trabajar así, en el orden que vuelve seguro delegar trabajo en agentes.</span></a>
        </div></header>
      <section class="block" id="s-loop"><h2><small>1 · El ciclo</small>Desarrollo, seguridad y operaciones, como un solo ciclo</h2>
        <p style="max-width:760px">Generar código ya no es la parte lenta, así que el trabajo se organiza en torno a la prueba. Cada etapa tiene un responsable, un deber de seguridad y una evidencia, y la última etapa alimenta a la primera: lo que salió mal se convierte en una prueba o una regla para la siguiente vuelta. Cada capítulo del plan de estudios dice qué etapas entrena.</p>
        <figure class="demo" data-demo="aiCycle"></figure>
        <p style="max-width:760px">Los agentes son la parte rápida. Sigue un cambio a lo largo del ciclo y suma los minutos: las máquinas terminan en menos de una hora, y aun así el cambio toma la mayor parte de un día, porque espera a que las personas decidan.</p>
        <figure class="demo" data-demo="cycleTime"></figure>
        <a class="next alt" href="#estimate"><span class="eyebrow">Para quien planifica el trabajo</span><b>Estimar un proyecto</b><span>Cuenta los cambios por nivel de riesgo, describe el equipo y obtén el tiempo, el costo, de quién son las horas y qué debe estar listo.</span></a></section>
      <section class="block" id="s-method"><h2><small>2 · El método</small>Tandem: cómo trabajan juntos personas y agentes</h2>
        <p style="max-width:760px">El ciclo dice qué le pasa a un cambio. El método dice cómo un equipo lleva muchos de ellos hacia un resultado: quién responde por qué, cuánta atención recibe cada cambio y qué mira el equipo cada semana. Está armado con las partes de Shape Up, Kanban, Extreme Programming, descubrimiento continuo, DevSecOps e ingeniería de confiabilidad de sitios (SRE) que siguen siendo válidas cuando un modelo escribe la mayor parte del código.</p>
        <figure class="demo" data-demo="threeLoops"></figure>
        <a class="next" href="#method"><span class="eyebrow">Parte 2 del estándar</span><b>Lee el método completo</b><span>Seis perfiles, cuatro roles, cuatro niveles de riesgo, la guardia y veinticinco reglas contra las que evaluar a tu equipo.</span></a>
        <a class="next alt" href="#agents"><span class="eyebrow">Nuevo en la versión 2.1</span><b>Agentes en acción</b><span>Dónde entra la retroalimentación en cada etapa, cómo se corta el trabajo para que quepa en el contexto de un agente, el agente coordinador, los nueve disparadores que envían una decisión a una persona y los puntos débiles conocidos del estándar.</span></a>
        <a class="next alt" href="#tests"><span class="eyebrow">Cómo lo sabemos</span><b>Las pruebas de campo</b><span>La versión 1.0 se probó contra incidentes reales, proyectos reales y un experimento de construcción en vivo. Detectó limpiamente muy pocos. Cada versión posterior se escribió a partir de lo que eso mostró.</span></a></section>
      <section class="block" id="s-product"><h2><small>3 · El producto de referencia</small>Un producto, construido según el estándar</h2>
        <figure class="demo" data-demo="anatomy"></figure>
        <p style="max-width:760px">La fila inferior de ese mapa es donde antes se iba la plantilla de un banco. Cada uno de esos puestos consistía sobre todo en leer, cotejar y redactar, y eso ahora es trabajo de agentes. Lo que queda en manos de las cinco personas es toda decisión que pueda perjudicar a un cliente.</p>
        <figure class="demo" data-demo="opsDesk"></figure>
        <p style="max-width:760px">Ese es el producto en reposo. Abajo está el mismo producto cambiando: una funcionalidad, los enlaces de pago, llevada por todo el ciclo desde la queja de un freelancer hasta un resultado medido, con el prompt usado en cada paso.</p>
        <figure class="demo" data-demo="journey"></figure></section>
      <section class="block" id="s-route"><h2><small>4 · El plan de estudios</small>Diez capítulos, en el orden que vuelve seguro delegar</h2>
        <p style="max-width:760px">Los capítulos contienen todo lo que un ingeniero necesita, agrupado por tema y ordenado según un principio: <strong>delega más a medida que crece tu capacidad de comprobar el resultado.</strong> No tienes que leerlos de principio a fin. Cada lección está clasificada, y la ruta esencial de abajo atraviesa los capítulos en el orden del ciclo.</p>
        <div class="routemap">${routeMapSvg()}</div>
        <h3 class="h3">Cómo recorrerlo: clasificado según aquello de lo que depende el estándar</h3>${passes()}
        ${(() => { const c = nextCore(), keys = coreKeys(); return c ? `<a class="next" href="#${c.k}"><span class="eyebrow">${keys.some(labDone) ? 'Continúa la ruta esencial' : 'Tu primer paso'} · ${keys.indexOf(c.k) + 1} de ${keys.length}</span><b>${esc(c.l.title)}</b><span>${esc(c.l.q || '')}</span></a>` : '<a class="next" href="#path"><span class="eyebrow">Ruta esencial completa</span><b>Haz la segunda pasada</b><span>Las lecciones de profundización, capítulo por capítulo.</span></a>'; })()}
        <div class="tablewrap"><table class="plan spine"><tr><th>Capítulo</th><th>Aprendes a</th><th>Etapas del ciclo que entrena</th><th>Qué gana el neobanco</th></tr>
        ${stages.map((st, i) => { const t = T.STOPS[st.id] || { loop: [], app: '' }; return `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a><br><span class="src">${esc(st.time)}</span></td><td>${esc(st.tagline)}</td><td>${t.loop.length === T.LOOP.length ? 'Las diez' : t.loop.length ? t.loop.map(k => esc(T.LOOP[k])).join(', ') : 'Presenta el ciclo'}</td><td>${esc(t.app)}</td></tr>`; }).join('')}</table></div></section>
      <section class="block"><h2><small>Cómo funciona cada lección</small>Los mismos cinco pasos, ${nLessons()} veces</h2>
        <ol class="moves"><li><b>Una pregunta</b><span>El problema que la lección existe para responder, en palabras llanas.</span></li><li><b>Una figura que operas</b><span>Una animación o un diagrama para recorrer paso a paso hasta que puedas predecirlo.</span></li><li><b>En el neobanco</b><span>Dónde vive la idea en un producto real y qué salió mal sin ella.</span></li><li><b>Un laboratorio con IA</b><span>Una tarea que haces con un asistente o un agente de código, con un prompt para adaptar.</span></li><li><b>Una comprobación que ejecutas</b><span>Algo que verificas tú mismo. El laboratorio no está hecho hasta que pasa.</span></li></ol>
        <p style="max-width:760px">Usas IA en todos los laboratorios, desde el primer día. Lo que cambia en el camino es quién hace el trabajo de pensar. Cada laboratorio está marcado con uno de cuatro modos, y se pasa de sobre todo Entrenador al principio a sobre todo Constructor al final.</p>
        <div class="cards four">${o.modes.map(m => `<div class="fact"><span class="eyebrow">${m[2]}</span><span class="n" style="font-size:26px">${m[1]}</span><p>${m[3]}</p></div>`).join('')}</div></section>
      <section class="block" style="max-width:760px"><h2><small>Empieza aquí</small>Tres pasos para hoy</h2>
        <ol class="rules">${o.start.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}</ol></section>
      <section class="block"><h2><small>Encuentra tu capítulo</small>Evalúate, sin ayuda</h2><figure class="demo" data-demo="radar"></figure></section>
      <section class="block" style="max-width:760px"><h2><small>¿Buscas algo?</small>Encuentra una lección</h2>
        <div class="ctl"><label for="find-q" style="flex:1">Busca en ${nLessons()} lecciones <input type="text" id="find-q" placeholder="por ejemplo: índice, inyección de prompts, retención" autocomplete="off" style="flex:1;min-width:0"></label></div>
        <ul class="res" id="find-out" aria-live="polite"></ul>
        <p class="src">¿Atascado con una palabra? El <a href="#glossary">glosario</a> explica los términos del estándar en lenguaje llano.</p></section>
      <section class="block" style="max-width:760px"><h2><small>Hábitos</small>Seis reglas para aprender con IA</h2>
        <ol class="rules">${o.rules.map(s => `<li><div><b>${s[0]}</b> ${s[1]}</div></li>`).join('')}</ol></section>
      <details class="fold big"><summary><small>Tu ritmo</small>Cuánto toma: un planificador, una semana normal y el calendario</summary>
        <section class="block"><figure class="demo" data-demo="planner"></figure></section>
        <section class="block" style="max-width:760px"><h3>Cómo se ven quince horas en una semana</h3>
        <div class="tablewrap"><table class="plan"><tr><th>Bloque</th><th>Horas</th><th>Qué haces</th></tr>
        <tr><td>Lecciones y figuras</td><td class="num">3</td><td>Dos o tres lecciones. Opera cada figura hasta que puedas predecir qué hará.</td></tr>
        <tr><td>Laboratorios con IA</td><td class="num">4</td><td>Un laboratorio por lección, con tu asistente o agente de código. Ejecuta la comprobación al final de cada uno.</td></tr>
        <tr><td>Proyecto del capítulo</td><td class="num">5</td><td>Construye el proyecto del capítulo. Aquí ocurre la mayor parte del aprendizaje.</td></tr>
        <tr><td>Bloque sin ayuda</td><td class="num">2</td><td>Asistente cerrado. Reconstruye algo de días anteriores de la semana, o depura a mano.</td></tr>
        <tr><td>Repasar y escribir</td><td class="num">1</td><td>Autoevaluación espaciada sobre material anterior, actualiza tu registro de errores, escribe una nota corta en público.</td></tr></table></div></section>
        <section class="block"><h3>El plan de estudios de un vistazo</h3>
        <div class="tablewrap"><table class="plan"><tr><th>Capítulo</th><th>Tiempo</th><th>Cómo usar la IA aquí</th><th>Sales cuando</th></tr>
        ${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.title)}</b></a></td><td class="num">${esc(st.time)}</td><td>${esc(st.ai)}</td><td>${esc(st.exit)}</td></tr>`).join('')}</table></div>
        <p class="src">Los tiempos son horas de tu propia atención, estimadas por lección, y no se han medido con estudiantes reales. Toda la ruta esencial son unas ${Math.round(stages.reduce((a, st) => a + ((st.hours || {}).core || 0), 0))} horas. En la práctica los capítulos se solapan: los hábitos de seguridad y de producto empiezan temprano y se profundizan después.</p></section></details>
      <details class="fold big"><summary><small>Por qué existe el estándar</small>La evidencia: qué cambió en el mercado y qué no puede decirte todavía</summary>
        <section class="block"><div class="cards">${o.facts.map(f => `<div class="fact"><span class="n">${f[0]}</span><p>${f[1]}</p><small>${f[2]}</small></div>`).join('')}</div>
        <div class="prose" style="max-width:760px">${o.marketNote}</div></section>
        <section class="block" style="max-width:760px"><h3>Habilidades, ordenadas según cuánto te distinguen hoy</h3>
        <ol class="rules">${o.skills.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}</ol>
        <p class="src">Este orden es una inferencia a partir de la evidencia anterior, no el resultado de una encuesta.</p></section>
        <section class="block"><h3>Cómo cambió el trabajo diario</h3>
        <div class="tablewrap"><table class="plan"><tr><th></th><th>La forma anterior</th><th>Cómo se hace ahora</th></tr>
        ${o.shift.map(r => `<tr><td><b>${r[0]}</b></td><td style="color:var(--muted)">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">La columna izquierda sigue importando como base: no puedes revisar lo que nunca habrías podido entender. El plan de estudios enseña ambas, en el orden que vuelve segura la columna derecha.</p></section>
        <section class="block" style="max-width:760px"><h3>Lo que la evidencia no puede decirte todavía</h3><div class="prose">${o.limits}</div></section></details>
    </div>`;
  }

  // -------------------------------------------------------------- station
  // A lesson's figures. A body may place one where it is discussed with <!--fig:name-->; the rest follow the text.
  function lessonBody(st, l) {
    const k = st.id + '/' + l.id, figs = [];
    const fig = (name, key) => figs.push({ name, html: name === 'kit' ? `<details class="fold proof"><summary>Demostración opcional, con código: un modelo se equivoca en esto y una prueba lo detecta</summary><figure class="demo" data-demo="kit" data-key="${key}"></figure></details>` : `<figure class="demo" data-demo="${name}"${key ? ` data-key="${key}"` : ''}></figure>` });
    if (l.demo) fig(l.demo); if (VIS[k]) fig(VIS[k], k); (l.more || []).forEach(m => fig(m[0], m[1])); if (FLAWS[k]) fig('flaw', k);
    const body = l.body.replace(/<!--fig:(\w+)-->/g, (m, n) => { const f = figs.find(x => !x.used && x.name === n); if (!f) return ''; f.used = true; return f.html; });
    return `<div class="prose">${body}</div>${figs.filter(f => !f.used).map(f => f.html).join('')}`;
  }
  const tutorHtml = () => `<section class="tutor" hidden><h3>Pregúntale al tutor sobre este capítulo</h3><p class="src">Las respuestas vienen de Claude y siguen la regla de intentar primero: espera una pregunta de vuelta antes de una respuesta.</p><div class="log" aria-live="polite"></div>
        <div class="ctl"><button class="btn" data-ask="Quiz me on this chapter. Ask one question at a time and wait for my answer.">Hazme preguntas</button><button class="btn" data-ask="Give me one practice exercise for this chapter that I should solve without AI. Do not include the solution.">Dame un ejercicio</button><button class="btn" data-ask="Show me a short, flawed piece of AI-written code or design related to this chapter and ask me to find the flaw. Do not reveal it yet.">Encuentra la falla</button></div>
        <form><label for="tutor-q" class="src" style="flex-basis:100%">Tu pregunta o respuesta</label><textarea id="tutor-q" placeholder="Explica qué intentaste, o responde la pregunta del tutor"></textarea><button class="btn primary">Enviar</button></form></section>`;
  const partsOf = st => (T.STOPS[st.id] && T.STOPS[st.id].parts) || [['Lecciones', '', st.lessons.map(l => l.id)]];
  function renderStage(st) {
    const i = stages.indexOf(st), prev = stages[i - 1], next = stages[i + 1], t = T.STOPS[st.id], parts = partsOf(st);
    const labsDone = st.lessons.filter(l => state.done['lab/' + st.id + '/' + l.id]).length;
    return `<div class="col" style="--line:var(--l-${st.line})">
      <header class="st-head"><div class="meta"><span class="pill solid">Capítulo ${i}</span><span class="pill">${esc(st.lineName)}</span><span class="pill">${esc(st.time)}</span></div>
        <h1>${esc(st.title)}</h1><p class="lede">${esc(st.tagline)}</p></header>
      ${t ? `<section class="spine"><p class="arrive">${esc(t.arrive)}</p>
        <div class="sp"><h2>En el ciclo</h2>${loopBar(t.loop)}<p>${esc(t.role)}</p></div>
        <div class="sp"><h2>En el neobanco</h2><p>${esc(t.app)}</p></div>
        <div class="sp"><h2>Cómo usas la IA aquí</h2><p>${esc(st.ai)}</p></div></section>` : ''}
      <section class="block"><h2><small>Por qué este capítulo</small>Por qué importa ahora</h2><div class="prose">${st.why}</div></section>
      <section class="block"><h2><small>Las lecciones · ${labsDone} de ${st.lessons.length} laboratorios hechos</small>${st.lessons.length} lecciones en ${parts.length} partes</h2>
        <p class="src">${st.lessons.filter(l => l.rank === 'core').length} esenciales, ${st.lessons.filter(l => l.rank === 'depth').length} de profundización, ${st.lessons.filter(l => l.rank === 'ref').length} de referencia. Las lecciones esenciales están en <a href="#path">la ruta esencial</a>; toma las de profundización en tu segunda pasada.</p>
        ${parts.map((p, pk) => `<div class="part"><h3><span>Parte ${pk + 1}</span>${esc(p[0])}</h3>${p[1] ? `<p>${esc(p[1])}</p>` : ''}<ol class="path">${p[2].map(id => { const l = st.lessons.find(x => x.id === id), k = st.lessons.indexOf(l), done = state.done['lab/' + st.id + '/' + id]; return l ? `<li class="${done ? 'done' : ''}"><a href="#${st.id}/${l.id}"><i>${i}.${k + 1}</i><span><b>${esc(l.title)} ${tag(l)}</b>${l.q ? `<small>${esc(l.q)}</small>` : ''}</span><em>${done ? 'laboratorio hecho' : ''}</em></a></li>` : ''; }).join('')}</ol></div>`).join('')}</section>
      <aside class="callout"><h3>Uso de la IA en este capítulo: ${esc(st.ai)}</h3><div class="cols"><div class="do"><h4>Haz</h4><ul>${st.aiDo.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="dont"><h4>Evita</h4><ul>${st.aiDont.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></aside>
      <section class="project" id="finish"><span class="eyebrow">Proyecto del capítulo</span><h3>${esc(st.project.title)}</h3><p>${esc(st.project.brief)}</p><ul>${st.project.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p><b>Comprobación de salida, sin ayuda:</b> ${esc(st.exit)}</p></section>
      <section class="block"><h2><small>Lleva la cuenta</small>¿Puedes hacer esto sin un asistente?</h2><ul class="checks">${st.checklist.map(c => `<li><label><input type="checkbox" id="ck-${st.id}-${c[0]}" data-ck="${key(st, c[0])}" ${state.done[key(st, c[0])] ? 'checked' : ''}><span>${esc(c[1])}</span></label></li>`).join('')}</ul></section>
      <section class="block"><h2><small>Recupéralo de memoria</small>Autoevaluación</h2><div class="quiz">${st.quiz.map(q => renderQ(st, q)).join('')}</div></section>
      ${tutorHtml()}
      <section class="block"><h2><small>Profundiza</small>Recursos</h2><ul class="res">${st.resources.map(r => `<li><div><a href="${esc(r[2])}"><b>${esc(r[0])}</b></a><span class="tag">${esc(r[4])}</span></div><span>${esc(r[1])}. ${esc(r[3])}</span></li>`).join('')}</ul></section>
      <nav class="pager">${prev ? `<a href="#${prev.id}">← ${i - 1} · ${esc(prev.title)}</a>` : '<a href="#map">← El estándar</a>'}${next ? `<a href="#${next.id}">${i + 1} · ${esc(next.title)} →</a>` : '<a href="#map">Volver al mapa de la ruta →</a>'}</nav>
    </div>`;
  }
  function renderLesson(st, l) {
    const i = stages.indexOf(st), k = st.lessons.indexOf(l), prev = st.lessons[k - 1], next = st.lessons[k + 1], nextSt = stages[i + 1];
    const parts = partsOf(st), pk = parts.findIndex(p => p[2].includes(l.id)), part = parts[pk];
    return `<div class="col" style="--line:var(--l-${st.line})">
      <header class="st-head lh">
        <div class="meta"><span class="pill solid">Lección ${i}.${k + 1}</span>${part ? `<span class="pill">Parte ${pk + 1} · ${esc(part[0])}</span>` : ''}${tag(l)}${l.rank === 'core' ? `<a class="pill" href="#path">Lección esencial ${l.coreAt + 1} de ${coreKeys().length} · sirve a ${esc(l.serves)}</a>` : ''}</div>
        <h1>${esc(l.title)}</h1>${l.q ? `<p class="lede q">${esc(l.q)}</p>` : ''}
        <ol class="five" aria-label="Cómo leer esta página"><li>Lee la idea</li><li>Opera las figuras</li><li>Ubícala en el producto</li><li>Haz el laboratorio con IA</li><li>Ejecuta la comprobación</li></ol></header>
      <article class="lesson" id="l-${l.id}">${lessonBody(st, l)}
        ${l.app ? `<aside class="incase"><h2>En el neobanco</h2><p>${esc(l.app)}</p><a href="#map" data-goto="s-product">Ver el producto completo →</a></aside>` : ''}
        ${renderLab(st, l)}</article>
      ${tutorHtml()}
      ${seqPager(seqInfo(st, l))}
    </div>`;
  }
  function renderLab(st, l) {
    const lab = LABS[st.id + '/' + l.id]; if (!lab) return '';
    const m = MODES[lab.mode] || MODES.coach;
    return `<section class="ailab" data-mode="${lab.mode}"><div class="lab-top"><span class="pill solid">Laboratorio con IA</span><span class="lab-mode"><b>${m[0]}</b> · ${m[1]}</span></div>
      <h4>${esc(lab.title)}</h4><ol>${lab.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${lab.prompt.split('\n---\n').map((pr, k, all) => `<div class="prompt"><div class="prompt-bar"><span>${all.length > 1 ? (k === 0 ? 'Primer prompt' : 'Luego, como mensaje aparte') : 'Prompt para adaptar'}</span><button class="btn copy" data-copy>Copiar</button></div><pre>${esc(pr)}</pre></div>`).join('')}
      <p class="verify"><b>Tú verificas:</b> ${esc(lab.check)}</p>
      <div class="ctl"><label class="labdone"><input type="checkbox" id="lab-${st.id}-${l.id}" data-ck="lab/${st.id}/${l.id}" ${state.done['lab/' + st.id + '/' + l.id] ? 'checked' : ''}> Hice este laboratorio y ejecuté la comprobación</label>
      <button class="btn" data-labtutor="${st.id}/${l.id}" hidden>Guíame en este laboratorio</button></div></section>`;
  }
  function renderQ(st, q) {
    const got = state.quiz[key(st, q.id)], answered = got !== undefined;
    // stable shuffle per question, so the right answer is not always in the same place
    let seed = [...key(st, q.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const order = q.opts.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (k + 1); [order[k], order[j]] = [order[j], order[k]]; }
    return `<div class="q" data-q="${key(st, q.id)}"><p class="qq">${esc(q.q)}</p><div class="opts">${order.map(k => `<button data-opt="${k}" class="${answered && k === q.a ? 'right' : answered && k === got ? 'wrong' : ''}">${esc(q.opts[k])}</button>`).join('')}</div>${answered ? `<p class="why"><b>${got === q.a ? 'Correcto.' : 'No del todo.'}</b> ${esc(q.why)}</p>` : ''}</div>`;
  }

  // ---------------------------------------------------------------- tutor
  async function initTutor(st) {
    const box = $('.tutor'); if (!box || !window.claude || !window.claude.use) return;
    let sample; try { sample = await window.claude.use('sample'); } catch (e) { return; }
    if (!sample || current !== st.id) return;
    box.hidden = false;
    document.querySelectorAll('[data-labtutor]').forEach(b => { b.hidden = false; });
    const log = $('.log', box), ta = $('textarea', box), msgs = []; let busy = false, ctl = null;
    cleanups.push(() => ctl && ctl.abort());
    const add = (role, text) => { const d = document.createElement('div'); d.className = 'msg ' + (role === 'user' ? 'u' : 'a'); d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
    const sys = `You are a tutor inside a learning guide for software engineers in the AI era. Current chapter: "${st.title}". Topics covered: ${st.lessons.map(l => l.title).join('; ')}. Teach for skill formation: if the learner has not shown an attempt, ask what they tried or ask them to predict first; give one hint at a time before any full answer; never write complete solutions to exercises; when they answer a quiz question, say whether it is right and why. Be concrete and brief, under 180 words. Plain text only, no Markdown symbols. Reply in Spanish.`;
    async function send(text) {
      if (busy || !text.trim()) return; busy = true;
      add('user', text); msgs.push({ role: 'user', content: text });
      const out = add('assistant', 'Pensando…'); ctl = new AbortController();
      try {
        const input = msgs.map((m, k) => k === 0 ? { role: m.role, content: sys + '\n\nEstudiante: ' + m.content } : m);
        const r = await sample(input, { cache: false, signal: ctl.signal, onText: ({ text }) => { out.textContent = text; log.scrollTop = log.scrollHeight; } });
        out.textContent = r.text; msgs.push({ role: 'assistant', content: r.text });
      } catch (e) {
        msgs.pop();
        if (e && e.code === 'not_granted') { box.hidden = true; }
        else out.textContent = e && e.code === 'rate_limited' ? 'El tutor alcanzó su límite de uso por ahora. Intenta de nuevo en un minuto.' : 'El tutor no pudo responder. Intenta de nuevo.';
      }
      busy = false;
    }
    tutorSend = k => {
      const lab = LABS[k]; if (!lab) return;
      box.scrollIntoView({ block: 'center' });
      send(`Quiero hacer el laboratorio con IA "${lab.title}" (modo ${(MODES[lab.mode] || MODES.coach)[0]}). Sus pasos: ${lab.steps.join(' ')} Lo verifico así: ${lab.check} Guíame paso a paso. Empieza preguntándome qué tengo listo, y no hagas el trabajo por mí.`);
    };
    cleanups.push(() => { tutorSend = null; });
    box.addEventListener('click', e => { const q = e.target.dataset && e.target.dataset.ask; if (q) send(q); });
    $('form', box).addEventListener('submit', e => { e.preventDefault(); const v = ta.value; ta.value = ''; send(v); });
  }

  // --------------------------------------------------------------- router
  // ---- navigation memory: every history entry remembers its scroll position, so Back returns to where you were
  try { history.scrollRestoration = 'manual'; } catch (e) { /* older browsers */ }
  const NAV = (() => { try { return JSON.parse(sessionStorage.getItem('tandem.nav')) || {}; } catch (e) { return {}; } })(); NAV.pos = NAV.pos || {}; NAV.title = NAV.title || {};
  let navIdx = -1, renderedKey = null, navT = 0, spyRaf = 0;
  const navSave = () => { clearTimeout(navT); navT = setTimeout(() => { try { sessionStorage.setItem('tandem.nav', JSON.stringify(NAV)); } catch (e) { /* private mode */ } }, 200); };
  const PAGE_NAMES = { map: 'Visión general', method: 'El método', agents: 'Agentes en acción', estimate: 'Estimar un proyecto', tests: 'Pruebas de campo', path: 'La ruta esencial', glossary: 'Glosario' };
  const slug = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const secLabel = sec => { const h = sec.querySelector('h2'); if (!h) return ''; return [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim() || h.textContent.trim(); };
  function nameSections(main) { const used = new Set([...main.querySelectorAll('[id]')].map(n => n.id));
    main.querySelectorAll('section.block').forEach((sec, n) => { if (sec.id) return; let id = 's' + (n + 1); while (used.has(id)) id += 'x'; used.add(id); sec.id = id; }); }
  function buildOutline(st, idx) {
    document.querySelectorAll('#stops .sub').forEach(n => n.remove());
    const a = $('.stop[aria-current="page"]'); if (!a) return;
    const items = st ? st.lessons.map((l, k) => ({ href: '#' + st.id + '/' + l.id, label: l.title, n: idx + '.' + (k + 1), on: l.id === curLesson, done: !!state.done['lab/' + st.id + '/' + l.id] }))
      : [...document.querySelectorAll('#view section.block[id]')].map(sec => ({ href: '#' + current + '/' + sec.id, label: secLabel(sec), sec: sec.id })).filter(x => x.label);
    if (items.length < 2) return;
    a.parentNode.insertAdjacentHTML('beforeend', `<ol class="sub" aria-label="${st ? 'Lecciones de este capítulo' : 'En esta página'}">${items.map(x => `<li><a href="${x.href}"${x.sec ? ` data-sec="${x.sec}"` : ''}${x.on ? ' aria-current="true"' : ''} title="${esc(x.label)}">${x.n ? `<i>${x.done ? '✓' : x.n}</i>` : ''}<span>${esc(x.label)}</span></a></li>`).join('')}</ol>`);
    const on = $('#stops .sub [aria-current]') || a, rail = $('#rail'); if (on && rail) { const r = on.getBoundingClientRect(), R = rail.getBoundingClientRect(); if (r.top < R.top + 60 || r.bottom > R.bottom - 90) rail.scrollTop += r.top - R.top - R.height / 2; }
  }
  function spy() { spyRaf = 0; const y = window.scrollY;
    if (navIdx >= 0) { NAV.pos[navIdx] = Math.round(y); navSave(); }
    const top = $('#nav-top'); if (top) top.hidden = y < 900;
    const links = document.querySelectorAll('#stops .sub [data-sec]'); if (!links.length) return;
    let cur = null; links.forEach(l => { const t = document.getElementById(l.dataset.sec); if (t && t.getBoundingClientRect().top <= 140) cur = l; });
    links.forEach(l => { if (l === cur) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', () => { if (!spyRaf) spyRaf = requestAnimationFrame(spy); }, { passive: true });
  function navChrome(title) {
    let fab = $('#navfab'); if (!fab) { document.body.insertAdjacentHTML('beforeend', '<div class="navfab" id="navfab"><button id="nav-back" hidden><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></button><button id="nav-top" hidden aria-label="Volver al inicio de la página"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M4 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'); fab = $('#navfab'); }
    const prev = NAV.title[navIdx - 1], b = $('#nav-back'); b.hidden = !(navIdx > 0 && prev); if (prev) { $('span', b).textContent = prev; b.setAttribute('aria-label', 'Volver a ' + prev); }
    const w = $('#top-where'); if (w) w.textContent = title;
  }
  // ---- cross-references: a link inside the text that leaves this page shows where it goes before it takes you there
  const NAVBOX = '.pager, .locbar, a.next, .three, ol.path, .routemap, table.spine, .passes, .crumbs, .tutor, #peek';
  function xref(a) {
    if (a.closest(NAVBOX)) return null;
    let h = (a.getAttribute('href') || '').slice(1); if (a.dataset.goto) h = (h || 'map') + '/' + a.dataset.goto; if (!h || a.dataset.jump) return null;
    const seg = h.split('/'), st = stages.find(x => x.id === seg[0]), les = st && seg[1] ? st.lessons.find(l => l.id === seg[1]) : null;
    const key = (st ? st.id : PAGE_NAMES[seg[0]] ? seg[0] : null); if (!key || key + '/' + (les ? les.id : '') === renderedKey) return null;
    const i = st ? stages.indexOf(st) : -1;
    return les ? { href: '#' + h, kind: 'Lección ' + i + '.' + (st.lessons.indexOf(les) + 1) + ' · Capítulo ' + i + ' · ' + st.short, title: les.title, text: les.q || '', rank: les.rank }
      : st ? { href: '#' + h, kind: 'Capítulo ' + i, title: st.title, text: st.tagline || '' }
      : { href: '#' + h, kind: 'El estándar', title: PAGE_NAMES[seg[0]], text: seg[1] ? 'Se abre en una sección de esa página.' : '' };
  }
  function openPeek(x) {
    let p = $('#peek'); if (!p) { document.body.insertAdjacentHTML('beforeend', '<div class="peek" id="peek" role="dialog" aria-label="A dónde lleva este enlace" hidden></div>'); p = $('#peek'); }
    p.innerHTML = `<small>Este enlace sale de la página que estás leyendo</small><span class="pk-kind">${esc(x.kind)}${x.rank ? ' · ' + esc(RANK[x.rank][0]) : ''}</span><b>${esc(x.title)}</b>${x.text ? `<p>${esc(x.text)}</p>` : ''}<div class="pk-act"><a class="btn primary" href="${x.href}">Abrirlo</a><button class="btn" data-peek-close>Seguir leyendo</button></div><span class="pk-note">Puedes regresar con el botón Volver, abajo a la izquierda.</span>`;
    p.hidden = false; const b = p.querySelector('a'); if (b) b.focus({ preventScroll: true });
  }
  function closePeek() { const p = $('#peek'); if (p) p.hidden = true; }
  function route(keepScroll, soft) {
    const segs = (location.hash || '').slice(1).split('/'), raw = segs.join('/'), id = segs[0], st = stages.find(s => s.id === id), les = st && segs[1] ? st.lessons.find(l => l.id === segs[1]) : null;
    const sec = les ? segs[2] : segs[1];
    { const hs = history.state; if (hs && typeof hs.i === 'number') navIdx = hs.i; else { navIdx += 1; try { history.replaceState({ i: navIdx }, ''); } catch (e) { /* sandboxed frame */ } } }
    const savedPos = NAV.pos[navIdx], wasPop = savedPos != null && !keepScroll;
    const key0 = (st ? st.id : PAGE_NAMES[id] ? id : 'map') + '/' + (les ? les.id : '');
    if (soft && key0 === renderedKey) {
      const t = sec && document.getElementById(sec);
      if (wasPop) window.scrollTo({ top: savedPos, behavior: 'instant' }); else if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0, behavior: 'smooth' });
      NAV.title[navIdx] = (les ? les.title : st ? st.title : PAGE_NAMES[current] || 'Visión general') + (t ? ': ' + secLabel(t) : ''); navSave(); navChrome(les ? les.title : st ? st.title : PAGE_NAMES[current] || 'Visión general'); return;
    }
    curLesson = les ? les.id : null;
    cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); cleanups = [];
    current = st ? st.id : 'map';
    const main = $('#view');
    if (!st && id === 'glossary') current = 'glossary';
    if (!st && id === 'method' && window.PATH_METHOD) current = 'method';
    if (!st && id === 'path') current = 'path';
    if (!st && id === 'tests' && window.PATH_FIELD) current = 'tests';
    if (!st && id === 'agents' && window.PATH_AGENTS) current = 'agents';
    if (!st && id === 'estimate' && window.PATH_EST) current = 'estimate';
    main.innerHTML = les ? renderLesson(st, les) : st ? renderStage(st) : current === 'glossary' ? renderGlossary() : current === 'method' ? window.PATH_METHOD.html(state, stages) : current === 'path' ? renderPath() : current === 'tests' ? window.PATH_FIELD.html() : current === 'agents' ? window.PATH_AGENTS.html() : current === 'estimate' ? window.PATH_EST.html() : renderOverview();
    document.title = (les ? les.title + ' · ' : current === 'method' ? 'Tandem, el método · ' : current === 'path' ? 'La ruta esencial · ' : current === 'tests' ? 'Pruebas de campo · ' : current === 'agents' ? 'Agentes en acción · ' : current === 'estimate' ? 'Estimar un proyecto · ' : '') + (st ? st.title + ' · Tandem' : 'Tandem');
    main.querySelectorAll('[data-demo]').forEach(el => {
      const fn = DEMOS[el.dataset.demo]; if (!fn) { el.remove(); return; }
      try {
        const c = fn(el, { state, save, stages, progress: stageProgress, axes: stages.slice(1, -1).map(s => ({ id: s.id, label: s.title, short: s.short })) });
        if (typeof c === 'function') cleanups.push(c);
      } catch (e) { el.remove(); }
    });
    harden(main);
    paintRail();
    renderedKey = key0; nameSections(main); buildOutline(st, st ? stages.indexOf(st) : 0);
    if (current !== 'glossary' || true) { const q = seqInfo(st, les); main.insertAdjacentHTML('afterbegin', locBar(q)); const pg = main.querySelector(':scope > div > nav.pager:not(.lp)'); if (pg && !les) pg.outerHTML = seqPager(q); }
    closePeek();
    { const t = (sec && document.getElementById(sec)) || (pendingJump && document.getElementById(pendingJump)); pendingJump = null;
      if (wasPop) window.scrollTo({ top: savedPos, behavior: 'instant' }); else if (t) t.scrollIntoView({ behavior: 'instant' }); else if (!keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
      const title = les ? les.title : st ? st.title : PAGE_NAMES[current] || 'Visión general';
      NAV.title[navIdx] = title + (t && !wasPop ? ': ' + secLabel(t) : ''); Object.keys(NAV.title).forEach(k => { if (+k > navIdx + 40) delete NAV.title[k]; }); navSave(); navChrome(title); spy(); }
{ const fv = $('#foot-v'); if (fv && window.TANDEM) fv.textContent = window.TANDEM.version; }
    if (st) initTutor(st);
  }

  document.addEventListener('change', e => {
    const k = e.target.dataset && e.target.dataset.ck; if (!k) return;
    state.done[k] = e.target.checked; save(); paintRail();
  });
  document.addEventListener('click', e => {
    const j = e.target.closest('[data-jump]');
    if (e.target.closest('#nav-back')) { history.back(); return; }
    { const tb = e.target.closest('[data-track]'); if (tb) { state.track = tb.dataset.track; save(); renderedKey = null; route(true); return; }
      const stk = e.target.closest('[data-settrack]'); if (stk) { state.track = stk.dataset.settrack; save(); }
      if (e.target.closest('[data-peek-close]')) { closePeek(); return; }
      const a = e.target.closest('#view a[href^="#"]'), x = a && !e.metaKey && !e.ctrlKey && xref(a);
      if (x) { e.preventDefault(); openPeek(x); return; }
      if (!e.target.closest('#peek')) closePeek(); }
    if (e.target.closest('#nav-top')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (j) { e.preventDefault(); const t = document.getElementById(j.dataset.jump);
      if (t) { const h = '#' + current + (curLesson ? '/' + curLesson : '') + '/' + j.dataset.jump; if (location.hash === h) t.scrollIntoView({ behavior: 'smooth' }); else location.hash = h; } else if (j.dataset.jump.startsWith('l-') && current && current !== 'map') location.hash = '#' + current + '/' + j.dataset.jump.slice(2);
      return; }
    const go = e.target.closest('[data-goto]');
    if (go) { e.preventDefault(); const h = (go.getAttribute('href') || '#map') + '/' + go.dataset.goto; if (location.hash === h) { const t = document.getElementById(go.dataset.goto); if (t) t.scrollIntoView({ behavior: 'smooth' }); } else location.hash = h; return; }
    const lt = e.target.closest('[data-labtutor]');
    if (lt) { if (tutorSend) tutorSend(lt.dataset.labtutor); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) {
      const txt = cp.closest('.prompt').querySelector('pre').textContent;
      const done = ok => { cp.textContent = ok ? 'Copiado' : 'Selecciona y copia'; setTimeout(() => { cp.textContent = 'Copiar'; }, 1600); };
      try { navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); } catch (err) { done(false); }
      return;
    }
    const o = e.target.closest('.q [data-opt]'); if (!o) return;
    const box = o.closest('.q'), k = box.dataset.q; if (state.quiz[k] !== undefined) return;
    state.quiz[k] = +o.dataset.opt; save();
    const st = stages.find(s => k.startsWith(s.id + '/')), q = st.quiz.find(x => key(st, x.id) === k);
    box.outerHTML = renderQ(st, q);
  });
  let INDEX = null;
  const buildIndex = () => stages.flatMap((st, i) => st.lessons.map((l, k) => ({ st, i, l, k, text: (l.title + ' ' + (l.q || '') + ' ' + l.body.replace(/<[^>]+>/g, ' ') + ' ' + ((LABS[st.id + '/' + l.id] || {}).title || '')).toLowerCase() })));
  document.addEventListener('input', e => {
    if (e.target.id !== 'find-q') return;
    INDEX = INDEX || buildIndex();
    const q = e.target.value.trim().toLowerCase(), out = $('#find-out');
    if (q.length < 2) { out.innerHTML = ''; return; }
    const hits = INDEX.filter(x => x.text.includes(q)).sort((a, b) => (b.l.title.toLowerCase().includes(q) ? 1 : 0) - (a.l.title.toLowerCase().includes(q) ? 1 : 0)).slice(0, 10);
    out.innerHTML = hits.length ? hits.map(x => `<li><div><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}</b></a></div><span>Capítulo ${x.i} · ${esc(x.st.title)} · lección ${x.i}.${x.k + 1}${x.l.q ? ' · ' + esc(x.l.q) : ''}</span></li>`).join('') : '<li><span>Ninguna lección menciona eso. Prueba el <a href="#glossary">glosario</a>.</span></li>';
  });
  document.addEventListener('input', e => {
    if (e.target.id !== 'gl-q') return;
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.gloss > div').forEach(d => { d.hidden = !!q && !d.dataset.t.includes(q); });
  });
  // the sidebar: search, and the phone menu
  const navOpen = on => { document.body.classList.toggle('nav-open', on); const b = $('#menu-btn'); if (b) b.setAttribute('aria-expanded', on); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#menu-btn, #rail-close, #scrim, .rail a'); if (!t) return; navOpen(t.id === 'menu-btn' && !document.body.classList.contains('nav-open')); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { navOpen(false); closePeek(); } });
  document.addEventListener('input', e => {
    if (e.target.id !== 'rail-q') return;
    INDEX = INDEX || buildIndex();
    const q = e.target.value.trim().toLowerCase(), out = $('#rail-hits');
    document.body.classList.toggle('searching', q.length >= 2);
    if (q.length < 2) { out.innerHTML = ''; return; }
    const hits = INDEX.filter(x => x.text.includes(q)).sort((a, b) => (b.l.title.toLowerCase().includes(q) ? 1 : 0) - (a.l.title.toLowerCase().includes(q) ? 1 : 0)).slice(0, 8);
    out.innerHTML = hits.length ? hits.map(x => `<li><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}</b><small>Capítulo ${x.i} · ${esc(x.st.short || x.st.title)}</small></a></li>`).join('') : '<li class="none">Ninguna lección menciona eso.</li>';
  });
  window.addEventListener('hashchange', () => { route(false, true); const q = $('#rail-q'); if (q && q.value) { q.value = ''; $('#rail-hits').innerHTML = ''; document.body.classList.remove('searching'); } });

  // Markdown export gets the checklist with the viewer's ticks.
  addEventListener('claude:export', e => {
    try { e.detail.setRows('.checks', stages.flatMap((st, i) => st.checklist.map(c => ({ Chapter: i + ' · ' + st.title, Skill: c[1], Done: state.done[key(st, c[0])] ? 'sí' : 'no' })))); } catch (err) { /* optional */ }
  });

  function start(d) {
    loadLocal(); merge(d);
    buildRail(); buildLangs(); route(true); initRemote();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => state);
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
