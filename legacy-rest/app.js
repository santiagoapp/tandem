// Shell: routing, rendering, progress, sync and the tutor.
(function () {
  const { overview, stages } = window.PATH, DEMOS = window.PATH_DEMOS, LABS = window.PATH_LABS || {}, VIS = window.PATH_VIS || {};
  const FLAWS = window.PATH_FLAWS || {}, T = window.PATH_THREAD || { STOPS: {}, LOOP: [], PARTS: [] };
  const MODES = { coach: ['Coach', 'AI asks, you answer'], spar: ['Sparring partner', 'you build, AI critiques'], build: ['Builder', 'AI builds from your spec, you verify'], adversary: ['Adversary', 'AI sets the trap, you find it'] };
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
      try { await remoteDoc.set({ v: 1, done: state.done, quiz: state.quiz, skill: state.skill }); setSync('Progress saved to your account'); }
      catch (e) { setSync('Saved in this browser only'); }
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
      remoteDoc = doc; setSync('Progress syncs to your account');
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
      $('small', a).textContent = `${d}/${t}`; a.setAttribute('aria-label', `Chapter ${i}: ${st.title}. ${d} of ${t} skills checked.`);
      a.toggleAttribute('aria-current', false); if (current === st.id) a.setAttribute('aria-current', 'page');
    });
    { const cp = $('.stop[data-id="path"] small'); if (cp) cp.textContent = `${coreKeys().filter(labDone).length}/${coreKeys().length}`; }
    ['map', 'method', 'agents', 'estimate', 'path', 'tests', 'glossary'].forEach(x => { const h = $(`.stop[data-id="${x}"]`); if (h) { h.removeAttribute('aria-current'); if (current === x) h.setAttribute('aria-current', 'page'); } });
    const sc = $('#std-score'), M = window.PATH_METHOD;
    if (sc && M) { const n = M.RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length; $('b', sc).textContent = `${n} of ${M.RULES.length} rules kept`; }
    $('#overall-bar').style.width = (T ? D / T * 100 : 0) + '%';
    $('#overall-text').textContent = `${D} of ${T} skills checked off`;
    const labKeys = Object.keys(LABS), labsDone = labKeys.filter(k => state.done['lab/' + k]).length;
    $('#labs-text').textContent = `${labsDone} of ${labKeys.length} AI labs done`;
  }
  const RAIL_IC = {"estimate":"<path d=\"M4 16V9M10 16V4M16 16v-5\"/><path d=\"M3 16.5h14\"/>","map":"<circle cx=\"10\" cy=\"10\" r=\"6.5\"/><circle cx=\"10\" cy=\"10\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/>","method":"<circle cx=\"7.5\" cy=\"10\" r=\"4.5\"/><circle cx=\"12.5\" cy=\"10\" r=\"4.5\"/>","agents":"<circle cx=\"10\" cy=\"4.5\" r=\"2\"/><circle cx=\"4.5\" cy=\"15\" r=\"2\"/><circle cx=\"15.5\" cy=\"15\" r=\"2\"/><path d=\"M9 6.3L5.5 13.2M11 6.3l3.5 6.9M6.5 15h7\"/>","path":"<path d=\"M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5\"/>","tests":"<path d=\"M4 10.5l4 4 8-9\"/>","glossary":"<path d=\"M4 15l3.5-10L11 15M5.2 11.8h4.6\"/><circle cx=\"14.5\" cy=\"12.5\" r=\"2.5\"/><path d=\"M17 10v5\"/>"};
  const RAIL_STD = [['map', 'Overview', '#1D1D1F'], ['method', 'The method', '#D93F24'], ['agents', 'Agents at work', '#7B4BD6'], ['estimate', 'Estimate a project', '#A86200'], ['tests', 'Field tests', '#1E7F5C'], ['path', 'The core path', '#1F5FBF'], ['glossary', 'Glossary', '#8E8E93']];
  function buildRail() {
    const row = ([id, label, col]) => `<li><a class="stop" data-id="${id}" href="#${id}"><span class="ic" style="background:${col}"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RAIL_IC[id]}</svg></span><b>${label}</b><small></small></a></li>`;
    $('#stops').innerHTML = `<li class="rail-h">The standard</li>` + RAIL_STD.slice(0, 5).map(row).join('') + `<li class="rail-h">Learn it</li>` + RAIL_STD.slice(5).map(row).join('') + `<li class="rail-h">Curriculum</li>` +
      stages.map((st, i) => `<li><a class="stop" data-id="${st.id}" href="#${st.id}" style="--line:var(--l-${st.line})" title="Chapter ${i}: ${esc(st.title)}"><span class="roundel"><b>${i}</b></span><b>${esc(st.short || st.title)}</b><small></small></a></li>`).join('');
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
      h += `<a href="#${st.id}" aria-label="Chapter ${i}: ${esc(st.title)}, ${d} of ${t} done"><circle cx="${x}" cy="${y}" r="17" fill="${full ? `var(--l-${st.line})` : 'var(--surface)'}" stroke="var(--l-${st.line})" stroke-width="5"/>
        <text class="code" x="${x}" y="${y + 4}" text-anchor="middle" ${full ? 'style="fill:var(--surface)"' : ''}>${i}</text>
        <text x="${x}" y="${y + 42}" text-anchor="middle" font-size="13.5" font-weight="600">${esc(st.short)}</text>
        <text x="${x}" y="${y + 59}" text-anchor="middle" font-size="11" style="fill:var(--muted)">${esc(st.time.split(',')[0])}</text></a>`;
    });
    return `<svg viewBox="0 0 ${W} 290" role="img" aria-label="Curriculum map with ${n} chapters from learning how to learn to the capstone">${h}</svg>`;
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
    return `<div class="col" style="--line:var(--signal)"><header class="st-head"><div class="meta"><span class="pill solid">Reference</span><span class="pill">${G.length} terms</span></div>
      <h1>Glossary</h1><p class="lede">The words this standard uses, in plain language, with the chapter where each is taught.</p>
      <div class="ctl"><label for="gl-q">Filter <input type="text" id="gl-q" placeholder="type a word" autocomplete="off"></label></div></header>
      <dl class="gloss">${G.map(g => { const st = stages.find(x => x.id === g[2]); return `<div data-t="${esc((g[0] + ' ' + g[1]).toLowerCase())}"><dt>${esc(g[0])}</dt><dd>${esc(g[1])} ${st ? `<a href="#${st.id}">Chapter ${stages.indexOf(st)}</a>` : ''}</dd></div>`; }).join('')}</dl>
      <nav class="pager"><a href="#map">← Overview</a></nav></div>`;
  }
  const nLessons = () => stages.reduce((a, x) => a + x.lessons.length, 0);
  const loopBar = on => `<ol class="loopbar" aria-label="The ten stages of the loop">${T.LOOP.map((n, k) => `<li class="${on.includes(k) ? 'on' : ''}">${esc(n)}${on.includes(k) ? '<span class="vh"> (trained here)</span>' : ''}</li>`).join('')}</ol>`;
  // ---- ranking and the core path
  const RANK = { core: ['Core', 'The standard depends on it'], depth: ['Depth', 'Sharpens your judgment'], ref: ['Reference', 'Open it when the need arises'] };
  const byKey = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? { st, l, i: stages.indexOf(st), k } : null; };
  const labDone = k => !!state.done['lab/' + k];
  const ALL = stages.flatMap((st, i) => st.lessons.map(l => ({ st, l, i, k: st.id + '/' + l.id })));
  const CORE_ORDER = (() => { const set = new Set(T.coreKeys || []), ks = ALL.filter(x => set.has(x.k)).map(x => x.k); ks.forEach((k, n) => { const x = byKey(k); if (x) x.l.coreAt = n; }); return ks; })();
  const coreKeys = () => CORE_ORDER;
  const STD_ORDER = ['map', 'method', 'agents', 'estimate', 'tests'];
  // where a page sits in its sequence, and what comes before and after it
  function seqInfo(st, les) {
    const lk = x => ({ href: '#' + x.k, title: x.l.title, sub: x.l.q || '', where: 'Lesson ' + x.i + '.' + (x.st.lessons.indexOf(x.l) + 1) });
    if (st && les) { const key = st.id + '/' + les.id, i = stages.indexOf(st), k = st.lessons.indexOf(les), core = state.track === 'core';
      const fin = { href: '#' + st.id + '/finish', title: 'Finish Chapter ' + i + ': project and self-check', sub: stages[i + 1] ? 'Then Chapter ' + (i + 1) + ' · ' + stages[i + 1].title : '', where: 'End of the chapter' };
      if (core) { const keys = coreKeys(), at = keys.indexOf(key), p = ALL.findIndex(x => x.k === key), pos = k2 => ALL.findIndex(x => x.k === k2);
        const prevK = at >= 0 ? keys[at - 1] : keys.filter(k2 => pos(k2) < p).pop(), nextK = at >= 0 ? keys[at + 1] : keys.find(k2 => pos(k2) > p);
        return { crumbs: [['#' + st.id, 'Chapter ' + i + ' · ' + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: at >= 0 ? 'Core lesson ' + (at + 1) + ' of ' + keys.length : 'Not a core lesson', frac: at >= 0 ? (at + 1) / keys.length : 0,
          prev: prevK ? lk(byKey(prevK)) : { href: '#path', title: 'The core path', where: 'Back to' }, next: nextK ? lk(byKey(nextK)) : { href: '#path', title: 'Core path complete', sub: 'Take the depth lessons next', where: 'Done' }, track: true }; }
      return { crumbs: [['#' + st.id, 'Chapter ' + i + ' · ' + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: 'Lesson ' + (k + 1) + ' of ' + st.lessons.length, frac: (k + 1) / st.lessons.length,
        prev: k > 0 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k - 1].id)) : { href: '#' + st.id, title: 'Chapter ' + i + ' · ' + st.title, where: 'Back to' }, next: k < st.lessons.length - 1 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k + 1].id)) : fin, track: true }; }
    if (st) { const i = stages.indexOf(st), a = stages[i - 1], b = stages[i + 1], first = st.lessons[0];
      return { crumbs: [['#map/s-route', 'Curriculum'], [null, 'Chapter ' + i + ' · ' + st.title]], pos: 'Chapter ' + i + ' of ' + (stages.length - 1), frac: (i + 1) / stages.length,
        prev: a ? { href: '#' + a.id, title: a.title, where: 'Chapter ' + (i - 1) } : { href: '#map', title: 'Overview', where: 'Back to' },
        next: first ? { href: '#' + st.id + '/' + first.id, title: first.title, sub: first.q || '', where: 'First lesson' } : b ? { href: '#' + b.id, title: b.title, where: 'Chapter ' + (i + 1) } : null }; }
    const n = STD_ORDER.indexOf(current); if (n < 0) return { crumbs: [['#map', 'Tandem'], [null, PAGE_NAMES[current] || '']], pos: '', frac: 0, prev: { href: '#map', title: 'Overview', where: 'Back to' }, next: null };
    const pg = k => k ? { href: '#' + k, title: PAGE_NAMES[k], where: 'The standard' } : null;
    return { crumbs: [['#map', 'The standard'], [null, PAGE_NAMES[current]]], pos: 'Part ' + (n + 1) + ' of ' + STD_ORDER.length, frac: (n + 1) / STD_ORDER.length, prev: pg(STD_ORDER[n - 1]), next: pg(STD_ORDER[n + 1]) || { href: '#path', title: 'The core path', where: 'Then learn it' } };
  }
  function locBar(q) {
    return `<nav class="locbar" aria-label="Where you are"><div class="lb-where">${q.crumbs.map(c => c[0] ? `<a href="${c[0]}">${esc(c[1])}</a><span aria-hidden="true">›</span>` : `<b>${esc(c[1])}</b>`).join('')}</div>
      ${q.track ? `<div class="lb-track" role="group" aria-label="Which lessons Next moves through"><button data-track="all" aria-pressed="${state.track !== 'core'}">All lessons</button><button data-track="core" aria-pressed="${state.track === 'core'}">Core only</button></div>` : ''}
      <span class="lb-pos">${esc(q.pos)}</span>
      ${q.prev ? `<a class="lb-btn" href="${q.prev.href}" title="${esc(q.prev.title)}" aria-label="Previous: ${esc(q.prev.title)}">‹</a>` : '<span class="lb-btn off" aria-hidden="true">‹</span>'}${q.next ? `<a class="lb-btn fw" href="${q.next.href}" title="${esc(q.next.title)}">Next ›</a>` : '<span class="lb-btn off fw" aria-hidden="true">Next ›</span>'}
      <i class="lb-bar" style="width:${Math.round(q.frac * 100)}%"></i></nav>`;
  }
  const seqPager = q => `<nav class="pager lp">${q.prev ? `<a href="${q.prev.href}"><small>← ${esc(q.prev.where || 'Previous')}</small><b>${esc(q.prev.title)}</b></a>` : '<span></span>'}${q.next ? `<a class="fw" href="${q.next.href}"><small>Next: ${esc(q.next.where || '')} →</small><b>${esc(q.next.title)}</b>${q.next.sub ? `<span>${esc(q.next.sub)}</span>` : ''}</a>` : ''}</nav>`;
  const nextCore = () => { const k = coreKeys().find(x => !labDone(x)); return k ? byKey(k) : null; };
  const rankCount = r => stages.reduce((a, st) => a + st.lessons.filter(l => l.rank === r).length, 0);
  const tag = l => l.rank ? `<span class="rk ${l.rank}" title="${RANK[l.rank][1]}">${RANK[l.rank][0]}</span>` : '';
  const passes = () => `<ol class="passes">
      <li class="core"><span class="eyebrow">First pass</span><b>The core path</b><span>${rankCount('core')} lessons, read in the order of the cycle. Enough to work to the standard on a real team. About 35 hours with the labs.</span><a href="#path">Walk the core path →</a></li>
      <li class="depth"><span class="eyebrow">Second pass</span><b>Depth</b><span>${rankCount('depth')} lessons that sharpen the judgment the core asks of you: how the web, data, architecture, models and money work underneath. Take each chapter's depth lessons after its core ones.</span></li>
      <li class="ref"><span class="eyebrow">When you need it</span><b>Reference</b><span>${rankCount('ref')} lessons to open when the need arises: specialised algorithms, the evidence on learning, and career material. Know they exist; read them on demand.</span></li></ol>`;
  function renderPath() {
    const keys = coreKeys(), done = keys.filter(labDone).length, nx = nextCore(); let n = 0;
    return `<div class="col" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">The walk-through</span><span class="pill">${keys.length} core lessons</span><span class="pill">${done} done</span></div>
        <h1>The core path</h1><p class="lede">The shortest way to working to the standard: ${keys.length} lessons, in chapter order, taking from each chapter only what the standard cannot do without. Each says which stage of the cycle it serves.</p></header>
      <section class="block"><h2><small>How to walk it</small>Three passes, in this order</h2>${passes()}
        <div class="prose"><p><strong>On each lesson, the same five moves:</strong> read the idea, operate every picture until you can predict it, see where it lives in the neobank, do the lab with your assistant, and run the check. A lesson counts as done when its lab check passes, not when you reach the bottom of the page.</p></div>
        ${nx ? `<a class="next" href="#${nx.k}"><span class="eyebrow">${done ? 'Continue the core path' : 'Start here'} · step ${keys.indexOf(nx.k) + 1} of ${keys.length}</span><b>${esc(nx.l.title)}</b><span>${esc(nx.l.q || '')}</span></a>` : '<div class="next"><span class="eyebrow">Core path complete</span><b>You have done every core lab.</b><span>Take the second pass: the depth lessons at each chapter.</span></div>'}</section>
      <section class="block"><h2><small>Before you start</small>Read the two normative parts</h2>
        <ol class="path"><li><a href="#map" data-goto="s-loop"><i>·</i><span><b>The cycle</b><small>Ten stages, who does each, and the security duty at every one. Play it round once.</small></span><em></em></a></li>
        <li><a href="#method"><i>·</i><span><b>Tandem, the method</b><small>How people, teams and agents work together: roles, risk tiers, the watch, the manager agent and twenty-five rules.</small></span><em></em></a></li></ol></section>
      ${stages.map((st, i) => { const ls = keys.map(byKey).filter(x => x.st === st); return ls.length ? `<section class="part"><h3><span>Chapter ${i}</span>${esc(st.title)}</h3><ol class="path">${ls.map(x => `<li class="${labDone(x.k) ? 'done' : ''}"><a href="#${x.k}" data-settrack="core"><i>${x.l.coreAt + 1}</i><span><b>${esc(x.l.title)}</b><small>${esc(x.l.q || '')}</small><small class="from">Serves: ${esc(x.l.serves || '')}</small></span><em>${labDone(x.k) ? 'lab done' : ''}</em></a></li>`).join('')}</ol></section>` : ''; }).join('')}
      <section class="block"><h2><small>After the core</small>The second pass, chapter by chapter</h2>
        <div class="tablewrap"><table class="plan"><tr><th>Chapter</th><th>Depth lessons</th><th>Reference</th></tr>${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a></td><td>${st.lessons.filter(l => l.rank === 'depth').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join('; ') || '—'}</td><td>${st.lessons.filter(l => l.rank === 'ref').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join('; ') || '—'}</td></tr>`).join('')}</table></div></section>
      <nav class="pager"><a href="#map">← The standard</a><a href="#method">The method →</a></nav></div>`;
  }
  function renderOverview() {
    const o = overview, nx = nextStep();
    return `<div class="col wide" style="--line:var(--signal)">
      <header class="hero"><span class="eyebrow">An open standard for software engineers · version ${window.TANDEM.version} · ${window.TANDEM.date}</span>
        <h1>AI writes the code. <em>You</em> answer for it.</h1>
        <p class="lede">Agents made producing code cheap. What is paid for now is everything around the code: choosing the right approach, proving the result is right, keeping it secure, and deciding what is worth building. This is a standard for doing that work, for a new generation of engineers and the teams they join. It has four parts, and each is something you can operate, not only read.</p>
        <div class="three four4">
          <a href="#" data-jump="s-loop"><span class="eyebrow">1 · The cycle</span><b>DevSecOps with AI in it</b><span>Ten stages in a circle. Security and evidence at every one. A person is required at three and reviews by risk at a fourth.</span></a>
          <a href="#method"><span class="eyebrow">2 · The method</span><b>Tandem</b><span>How people, teams and agents work together: roles, risk tiers, the watch over what is running, a manager agent that knows when to ask a person, and twenty-five rules to check a team against.</span></a>
          <a href="#" data-jump="s-product"><span class="eyebrow">3 · The reference product</span><b>A small neobank, run with agents</b><span>Five people and their agents run a bank for freelancers paid from abroad, on stablecoin rails. Agents do the mechanical work that used to fill whole departments. Every lesson says where its idea lives in it.</span></a>
          <a href="#" data-jump="s-route"><span class="eyebrow">4 · The curriculum</span><b>${stages.length} chapters, ${nLessons()} lessons</b><span>What an engineer has to know to work this way, in the order that makes handing work to agents safe.</span></a>
        </div></header>
      <section class="block" id="s-loop"><h2><small>1 · The cycle</small>Development, security and operations, as one cycle</h2>
        <p style="max-width:760px">Generating code is no longer the slow part, so the work is organised around proof. Each stage has an owner, a security duty and a piece of evidence, and the last stage feeds the first: whatever went wrong becomes a test or a rule for the next turn. Every chapter of the curriculum says which stages it trains.</p>
        <figure class="demo" data-demo="aiCycle"></figure>
        <p style="max-width:760px">The agents are the fast part. Follow one change round the cycle and add up the minutes: the machines finish in under an hour, and the change still takes most of a day, because it waits for people to decide.</p>
        <figure class="demo" data-demo="cycleTime"></figure>
        <a class="next alt" href="#estimate"><span class="eyebrow">For whoever plans the work</span><b>Estimate a project</b><span>Count the changes by risk tier, describe the team, and get the time, the cost, whose hours they are and what must be in place.</span></a></section>
      <section class="block" id="s-method"><h2><small>2 · The method</small>Tandem: how people and agents work together</h2>
        <p style="max-width:760px">The cycle says what happens to one change. The method says how a team runs many of them towards a result: who answers for what, how much attention each change gets, and what the team looks at every week. It is assembled from the parts of Shape Up, Kanban, Extreme Programming, continuous discovery, DevSecOps and site reliability engineering that still hold when a model writes most of the code.</p>
        <figure class="demo" data-demo="threeLoops"></figure>
        <a class="next" href="#method"><span class="eyebrow">Part 2 of the standard</span><b>Read the whole method</b><span>Six profiles, four roles, four risk tiers, the watch, and twenty-five rules to check your team against.</span></a>
        <a class="next alt" href="#agents"><span class="eyebrow">New in version 2.1</span><b>Agents at work</b><span>Where feedback enters at every stage, how work is cut to fit an agent's context, the manager agent, the nine triggers that send a decision to a person, and the standard's known weak points.</span></a>
        <a class="next alt" href="#tests"><span class="eyebrow">How we know</span><b>The field tests</b><span>Version 1.0 was tested against real incidents, real projects and a live build experiment. It cleanly caught very few. Every version since was written from what that showed.</span></a></section>
      <section class="block" id="s-product"><h2><small>3 · The reference product</small>One product, built to the standard</h2>
        <figure class="demo" data-demo="anatomy"></figure>
        <p style="max-width:760px">The bottom row of that map is where a bank's headcount used to go. Each of those jobs was mostly reading, matching and drafting, and that is now agent work. What stays with the five people is every decision that can hurt a customer.</p>
        <figure class="demo" data-demo="opsDesk"></figure>
        <p style="max-width:760px">That is the product standing still. Below is the same product changing: one feature, payment links, taken round the cycle from a freelancer's complaint to a measured result, with the prompt used at each step.</p>
        <figure class="demo" data-demo="journey"></figure></section>
      <section class="block" id="s-route"><h2><small>4 · The curriculum</small>Ten chapters, in the order that makes handing over safe</h2>
        <p style="max-width:760px">The chapters hold everything an engineer needs, grouped by subject and ordered by one principle: <strong>hand over more as your ability to check the result grows.</strong> You do not have to read them front to back. Every lesson is ranked, and the core path below cuts across the chapters in the order of the cycle.</p>
        <div class="routemap">${routeMapSvg()}</div>
        <h3 class="h3">How to walk it: ranked by what the standard depends on</h3>${passes()}
        ${(() => { const c = nextCore(), keys = coreKeys(); return c ? `<a class="next" href="#${c.k}"><span class="eyebrow">${keys.some(labDone) ? 'Continue the core path' : 'Your first step'} · ${keys.indexOf(c.k) + 1} of ${keys.length}</span><b>${esc(c.l.title)}</b><span>${esc(c.l.q || '')}</span></a>` : '<a class="next" href="#path"><span class="eyebrow">Core path complete</span><b>Take the second pass</b><span>The depth lessons, chapter by chapter.</span></a>'; })()}
        <div class="tablewrap"><table class="plan spine"><tr><th>Chapter</th><th>You learn to</th><th>Stages of the cycle it trains</th><th>What the neobank gains</th></tr>
        ${stages.map((st, i) => { const t = T.STOPS[st.id] || { loop: [], app: '' }; return `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a><br><span class="src">${esc(st.time)}</span></td><td>${esc(st.tagline)}</td><td>${t.loop.length === T.LOOP.length ? 'All ten' : t.loop.length ? t.loop.map(k => esc(T.LOOP[k])).join(', ') : 'Introduces the cycle'}</td><td>${esc(t.app)}</td></tr>`; }).join('')}</table></div></section>
      <section class="block"><h2><small>How every lesson works</small>The same five moves, ${nLessons()} times</h2>
        <ol class="moves"><li><b>A question</b><span>The problem the lesson exists to answer, in plain words.</span></li><li><b>A picture you operate</b><span>An animation or diagram to step through until you can predict it.</span></li><li><b>In the neobank</b><span>Where the idea lives in a real product, and what went wrong without it.</span></li><li><b>An AI lab</b><span>A task you do with an assistant or coding agent, with a prompt to adapt.</span></li><li><b>A check you run</b><span>Something you verify yourself. The lab is not done until it passes.</span></li></ol>
        <p style="max-width:760px">You use AI in every lab, from the first day. What changes along the way is who does the thinking. Each lab is marked with one of four modes, moving from mostly Coach at the start to mostly Builder at the end.</p>
        <div class="cards four">${o.modes.map(m => `<div class="fact"><span class="eyebrow">${m[2]}</span><span class="n" style="font-size:26px">${m[1]}</span><p>${m[3]}</p></div>`).join('')}</div></section>
      <section class="block" style="max-width:760px"><h2><small>Start here</small>Three steps for today</h2>
        <ol class="rules">${o.start.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}</ol></section>
      <section class="block"><h2><small>Find your chapter</small>Rate yourself, unaided</h2><figure class="demo" data-demo="radar"></figure></section>
      <section class="block" style="max-width:760px"><h2><small>Looking for something?</small>Find a lesson</h2>
        <div class="ctl"><label for="find-q" style="flex:1">Search ${nLessons()} lessons <input type="text" id="find-q" placeholder="for example: index, prompt injection, retention" autocomplete="off" style="flex:1;min-width:0"></label></div>
        <ul class="res" id="find-out" aria-live="polite"></ul>
        <p class="src">Stuck on a word? The <a href="#glossary">glossary</a> explains the standard's terms in plain language.</p></section>
      <section class="block" style="max-width:760px"><h2><small>Habits</small>Six rules for learning with AI</h2>
        <ol class="rules">${o.rules.map(s => `<li><div><b>${s[0]}</b> ${s[1]}</div></li>`).join('')}</ol></section>
      <details class="fold big"><summary><small>Your pace</small>How long it takes: a planner, a normal week, and the timetable</summary>
        <section class="block"><figure class="demo" data-demo="planner"></figure></section>
        <section class="block" style="max-width:760px"><h3>What fifteen hours in a week looks like</h3>
        <div class="tablewrap"><table class="plan"><tr><th>Block</th><th>Hours</th><th>What you do</th></tr>
        <tr><td>Lessons and pictures</td><td class="num">3</td><td>Two or three lessons. Operate each picture until you can predict what it will do.</td></tr>
        <tr><td>AI labs</td><td class="num">4</td><td>One lab per lesson, with your assistant or coding agent. Run the check at the end of each.</td></tr>
        <tr><td>Milestone project</td><td class="num">5</td><td>Build the chapter's project. This is where most of the learning happens.</td></tr>
        <tr><td>Unaided block</td><td class="num">2</td><td>Assistant closed. Rebuild something from earlier in the week, or debug by hand.</td></tr>
        <tr><td>Review and write</td><td class="num">1</td><td>Spaced self-quiz on older material, update your wrong log, write one short note in public.</td></tr></table></div></section>
        <section class="block"><h3>The curriculum at a glance</h3>
        <div class="tablewrap"><table class="plan"><tr><th>Chapter</th><th>Time</th><th>How to use AI here</th><th>You leave when</th></tr>
        ${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.title)}</b></a></td><td class="num">${esc(st.time)}</td><td>${esc(st.ai)}</td><td>${esc(st.exit)}</td></tr>`).join('')}</table></div>
        <p class="src">Times are hours of your own attention, estimated per lesson, and have not been measured on real learners. The whole core path is about ${Math.round(stages.reduce((a, st) => a + ((st.hours || {}).core || 0), 0))} hours. Chapters overlap in practice: security and product habits start early and deepen later.</p></section></details>
      <details class="fold big"><summary><small>Why the standard exists</small>The evidence: what changed in the market, and what it can't tell you yet</summary>
        <section class="block"><div class="cards">${o.facts.map(f => `<div class="fact"><span class="n">${f[0]}</span><p>${f[1]}</p><small>${f[2]}</small></div>`).join('')}</div>
        <div class="prose" style="max-width:760px">${o.marketNote}</div></section>
        <section class="block" style="max-width:760px"><h3>Skills, ranked by how much they now set you apart</h3>
        <ol class="rules">${o.skills.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}</ol>
        <p class="src">This ranking is an inference from the evidence above, not a survey result.</p></section>
        <section class="block"><h3>How the daily work changed</h3>
        <div class="tablewrap"><table class="plan"><tr><th></th><th>The older way</th><th>How it is done now</th></tr>
        ${o.shift.map(r => `<tr><td><b>${r[0]}</b></td><td style="color:var(--muted)">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">The left column still matters as a foundation: you can't review what you could never have understood. The curriculum teaches both, in the order that makes the right column safe.</p></section>
        <section class="block" style="max-width:760px"><h3>What the evidence can't tell you yet</h3><div class="prose">${o.limits}</div></section></details>
    </div>`;
  }

  // -------------------------------------------------------------- station
  // A lesson's figures. A body may place one where it is discussed with <!--fig:name-->; the rest follow the text.
  function lessonBody(st, l) {
    const k = st.id + '/' + l.id, figs = [];
    const fig = (name, key) => figs.push({ name, html: name === 'kit' ? `<details class="fold proof"><summary>Optional proof, with code: a model gets this wrong, and a test catches it</summary><figure class="demo" data-demo="kit" data-key="${key}"></figure></details>` : `<figure class="demo" data-demo="${name}"${key ? ` data-key="${key}"` : ''}></figure>` });
    if (l.demo) fig(l.demo); if (VIS[k]) fig(VIS[k], k); (l.more || []).forEach(m => fig(m[0], m[1])); if (FLAWS[k]) fig('flaw', k);
    const body = l.body.replace(/<!--fig:(\w+)-->/g, (m, n) => { const f = figs.find(x => !x.used && x.name === n); if (!f) return ''; f.used = true; return f.html; });
    return `<div class="prose">${body}</div>${figs.filter(f => !f.used).map(f => f.html).join('')}`;
  }
  const tutorHtml = () => `<section class="tutor" hidden><h3>Ask the tutor about this chapter</h3><p class="src">Answers come from Claude and follow the attempt-first rule: expect a question back before an answer.</p><div class="log" aria-live="polite"></div>
        <div class="ctl"><button class="btn" data-ask="Quiz me on this chapter. Ask one question at a time and wait for my answer.">Quiz me</button><button class="btn" data-ask="Give me one practice exercise for this chapter that I should solve without AI. Do not include the solution.">Give me an exercise</button><button class="btn" data-ask="Show me a short, flawed piece of AI-written code or design related to this chapter and ask me to find the flaw. Do not reveal it yet.">Find the flaw</button></div>
        <form><label for="tutor-q" class="src" style="flex-basis:100%">Your question or answer</label><textarea id="tutor-q" placeholder="Explain what you tried, or answer the tutor's question"></textarea><button class="btn primary">Send</button></form></section>`;
  const partsOf = st => (T.STOPS[st.id] && T.STOPS[st.id].parts) || [['Lessons', '', st.lessons.map(l => l.id)]];
  function renderStage(st) {
    const i = stages.indexOf(st), prev = stages[i - 1], next = stages[i + 1], t = T.STOPS[st.id], parts = partsOf(st);
    const labsDone = st.lessons.filter(l => state.done['lab/' + st.id + '/' + l.id]).length;
    return `<div class="col" style="--line:var(--l-${st.line})">
      <header class="st-head"><div class="meta"><span class="pill solid">Chapter ${i}</span><span class="pill">${esc(st.lineName)}</span><span class="pill">${esc(st.time)}</span></div>
        <h1>${esc(st.title)}</h1><p class="lede">${esc(st.tagline)}</p></header>
      ${t ? `<section class="spine"><p class="arrive">${esc(t.arrive)}</p>
        <div class="sp"><h2>In the cycle</h2>${loopBar(t.loop)}<p>${esc(t.role)}</p></div>
        <div class="sp"><h2>In the neobank</h2><p>${esc(t.app)}</p></div>
        <div class="sp"><h2>How you use AI here</h2><p>${esc(st.ai)}</p></div></section>` : ''}
      <section class="block"><h2><small>Why this chapter</small>Why it matters now</h2><div class="prose">${st.why}</div></section>
      <section class="block"><h2><small>The lessons · ${labsDone} of ${st.lessons.length} labs done</small>${st.lessons.length} lessons in ${parts.length} parts</h2>
        <p class="src">${st.lessons.filter(l => l.rank === 'core').length} core, ${st.lessons.filter(l => l.rank === 'depth').length} depth, ${st.lessons.filter(l => l.rank === 'ref').length} reference. Core lessons are on <a href="#path">the core path</a>; take the depth lessons on your second pass.</p>
        ${parts.map((p, pk) => `<div class="part"><h3><span>Part ${pk + 1}</span>${esc(p[0])}</h3>${p[1] ? `<p>${esc(p[1])}</p>` : ''}<ol class="path">${p[2].map(id => { const l = st.lessons.find(x => x.id === id), k = st.lessons.indexOf(l), done = state.done['lab/' + st.id + '/' + id]; return l ? `<li class="${done ? 'done' : ''}"><a href="#${st.id}/${l.id}"><i>${i}.${k + 1}</i><span><b>${esc(l.title)} ${tag(l)}</b>${l.q ? `<small>${esc(l.q)}</small>` : ''}</span><em>${done ? 'lab done' : ''}</em></a></li>` : ''; }).join('')}</ol></div>`).join('')}</section>
      <aside class="callout"><h3>Using AI in this chapter: ${esc(st.ai)}</h3><div class="cols"><div class="do"><h4>Do</h4><ul>${st.aiDo.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="dont"><h4>Avoid</h4><ul>${st.aiDont.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></aside>
      <section class="project" id="finish"><span class="eyebrow">Milestone project</span><h3>${esc(st.project.title)}</h3><p>${esc(st.project.brief)}</p><ul>${st.project.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p><b>Exit check, unaided:</b> ${esc(st.exit)}</p></section>
      <section class="block"><h2><small>Track it</small>Can you do this without an assistant?</h2><ul class="checks">${st.checklist.map(c => `<li><label><input type="checkbox" id="ck-${st.id}-${c[0]}" data-ck="${key(st, c[0])}" ${state.done[key(st, c[0])] ? 'checked' : ''}><span>${esc(c[1])}</span></label></li>`).join('')}</ul></section>
      <section class="block"><h2><small>Retrieve it</small>Self-check</h2><div class="quiz">${st.quiz.map(q => renderQ(st, q)).join('')}</div></section>
      ${tutorHtml()}
      <section class="block"><h2><small>Go deeper</small>Resources</h2><ul class="res">${st.resources.map(r => `<li><div><a href="${esc(r[2])}"><b>${esc(r[0])}</b></a><span class="tag">${esc(r[4])}</span></div><span>${esc(r[1])}. ${esc(r[3])}</span></li>`).join('')}</ul></section>
      <nav class="pager">${prev ? `<a href="#${prev.id}">← ${i - 1} · ${esc(prev.title)}</a>` : '<a href="#map">← The standard</a>'}${next ? `<a href="#${next.id}">${i + 1} · ${esc(next.title)} →</a>` : '<a href="#map">Back to the route map →</a>'}</nav>
    </div>`;
  }
  function renderLesson(st, l) {
    const i = stages.indexOf(st), k = st.lessons.indexOf(l), prev = st.lessons[k - 1], next = st.lessons[k + 1], nextSt = stages[i + 1];
    const parts = partsOf(st), pk = parts.findIndex(p => p[2].includes(l.id)), part = parts[pk];
    return `<div class="col" style="--line:var(--l-${st.line})">
      <header class="st-head lh">
        <div class="meta"><span class="pill solid">Lesson ${i}.${k + 1}</span>${part ? `<span class="pill">Part ${pk + 1} · ${esc(part[0])}</span>` : ''}${tag(l)}${l.rank === 'core' ? `<a class="pill" href="#path">Core lesson ${l.coreAt + 1} of ${coreKeys().length} · serves ${esc(l.serves)}</a>` : ''}</div>
        <h1>${esc(l.title)}</h1>${l.q ? `<p class="lede q">${esc(l.q)}</p>` : ''}
        <ol class="five" aria-label="How to read this page"><li>Read the idea</li><li>Operate the pictures</li><li>Place it in the product</li><li>Do the lab with AI</li><li>Run the check</li></ol></header>
      <article class="lesson" id="l-${l.id}">${lessonBody(st, l)}
        ${l.app ? `<aside class="incase"><h2>In the neobank</h2><p>${esc(l.app)}</p><a href="#map" data-goto="s-product">See the whole product →</a></aside>` : ''}
        ${renderLab(st, l)}</article>
      ${tutorHtml()}
      ${seqPager(seqInfo(st, l))}
    </div>`;
  }
  function renderLab(st, l) {
    const lab = LABS[st.id + '/' + l.id]; if (!lab) return '';
    const m = MODES[lab.mode] || MODES.coach;
    return `<section class="ailab" data-mode="${lab.mode}"><div class="lab-top"><span class="pill solid">AI lab</span><span class="lab-mode"><b>${m[0]}</b> · ${m[1]}</span></div>
      <h4>${esc(lab.title)}</h4><ol>${lab.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${lab.prompt.split('\n---\n').map((pr, k, all) => `<div class="prompt"><div class="prompt-bar"><span>${all.length > 1 ? (k === 0 ? 'First prompt' : 'Then, as a separate message') : 'Prompt to adapt'}</span><button class="btn copy" data-copy>Copy</button></div><pre>${esc(pr)}</pre></div>`).join('')}
      <p class="verify"><b>You verify:</b> ${esc(lab.check)}</p>
      <div class="ctl"><label class="labdone"><input type="checkbox" id="lab-${st.id}-${l.id}" data-ck="lab/${st.id}/${l.id}" ${state.done['lab/' + st.id + '/' + l.id] ? 'checked' : ''}> I did this lab and ran the check</label>
      <button class="btn" data-labtutor="${st.id}/${l.id}" hidden>Walk me through this lab</button></div></section>`;
  }
  function renderQ(st, q) {
    const got = state.quiz[key(st, q.id)], answered = got !== undefined;
    // stable shuffle per question, so the right answer is not always in the same place
    let seed = [...key(st, q.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const order = q.opts.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (k + 1); [order[k], order[j]] = [order[j], order[k]]; }
    return `<div class="q" data-q="${key(st, q.id)}"><p class="qq">${esc(q.q)}</p><div class="opts">${order.map(k => `<button data-opt="${k}" class="${answered && k === q.a ? 'right' : answered && k === got ? 'wrong' : ''}">${esc(q.opts[k])}</button>`).join('')}</div>${answered ? `<p class="why"><b>${got === q.a ? 'Correct.' : 'Not quite.'}</b> ${esc(q.why)}</p>` : ''}</div>`;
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
    const sys = `You are a tutor inside a learning guide for software engineers in the AI era. Current chapter: "${st.title}". Topics covered: ${st.lessons.map(l => l.title).join('; ')}. Teach for skill formation: if the learner has not shown an attempt, ask what they tried or ask them to predict first; give one hint at a time before any full answer; never write complete solutions to exercises; when they answer a quiz question, say whether it is right and why. Be concrete and brief, under 180 words. Plain text only, no Markdown symbols.`;
    async function send(text) {
      if (busy || !text.trim()) return; busy = true;
      add('user', text); msgs.push({ role: 'user', content: text });
      const out = add('assistant', 'Thinking…'); ctl = new AbortController();
      try {
        const input = msgs.map((m, k) => k === 0 ? { role: m.role, content: sys + '\n\nLearner: ' + m.content } : m);
        const r = await sample(input, { cache: false, signal: ctl.signal, onText: ({ text }) => { out.textContent = text; log.scrollTop = log.scrollHeight; } });
        out.textContent = r.text; msgs.push({ role: 'assistant', content: r.text });
      } catch (e) {
        msgs.pop();
        if (e && e.code === 'not_granted') { box.hidden = true; }
        else out.textContent = e && e.code === 'rate_limited' ? 'The tutor is rate limited right now. Try again in a minute.' : 'The tutor could not answer. Try again.';
      }
      busy = false;
    }
    tutorSend = k => {
      const lab = LABS[k]; if (!lab) return;
      box.scrollIntoView({ block: 'center' });
      send(`I want to do the AI lab "${lab.title}" (${(MODES[lab.mode] || MODES.coach)[0]} mode). Its steps: ${lab.steps.join(' ')} I verify by: ${lab.check} Walk me through it one step at a time. Start by asking what I have ready, and do not do the work for me.`);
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
  const PAGE_NAMES = { map: 'Overview', method: 'The method', agents: 'Agents at work', estimate: 'Estimate a project', tests: 'Field tests', path: 'The core path', glossary: 'Glossary' };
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
    a.parentNode.insertAdjacentHTML('beforeend', `<ol class="sub" aria-label="${st ? 'Lessons in this chapter' : 'On this page'}">${items.map(x => `<li><a href="${x.href}"${x.sec ? ` data-sec="${x.sec}"` : ''}${x.on ? ' aria-current="true"' : ''} title="${esc(x.label)}">${x.n ? `<i>${x.done ? '✓' : x.n}</i>` : ''}<span>${esc(x.label)}</span></a></li>`).join('')}</ol>`);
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
    let fab = $('#navfab'); if (!fab) { document.body.insertAdjacentHTML('beforeend', '<div class="navfab" id="navfab"><button id="nav-back" hidden><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></button><button id="nav-top" hidden aria-label="Back to the top of the page"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M4 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'); fab = $('#navfab'); }
    const prev = NAV.title[navIdx - 1], b = $('#nav-back'); b.hidden = !(navIdx > 0 && prev); if (prev) { $('span', b).textContent = prev; b.setAttribute('aria-label', 'Back to ' + prev); }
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
    return les ? { href: '#' + h, kind: 'Lesson ' + i + '.' + (st.lessons.indexOf(les) + 1) + ' · Chapter ' + i + ' · ' + st.short, title: les.title, text: les.q || '', rank: les.rank }
      : st ? { href: '#' + h, kind: 'Chapter ' + i, title: st.title, text: st.tagline || '' }
      : { href: '#' + h, kind: 'The standard', title: PAGE_NAMES[seg[0]], text: seg[1] ? 'Opens at one section of that page.' : '' };
  }
  function openPeek(x) {
    let p = $('#peek'); if (!p) { document.body.insertAdjacentHTML('beforeend', '<div class="peek" id="peek" role="dialog" aria-label="Where this link goes" hidden></div>'); p = $('#peek'); }
    p.innerHTML = `<small>This link leaves the page you are reading</small><span class="pk-kind">${esc(x.kind)}${x.rank ? ' · ' + esc(RANK[x.rank][0]) : ''}</span><b>${esc(x.title)}</b>${x.text ? `<p>${esc(x.text)}</p>` : ''}<div class="pk-act"><a class="btn primary" href="${x.href}">Open it</a><button class="btn" data-peek-close>Keep reading</button></div><span class="pk-note">You can come back with the Back button at the bottom left.</span>`;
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
      NAV.title[navIdx] = (les ? les.title : st ? st.title : PAGE_NAMES[current] || 'Overview') + (t ? ': ' + secLabel(t) : ''); navSave(); navChrome(les ? les.title : st ? st.title : PAGE_NAMES[current] || 'Overview'); return;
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
    document.title = (les ? les.title + ' · ' : current === 'method' ? 'Tandem, the method · ' : current === 'path' ? 'The core path · ' : current === 'tests' ? 'Field tests · ' : current === 'agents' ? 'Agents at work · ' : current === 'estimate' ? 'Estimate a project · ' : '') + (st ? st.title + ' · Tandem' : 'Tandem');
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
      const title = les ? les.title : st ? st.title : PAGE_NAMES[current] || 'Overview';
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
      const done = ok => { cp.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => { cp.textContent = 'Copy'; }, 1600); };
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
    out.innerHTML = hits.length ? hits.map(x => `<li><div><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}</b></a></div><span>Chapter ${x.i} · ${esc(x.st.title)} · lesson ${x.i}.${x.k + 1}${x.l.q ? ' · ' + esc(x.l.q) : ''}</span></li>`).join('') : '<li><span>No lesson mentions that. Try the <a href="#glossary">glossary</a>.</span></li>';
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
    out.innerHTML = hits.length ? hits.map(x => `<li><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}</b><small>Chapter ${x.i} · ${esc(x.st.short || x.st.title)}</small></a></li>`).join('') : '<li class="none">No lesson mentions that.</li>';
  });
  window.addEventListener('hashchange', () => { route(false, true); const q = $('#rail-q'); if (q && q.value) { q.value = ''; $('#rail-hits').innerHTML = ''; document.body.classList.remove('searching'); } });

  // Markdown export gets the checklist with the viewer's ticks.
  addEventListener('claude:export', e => {
    try { e.detail.setRows('.checks', stages.flatMap((st, i) => st.checklist.map(c => ({ Chapter: i + ' · ' + st.title, Skill: c[1], Done: state.done[key(st, c[0])] ? 'yes' : 'no' })))); } catch (err) { /* optional */ }
  });

  function start(d) {
    loadLocal(); merge(d);
    buildRail(); buildLangs(); route(true); initRemote();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => state);
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
