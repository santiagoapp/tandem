// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-app.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Shell: routing, rendering, progress, sync and the tutor.
(function () {
  const { overview, stages } = window.PATH, DEMOS = window.PATH_DEMOS, LABS = window.PATH_LABS || {}, VIS = window.PATH_VIS || {};
  const FLAWS = window.PATH_FLAWS || {}, T = window.PATH_THREAD || { STOPS: {}, LOOP: [], PARTS: [] };
  const MODES = { coach: [__(0), __(1)], spar: [__(2), __(3)], build: [__(4), __(5)], adversary: [__(6), __(7)] };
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
      try { await remoteDoc.set({ v: 1, done: state.done, quiz: state.quiz, skill: state.skill }); setSync(__(8)); }
      catch (e) { setSync(__(9)); }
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
      remoteDoc = doc; setSync(__(10));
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
      $('small', a).textContent = `${d}/${t}`; a.setAttribute('aria-label', `${__(11)}${i}${__(12)}${st.title}${__(13)}${d}${__(14)}${t}${__(15)}`);
      a.toggleAttribute('aria-current', false); if (current === st.id) a.setAttribute('aria-current', 'page');
    });
    { const cp = $('.stop[data-id="path"] small'); if (cp) cp.textContent = `${coreKeys().filter(labDone).length}/${coreKeys().length}`; }
    ['map', 'method', 'agents', 'estimate', 'path', 'tests', 'glossary'].forEach(x => { const h = $(`.stop[data-id="${x}"]`); if (h) { h.removeAttribute('aria-current'); if (current === x) h.setAttribute('aria-current', 'page'); } });
    const sc = $('#std-score'), M = window.PATH_METHOD;
    if (sc && M) { const n = M.RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length; $('b', sc).textContent = `${__(16)}${n}${__(17)}${M.RULES.length}${__(18)}`; }
    $('#overall-bar').style.width = (T ? D / T * 100 : 0) + '%';
    $('#overall-text').textContent = `${__(19)}${D}${__(20)}${T}${__(21)}`;
    const labKeys = Object.keys(LABS), labsDone = labKeys.filter(k => state.done['lab/' + k]).length;
    $('#labs-text').textContent = `${__(22)}${labsDone}${__(23)}${labKeys.length}${__(24)}`;
  }
  const RAIL_IC = {"estimate":"<path d=\"M4 16V9M10 16V4M16 16v-5\"/><path d=\"M3 16.5h14\"/>","map":"<circle cx=\"10\" cy=\"10\" r=\"6.5\"/><circle cx=\"10\" cy=\"10\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/>","method":"<circle cx=\"7.5\" cy=\"10\" r=\"4.5\"/><circle cx=\"12.5\" cy=\"10\" r=\"4.5\"/>","agents":"<circle cx=\"10\" cy=\"4.5\" r=\"2\"/><circle cx=\"4.5\" cy=\"15\" r=\"2\"/><circle cx=\"15.5\" cy=\"15\" r=\"2\"/><path d=\"M9 6.3L5.5 13.2M11 6.3l3.5 6.9M6.5 15h7\"/>","path":"<path d=\"M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5\"/>","tests":"<path d=\"M4 10.5l4 4 8-9\"/>","glossary":"<path d=\"M4 15l3.5-10L11 15M5.2 11.8h4.6\"/><circle cx=\"14.5\" cy=\"12.5\" r=\"2.5\"/><path d=\"M17 10v5\"/>"};
  const RAIL_STD = [['map', __(25), '#1D1D1F'], ['method', __(26), '#D93F24'], ['agents', __(27), '#7B4BD6'], ['estimate', __(28), '#A86200'], ['tests', __(29), '#1E7F5C'], ['path', __(30), '#1F5FBF'], ['glossary', __(31), '#8E8E93']];
  function buildRail() {
    const row = ([id, label, col]) => `<li><a class="stop" data-id="${id}" href="#${id}"><span class="ic" style="background:${col}"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RAIL_IC[id]}</svg></span><b>${label}</b><small></small></a></li>`;
    $('#stops').innerHTML = `${__(32)}` + RAIL_STD.slice(0, 5).map(row).join('') + `${__(33)}` + RAIL_STD.slice(5).map(row).join('') + `${__(34)}` +
      stages.map((st, i) => `<li><a class="stop" data-id="${st.id}" href="#${st.id}" style="--line:var(--l-${st.line}${__(35)}${i}${__(36)}${esc(st.title)}"><span class="roundel"><b>${i}</b></span><b>${esc(st.short || st.title)}</b><small></small></a></li>`).join('');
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
      h += `<a href="#${st.id}${__(37)}${i}${__(38)}${esc(st.title)}${__(39)}${d}${__(40)}${t}${__(41)}${x}" cy="${y}" r="17" fill="${full ? `var(--l-${st.line})` : 'var(--surface)'}" stroke="var(--l-${st.line})" stroke-width="5"/>
        <text class="code" x="${x}" y="${y + 4}" text-anchor="middle" ${full ? 'style="fill:var(--surface)"' : ''}>${i}</text>
        <text x="${x}" y="${y + 42}" text-anchor="middle" font-size="13.5" font-weight="600">${esc(st.short)}</text>
        <text x="${x}" y="${y + 59}" text-anchor="middle" font-size="11" style="fill:var(--muted)">${esc(st.time.split(',')[0])}</text></a>`;
    });
    return `<svg viewBox="0 0 ${W}${__(42)}${n}${__(43)}${h}</svg>`;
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
    return `${__(46)}${G.length}${__(47)}${G.map(g => { const st = stages.find(x => x.id === g[2]); return `<div data-t="${esc((g[0] + ' ' + g[1]).toLowerCase())}"><dt>${esc(g[0])}</dt><dd>${esc(g[1])} ${st ? `<a href="#${st.id}${__(44)}${stages.indexOf(st)}${__(45)}` : ''}</dd></div>`; }).join('')}${__(48)}`;
  }
  const nLessons = () => stages.reduce((a, x) => a + x.lessons.length, 0);
  const loopBar = on => `${__(50)}${T.LOOP.map((n, k) => `<li class="${on.includes(k) ? 'on' : ''}">${esc(n)}${on.includes(k) ? __(49) : ''}</li>`).join('')}</ol>`;
  // ---- ranking and the core path
  const RANK = { core: [__(51), __(52)], depth: [__(53), __(54)], ref: [__(55), __(56)] };
  const byKey = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? { st, l, i: stages.indexOf(st), k } : null; };
  const labDone = k => !!state.done['lab/' + k];
  const ALL = stages.flatMap((st, i) => st.lessons.map(l => ({ st, l, i, k: st.id + '/' + l.id })));
  const CORE_ORDER = (() => { const set = new Set(T.coreKeys || []), ks = ALL.filter(x => set.has(x.k)).map(x => x.k); ks.forEach((k, n) => { const x = byKey(k); if (x) x.l.coreAt = n; }); return ks; })();
  const coreKeys = () => CORE_ORDER;
  const STD_ORDER = ['map', 'method', 'agents', 'estimate', 'tests'];
  // where a page sits in its sequence, and what comes before and after it
  function seqInfo(st, les) {
    const lk = x => ({ href: '#' + x.k, title: x.l.title, sub: x.l.q || '', where: __(57) + x.i + '.' + (x.st.lessons.indexOf(x.l) + 1) + __(58) });
    if (st && les) { const key = st.id + '/' + les.id, i = stages.indexOf(st), k = st.lessons.indexOf(les), core = state.track === 'core';
      const fin = { href: '#' + st.id + '/finish', title: __(59) + i + __(60), sub: stages[i + 1] ? __(61) + (i + 1) + __(62) + stages[i + 1].title : '', where: __(63) };
      if (core) { const keys = coreKeys(), at = keys.indexOf(key), p = ALL.findIndex(x => x.k === key), pos = k2 => ALL.findIndex(x => x.k === k2);
        const prevK = at >= 0 ? keys[at - 1] : keys.filter(k2 => pos(k2) < p).pop(), nextK = at >= 0 ? keys[at + 1] : keys.find(k2 => pos(k2) > p);
        return { crumbs: [['#' + st.id, __(64) + i + __(65) + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: at >= 0 ? __(66) + (at + 1) + __(67) + keys.length : __(68), frac: at >= 0 ? (at + 1) / keys.length : 0,
          prev: prevK ? lk(byKey(prevK)) : { href: '#path', title: __(69), where: __(70) }, next: nextK ? lk(byKey(nextK)) : { href: '#path', title: __(71), sub: __(72), where: __(73) }, track: true }; }
      return { crumbs: [['#' + st.id, __(74) + i + __(75) + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: __(76) + (k + 1) + __(77) + st.lessons.length + __(78), frac: (k + 1) / st.lessons.length,
        prev: k > 0 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k - 1].id)) : { href: '#' + st.id, title: __(79) + i + __(80) + st.title, where: __(81) }, next: k < st.lessons.length - 1 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k + 1].id)) : fin, track: true }; }
    if (st) { const i = stages.indexOf(st), a = stages[i - 1], b = stages[i + 1], first = st.lessons[0];
      return { crumbs: [['#map/s-route', __(82)], [null, __(83) + i + __(84) + st.title]], pos: __(85) + i + __(86) + (stages.length - 1) + __(87), frac: (i + 1) / stages.length,
        prev: a ? { href: '#' + a.id, title: a.title, where: __(88) + (i - 1) + __(89) } : { href: '#map', title: __(90), where: __(91) },
        next: first ? { href: '#' + st.id + '/' + first.id, title: first.title, sub: first.q || '', where: __(92) } : b ? { href: '#' + b.id, title: b.title, where: __(93) + (i + 1) + __(94) } : null }; }
    const n = STD_ORDER.indexOf(current); if (n < 0) return { crumbs: [['#map', 'Tandem'], [null, PAGE_NAMES[current] || '']], pos: '', frac: 0, prev: { href: '#map', title: __(95), where: __(96) }, next: null };
    const pg = k => k ? { href: '#' + k, title: PAGE_NAMES[k], where: __(97) } : null;
    return { crumbs: [['#map', __(98)], [null, PAGE_NAMES[current]]], pos: __(99) + (n + 1) + __(100) + STD_ORDER.length + __(101), frac: (n + 1) / STD_ORDER.length, prev: pg(STD_ORDER[n - 1]), next: pg(STD_ORDER[n + 1]) || { href: '#path', title: __(102), where: __(103) } };
  }
  function locBar(q) {
    return `${__(110)}${q.crumbs.map(c => c[0] ? `<a href="${c[0]}">${esc(c[1])}</a><span aria-hidden="true">›</span>` : `<b>${esc(c[1])}</b>`).join('')}</div>
      ${q.track ? `${__(104)}${state.track !== 'core'}${__(105)}${state.track === 'core'}${__(106)}` : ''}
      <span class="lb-pos">${esc(q.pos)}</span>
      ${q.prev ? `<a class="lb-btn" href="${q.prev.href}" title="${esc(q.prev.title)}${__(107)}${esc(q.prev.title)}">‹</a>` : '<span class="lb-btn off" aria-hidden="true">‹</span>'}${q.next ? `<a class="lb-btn fw" href="${q.next.href}" title="${esc(q.next.title)}${__(108)}` : __(109)}
      <i class="lb-bar" style="width:${Math.round(q.frac * 100)}%"></i></nav>`;
  }
  const seqPager = q => `<nav class="pager lp">${q.prev ? `<a href="${q.prev.href}"><small>← ${esc(q.prev.where || __(111))}</small><b>${esc(q.prev.title)}</b></a>` : '<span></span>'}${q.next ? `<a class="fw" href="${q.next.href}${__(112)}${esc(q.next.where || '')} →</small><b>${esc(q.next.title)}</b>${q.next.sub ? `<span>${esc(q.next.sub)}</span>` : ''}</a>` : ''}</nav>`;
  const nextCore = () => { const k = coreKeys().find(x => !labDone(x)); return k ? byKey(k) : null; };
  const rankCount = r => stages.reduce((a, st) => a + st.lessons.filter(l => l.rank === r).length, 0);
  const tag = l => l.rank ? `<span class="rk ${l.rank}" title="${RANK[l.rank][1]}">${RANK[l.rank][0]}</span>` : '';
  const passes = () => `${__(113)}${rankCount('core')}${__(114)}${rankCount('depth')}${__(115)}${rankCount('ref')}${__(116)}`;
  function renderPath() {
    const keys = coreKeys(), done = keys.filter(labDone).length, nx = nextCore(); let n = 0;
    return `${__(129)}${keys.length}${__(130)}${done}${__(131)}${keys.length}${__(132)}${passes()}${__(133)}${nx ? `<a class="next" href="#${nx.k}"><span class="eyebrow">${done ? __(117) : __(118)}${__(119)}${keys.indexOf(nx.k) + 1}${__(120)}${keys.length}${__(121)}${esc(nx.l.title)}</b><span>${esc(nx.l.q || '')}</span></a>` : __(122)}${__(134)}${stages.map((st, i) => { const ls = keys.map(byKey).filter(x => x.st === st); return ls.length ? `${__(125)}${i}${__(126)}${esc(st.title)}</h3><ol class="path">${ls.map(x => `<li class="${labDone(x.k) ? 'done' : ''}"><a href="#${x.k}" data-settrack="core"><i>${x.l.coreAt + 1}</i><span><b>${esc(x.l.title)}</b><small>${esc(x.l.q || '')}${__(124)}${esc(x.l.serves || '')}</small></span><em>${labDone(x.k) ? __(123) : ''}</em></a></li>`).join('')}</ol></section>` : ''; }).join('')}${__(135)}${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a></td><td>${st.lessons.filter(l => l.rank === 'depth').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join(__(127)) || '—'}</td><td>${st.lessons.filter(l => l.rank === 'ref').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join(__(128)) || '—'}</td></tr>`).join('')}${__(136)}`;
  }
  function renderOverview() {
    const o = overview, nx = nextStep();
    return `${__(144)}${window.TANDEM.version} · ${window.TANDEM.date}${__(145)}${stages.length}${__(146)}${nLessons()}${__(147)}${routeMapSvg()}${__(148)}${passes()}
        ${(() => { const c = nextCore(), keys = coreKeys(); return c ? `<a class="next" href="#${c.k}"><span class="eyebrow">${keys.some(labDone) ? __(137) : __(138)} · ${keys.indexOf(c.k) + 1}${__(139)}${keys.length}</span><b>${esc(c.l.title)}</b><span>${esc(c.l.q || '')}</span></a>` : __(140); })()}${__(149)}${stages.map((st, i) => { const t = T.STOPS[st.id] || { loop: [], app: '' }; return `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a><br><span class="src">${esc(st.time)}</span></td><td>${esc(st.tagline)}</td><td>${t.loop.length === T.LOOP.length ? __(141) : t.loop.length ? t.loop.map(k => esc(T.LOOP[k])).join(__(142)) : __(143)}</td><td>${esc(t.app)}</td></tr>`; }).join('')}${__(150)}${nLessons()}${__(151)}${o.modes.map(m => `<div class="fact"><span class="eyebrow">${m[2]}</span><span class="n" style="font-size:26px">${m[1]}</span><p>${m[3]}</p></div>`).join('')}${__(152)}${o.start.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}${__(153)}${nLessons()}${__(154)}${o.rules.map(s => `<li><div><b>${s[0]}</b> ${s[1]}</div></li>`).join('')}${__(155)}${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.title)}</b></a></td><td class="num">${esc(st.time)}</td><td>${esc(st.ai)}</td><td>${esc(st.exit)}</td></tr>`).join('')}${__(156)}${Math.round(stages.reduce((a, st) => a + ((st.hours || {}).core || 0), 0))}${__(157)}${o.facts.map(f => `<div class="fact"><span class="n">${f[0]}</span><p>${f[1]}</p><small>${f[2]}</small></div>`).join('')}</div>
        <div class="prose" style="max-width:760px">${o.marketNote}${__(158)}${o.skills.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}${__(159)}${o.shift.map(r => `<tr><td><b>${r[0]}</b></td><td style="color:var(--muted)">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}${__(160)}${o.limits}</div></section></details>
    </div>`;
  }

  // -------------------------------------------------------------- station
  // A lesson's figures. A body may place one where it is discussed with <!--fig:name-->; the rest follow the text.
  function lessonBody(st, l) {
    const k = st.id + '/' + l.id, figs = [];
    const fig = (name, key) => figs.push({ name, html: name === 'kit' ? `${__(161)}${key}"></figure></details>` : `<figure class="demo" data-demo="${name}"${key ? ` data-key="${key}"` : ''}></figure>` });
    if (l.demo) fig(l.demo); if (VIS[k]) fig(VIS[k], k); (l.more || []).forEach(m => fig(m[0], m[1])); if (FLAWS[k]) fig('flaw', k);
    const body = l.body.replace(/<!--fig:(\w+)-->/g, (m, n) => { const f = figs.find(x => !x.used && x.name === n); if (!f) return ''; f.used = true; return f.html; });
    return `<div class="prose">${body}</div>${figs.filter(f => !f.used).map(f => f.html).join('')}`;
  }
  const tutorHtml = () => `${__(162)}`;
  const partsOf = st => (T.STOPS[st.id] && T.STOPS[st.id].parts) || [[__(163), '', st.lessons.map(l => l.id)]];
  function renderStage(st) {
    const i = stages.indexOf(st), prev = stages[i - 1], next = stages[i + 1], t = T.STOPS[st.id], parts = partsOf(st);
    const labsDone = st.lessons.filter(l => state.done['lab/' + st.id + '/' + l.id]).length;
    return `<div class="col" style="--line:var(--l-${st.line}${__(173)}${i}${__(174)}${esc(st.lineName)}</span><span class="pill">${esc(st.time)}</span></div>
        <h1>${esc(st.title)}</h1><p class="lede">${esc(st.tagline)}</p></header>
      ${t ? `<section class="spine"><p class="arrive">${esc(t.arrive)}${__(164)}${loopBar(t.loop)}<p>${esc(t.role)}${__(165)}${esc(t.app)}${__(166)}${esc(st.ai)}</p></div></section>` : ''}${__(175)}${st.why}${__(176)}${labsDone}${__(177)}${st.lessons.length}${__(178)}${st.lessons.length}${__(179)}${parts.length}${__(180)}${st.lessons.filter(l => l.rank === 'core').length}${__(181)}${st.lessons.filter(l => l.rank === 'depth').length}${__(182)}${st.lessons.filter(l => l.rank === 'ref').length}${__(183)}${parts.map((p, pk) => `${__(168)}${pk + 1}${__(169)}${esc(p[0])}</h3>${p[1] ? `<p>${esc(p[1])}</p>` : ''}<ol class="path">${p[2].map(id => { const l = st.lessons.find(x => x.id === id), k = st.lessons.indexOf(l), done = state.done['lab/' + st.id + '/' + id]; return l ? `<li class="${done ? 'done' : ''}"><a href="#${st.id}/${l.id}"><i>${i}.${k + 1}</i><span><b>${esc(l.title)} ${tag(l)}</b>${l.q ? `<small>${esc(l.q)}</small>` : ''}</span><em>${done ? __(167) : ''}</em></a></li>` : ''; }).join('')}</ol></div>`).join('')}${__(184)}${esc(st.ai)}${__(185)}${st.aiDo.map(x => `<li>${esc(x)}</li>`).join('')}${__(186)}${st.aiDont.map(x => `<li>${esc(x)}</li>`).join('')}${__(187)}${esc(st.project.title)}</h3><p>${esc(st.project.brief)}</p><ul>${st.project.items.map(x => `<li>${esc(x)}</li>`).join('')}${__(188)}${esc(st.exit)}${__(189)}${st.checklist.map(c => `<li><label><input type="checkbox" id="ck-${st.id}-${c[0]}" data-ck="${key(st, c[0])}" ${state.done[key(st, c[0])] ? 'checked' : ''}><span>${esc(c[1])}</span></label></li>`).join('')}${__(190)}${st.quiz.map(q => renderQ(st, q)).join('')}</div></section>
      ${tutorHtml()}${__(191)}${st.resources.map(r => `<li><div><a href="${esc(r[2])}"><b>${esc(r[0])}</b></a><span class="tag">${esc(r[4])}</span></div><span>${esc(r[1])}${__(170)}${esc(r[3])}</span></li>`).join('')}</ul></section>
      <nav class="pager">${prev ? `<a href="#${prev.id}">← ${i - 1} · ${esc(prev.title)}</a>` : __(171)}${next ? `<a href="#${next.id}">${i + 1} · ${esc(next.title)} →</a>` : __(172)}</nav>
    </div>`;
  }
  // A lesson that absorbed others shows each as a section, in the order they used to be read.
  function merged(st, l) {
    const part = a => `<section class="absorbed" id="l-${a.id}"><h2>${esc(a.title)}</h2>${a.q ? `<p class="lede q">${esc(a.q)}</p>` : ''}${lessonBody(st, a)}</section>`;
    if (!(l.before || l.after)) return lessonBody(st, l);
    return (l.before || []).map(part).join('') + `<section class="absorbed"><h2>${esc(l.title)}</h2>${lessonBody(st, l)}</section>` + (l.after || []).map(part).join('');
  }
  // Removes every <tag> element whose content passes the test. Used to apply the copy review to pages whose markup lives in the text catalogues.
  function cutEl(html, tag, test) { const open = '<' + tag, close = '</' + tag + '>'; let i = 0;
    for (;;) { const s = html.indexOf(open, i); if (s < 0) return html; let d = 1, j = s + open.length;
      while (d && j < html.length) { const o = html.indexOf(open, j), c = html.indexOf(close, j); if (c < 0) return html; if (o >= 0 && o < c) { d++; j = o + open.length; } else { d--; j = c + close.length; } }
      const el = html.slice(s, j); if (test(el)) html = html.slice(0, s) + html.slice(j); else i = s + open.length; } }
  const has = (...marks) => el => marks.some(m => el.includes(m));
  // The overview keeps the cycle, the method, the product and the curriculum. Cut: the job-market case, the study planner, and the blocks that repeated the core path page, the lesson page, the sidebar search and Chapter 0.
  const trimOverview = html => cutEl(cutEl(html, 'details', has('data-demo="planner"', 'class="fact"')), 'section', el => !/^<section[^>]*id="s-/.test(el) && has('class="moves"', 'data-demo="radar"', 'id="find-q"', 'class="rules"', 'class="steps"')(el)).replace('<figure class="demo" data-demo="threeLoops"></figure>', '');
  // The method page loses its list of principles (each restated a rule on the same page), and the version history moves to the field tests page.
  let historyHtml = '';
  function trimPage(id, html) {
    if (!id || id === 'map') return cutEl(trimOverview(html), 'ol', has('class="passes"'));
    if (id === 'method' || id === 'tests') { const m = window.PATH_METHOD.html(state, stages), a = m.indexOf('<section class="block" id="version-history">'); historyHtml = a < 0 ? '' : m.slice(a, m.indexOf('</section>', a) + 10); }
    if (id === 'method') return cutEl(cutEl(html, 'section', has('id="version-history"')), 'section', has('class="moves seven"')).split('href="#method/version-history"').join('href="#tests/version-history"');
    if (id === 'tests') { const k = html.lastIndexOf('<nav class="pager">'); return k < 0 ? html + historyHtml : html.slice(0, k) + historyHtml + html.slice(k); }
    return html;
  }
  function renderLesson(st, l) {
    const i = stages.indexOf(st), k = st.lessons.indexOf(l), prev = st.lessons[k - 1], next = st.lessons[k + 1], nextSt = stages[i + 1];
    const parts = partsOf(st), pk = parts.findIndex(p => p[2].includes(l.id)), part = parts[pk];
    return `<div class="col" style="--line:var(--l-${st.line}${__(199)}${i}.${k + 1}${__(200)}${part ? `${__(192)}${pk + 1}${__(193)}${esc(part[0])}</span>` : ''}${tag(l)}${l.rank === 'core' ? `${__(194)}${l.coreAt + 1}${__(195)}${coreKeys().length}${__(196)}${esc(l.serves)}</a>` : ''}</div>
        <h1>${esc(l.title)}</h1>${l.q ? `<p class="lede q">${esc(l.q)}</p>` : ''}${__(201)}${l.id}">${merged(st, l)}
        ${l.app ? `${__(197)}${esc(l.app)}${__(198)}` : ''}
        ${renderLab(st, l)}</article>
      ${tutorHtml()}
      ${seqPager(seqInfo(st, l))}
    </div>`;
  }
  function renderLab(st, l) {
    const lab = LABS[st.id + '/' + l.id]; if (!lab) return '';
    const m = MODES[lab.mode] || MODES.coach;
    return `<section class="ailab" data-mode="${lab.mode}${__(206)}${m[0]}</b> · ${m[1]}</span></div>
      <h4>${esc(lab.title)}</h4><ol>${lab.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${lab.prompt.split('\n---\n').map((pr, k, all) => `<div class="prompt"><div class="prompt-bar"><span>${all.length > 1 ? (k === 0 ? __(202) : __(203)) : __(204)}${__(205)}${esc(pr)}</pre></div>`).join('')}${__(207)}${esc(lab.check)}</p>
      <div class="ctl"><label class="labdone"><input type="checkbox" id="lab-${st.id}-${l.id}" data-ck="lab/${st.id}/${l.id}" ${state.done['lab/' + st.id + '/' + l.id] ? 'checked' : ''}${__(208)}${st.id}/${l.id}${__(209)}`;
  }
  function renderQ(st, q) {
    const got = state.quiz[key(st, q.id)], answered = got !== undefined;
    // stable shuffle per question, so the right answer is not always in the same place
    let seed = [...key(st, q.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const order = q.opts.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (k + 1); [order[k], order[j]] = [order[j], order[k]]; }
    return `<div class="q" data-q="${key(st, q.id)}"><p class="qq">${esc(q.q)}</p><div class="opts">${order.map(k => `<button data-opt="${k}" class="${answered && k === q.a ? 'right' : answered && k === got ? 'wrong' : ''}">${esc(q.opts[k])}</button>`).join('')}</div>${answered ? `<p class="why"><b>${got === q.a ? __(210) : __(211)}</b> ${esc(q.why)}</p>` : ''}</div>`;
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
    const sys = `You are a tutor inside a learning guide for software engineers in the AI era. Current chapter: "${st.title}". Topics covered: ${st.lessons.map(l => l.title).join('; ')}${__(212)}`;
    async function send(text) {
      if (busy || !text.trim()) return; busy = true;
      add('user', text); msgs.push({ role: 'user', content: text });
      const out = add('assistant', __(213)); ctl = new AbortController();
      try {
        const input = msgs.map((m, k) => k === 0 ? { role: m.role, content: sys + __(214) + m.content } : m);
        const r = await sample(input, { cache: false, signal: ctl.signal, onText: ({ text }) => { out.textContent = text; log.scrollTop = log.scrollHeight; } });
        out.textContent = r.text; msgs.push({ role: 'assistant', content: r.text });
      } catch (e) {
        msgs.pop();
        if (e && e.code === 'not_granted') { box.hidden = true; }
        else out.textContent = e && e.code === 'rate_limited' ? __(215) : __(216);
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
  try { if (!window.__HOSTED) history.scrollRestoration = 'manual'; } catch (e) { /* older browsers */ }
  const NAV = (() => { try { return JSON.parse(sessionStorage.getItem('tandem.nav')) || {}; } catch (e) { return {}; } })(); NAV.pos = NAV.pos || {}; NAV.title = NAV.title || {};
  let navIdx = -1, renderedKey = null, navT = 0, spyRaf = 0;
  const navSave = () => { clearTimeout(navT); navT = setTimeout(() => { try { sessionStorage.setItem('tandem.nav', JSON.stringify(NAV)); } catch (e) { /* private mode */ } }, 200); };
  const PAGE_NAMES = { map: __(217), method: __(218), agents: __(219), estimate: __(220), tests: __(221), path: __(222), glossary: __(223) };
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
    a.parentNode.insertAdjacentHTML('beforeend', `<ol class="sub" aria-label="${st ? __(224) : __(225)}">${items.map(x => `<li><a href="${x.href}"${x.sec ? ` data-sec="${x.sec}"` : ''}${x.on ? ' aria-current="true"' : ''} title="${esc(x.label)}">${x.n ? `<i>${x.done ? '✓' : x.n}</i>` : ''}<span>${esc(x.label)}</span></a></li>`).join('')}</ol>`);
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
    let fab = $('#navfab'); if (!fab) { document.body.insertAdjacentHTML('beforeend', __(226)); fab = $('#navfab'); }
    const prev = NAV.title[navIdx - 1], b = $('#nav-back'); b.hidden = !(navIdx > 0 && prev); if (prev) { $('span', b).textContent = prev; b.setAttribute('aria-label', __(227) + prev); }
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
    return les ? { href: '#' + h, kind: __(228) + i + '.' + (st.lessons.indexOf(les) + 1) + __(229) + i + __(230) + st.short, title: les.title, text: les.q || '', rank: les.rank }
      : st ? { href: '#' + h, kind: __(231) + i + __(232), title: st.title, text: st.tagline || '' }
      : { href: '#' + h, kind: __(233), title: PAGE_NAMES[seg[0]], text: seg[1] ? __(234) : '' };
  }
  function openPeek(x) {
    let p = $('#peek'); if (!p) { document.body.insertAdjacentHTML('beforeend', __(235)); p = $('#peek'); }
    p.innerHTML = `${__(236)}${esc(x.kind)}${x.rank ? ' · ' + esc(RANK[x.rank][0]) : ''}</span><b>${esc(x.title)}</b>${x.text ? `<p>${esc(x.text)}</p>` : ''}<div class="pk-act"><a class="btn primary" href="${x.href}${__(237)}`;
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
      NAV.title[navIdx] = (les ? les.title : st ? st.title : PAGE_NAMES[current] || __(238)) + (t ? __(239) + secLabel(t) : ''); navSave(); navChrome(les ? les.title : st ? st.title : PAGE_NAMES[current] || __(240)); return;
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
    document.title = (les ? les.title + ' · ' : current === 'method' ? __(241) : current === 'path' ? __(242) : current === 'tests' ? __(243) : current === 'agents' ? __(244) : current === 'estimate' ? __(245) : '') + (st ? st.title + ' · Tandem' : 'Tandem');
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
      const title = les ? les.title : st ? st.title : PAGE_NAMES[current] || __(246);
      NAV.title[navIdx] = title + (t && !wasPop ? __(247) + secLabel(t) : ''); Object.keys(NAV.title).forEach(k => { if (+k > navIdx + 40) delete NAV.title[k]; }); navSave(); navChrome(title); spy(); }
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
    { const tb = e.target.closest('[data-track]'); if (tb) { state.track = tb.dataset.track; save(); renderedKey = null; if (window.__HOSTED) window.__HOSTED(); else route(true); return; }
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
      const done = ok => { cp.textContent = ok ? __(248) : __(249); setTimeout(() => { cp.textContent = __(250); }, 1600); };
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
    out.innerHTML = hits.length ? hits.map(x => `<li><div><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}${__(251)}${x.i}${__(252)}${esc(x.st.title)}${__(253)}${x.i}.${x.k + 1}${__(254)}${x.l.q ? ' · ' + esc(x.l.q) : ''}</span></li>`).join('') : __(255);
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
    out.innerHTML = hits.length ? hits.map(x => `<li><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}${__(256)}${x.i}${__(257)}${esc(x.st.short || x.st.title)}</small></a></li>`).join('') : __(258);
  });
  window.addEventListener('hashchange', () => { if (window.__HOSTED) return; route(false, true); const q = $('#rail-q'); if (q && q.value) { q.value = ''; $('#rail-hits').innerHTML = ''; document.body.classList.remove('searching'); } });

  // Markdown export gets the checklist with the viewer's ticks.
  addEventListener('claude:export', e => {
    try { e.detail.setRows('.checks', stages.flatMap((st, i) => st.checklist.map(c => ({ Chapter: i + ' · ' + st.title, Skill: c[1], Done: state.done[key(st, c[0])] ? __(259) : __(260) })))); } catch (err) { /* optional */ }
  });


  window.__APP = { stages, state, load: loadLocal, paint: paintRail,
    render(id, lesson) { const st = stages.find(s => s.id === id), les = st && lesson ? st.lessons.find(l => l.id === lesson) : null;
      current = st ? st.id : (id || 'map'); curLesson = les ? les.id : null;
      const body = les ? renderLesson(st, les) : st ? renderStage(st) : id === 'glossary' ? renderGlossary() : id === 'method' ? window.PATH_METHOD.html(state, stages) : id === 'path' ? renderPath() : id === 'tests' ? window.PATH_FIELD.html() : id === 'agents' ? window.PATH_AGENTS.html() : id === 'estimate' ? window.PATH_EST.html() : renderOverview();
      const q = seqInfo(st, les); return locBar(q) + (les ? body : trimPage(id, body).replace(/<nav class="pager">[\s\S]*?<\/nav>/, () => seqPager(q))); },
    mount(main) { cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); cleanups = [];
      main.querySelectorAll('[data-demo]').forEach(el => { const fn = DEMOS[el.dataset.demo]; if (!fn) { el.remove(); return; }
        try { const c = fn(el, { state, save, stages, progress: stageProgress, axes: stages.slice(1, -1).map(s => ({ id: s.id, label: s.title, short: s.short })) }); if (typeof c === 'function') cleanups.push(c); } catch (e) { el.remove(); } });
      harden(main); paintRail(); closePeek(); },
    // show where a cross-reference goes before leaving the page
    peek(target) { const x = xref({ closest: () => null, getAttribute: () => '#' + target, dataset: {} }); if (!x) return false; openPeek(x); return true; } };
})();

}
