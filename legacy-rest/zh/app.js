// Shell: routing, rendering, progress, sync and the tutor.
(function () {
  const { overview, stages } = window.PATH, DEMOS = window.PATH_DEMOS, LABS = window.PATH_LABS || {}, VIS = window.PATH_VIS || {};
  const FLAWS = window.PATH_FLAWS || {}, T = window.PATH_THREAD || { STOPS: {}, LOOP: [], PARTS: [] };
  const MODES = { coach: ['教练', 'AI 提问，你回答'], spar: ['陪练', '你来构建，AI 点评'], build: ['构建者', 'AI 按你的规格构建，你来验证'], adversary: ['对手', 'AI 设陷阱，你来找'] };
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
      try { await remoteDoc.set({ v: 1, done: state.done, quiz: state.quiz, skill: state.skill }); setSync('进度已保存到你的账号'); }
      catch (e) { setSync('仅保存在此浏览器中'); }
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
      remoteDoc = doc; setSync('进度会同步到你的账号');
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
      $('small', a).textContent = `${d}/${t}`; a.setAttribute('aria-label', `第 ${i} 章：${st.title}。已勾选技能 ${d} / ${t}。`);
      a.toggleAttribute('aria-current', false); if (current === st.id) a.setAttribute('aria-current', 'page');
    });
    { const cp = $('.stop[data-id="path"] small'); if (cp) cp.textContent = `${coreKeys().filter(labDone).length}/${coreKeys().length}`; }
    ['map', 'method', 'agents', 'estimate', 'path', 'tests', 'glossary'].forEach(x => { const h = $(`.stop[data-id="${x}"]`); if (h) { h.removeAttribute('aria-current'); if (current === x) h.setAttribute('aria-current', 'page'); } });
    const sc = $('#std-score'), M = window.PATH_METHOD;
    if (sc && M) { const n = M.RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length; $('b', sc).textContent = `已遵守规则 ${n} / ${M.RULES.length}`; }
    $('#overall-bar').style.width = (T ? D / T * 100 : 0) + '%';
    $('#overall-text').textContent = `已勾选技能 ${D} / ${T}`;
    const labKeys = Object.keys(LABS), labsDone = labKeys.filter(k => state.done['lab/' + k]).length;
    $('#labs-text').textContent = `已完成 AI 实验 ${labsDone} / ${labKeys.length}`;
  }
  const RAIL_IC = {"estimate":"<path d=\"M4 16V9M10 16V4M16 16v-5\"/><path d=\"M3 16.5h14\"/>","map":"<circle cx=\"10\" cy=\"10\" r=\"6.5\"/><circle cx=\"10\" cy=\"10\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/>","method":"<circle cx=\"7.5\" cy=\"10\" r=\"4.5\"/><circle cx=\"12.5\" cy=\"10\" r=\"4.5\"/>","agents":"<circle cx=\"10\" cy=\"4.5\" r=\"2\"/><circle cx=\"4.5\" cy=\"15\" r=\"2\"/><circle cx=\"15.5\" cy=\"15\" r=\"2\"/><path d=\"M9 6.3L5.5 13.2M11 6.3l3.5 6.9M6.5 15h7\"/>","path":"<path d=\"M3.5 10h12M11 5.5l4.5 4.5-4.5 4.5\"/>","tests":"<path d=\"M4 10.5l4 4 8-9\"/>","glossary":"<path d=\"M4 15l3.5-10L11 15M5.2 11.8h4.6\"/><circle cx=\"14.5\" cy=\"12.5\" r=\"2.5\"/><path d=\"M17 10v5\"/>"};
  const RAIL_STD = [['map', '概览', '#1D1D1F'], ['method', '方法', '#D93F24'], ['agents', '工作中的代理', '#7B4BD6'], ['estimate', '估算项目', '#A86200'], ['tests', '实地检验', '#1E7F5C'], ['path', '核心路径', '#1F5FBF'], ['glossary', '术语表', '#8E8E93']];
  function buildRail() {
    const row = ([id, label, col]) => `<li><a class="stop" data-id="${id}" href="#${id}"><span class="ic" style="background:${col}"><svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RAIL_IC[id]}</svg></span><b>${label}</b><small></small></a></li>`;
    $('#stops').innerHTML = `<li class="rail-h">本标准</li>` + RAIL_STD.slice(0, 5).map(row).join('') + `<li class="rail-h">学习</li>` + RAIL_STD.slice(5).map(row).join('') + `<li class="rail-h">课程</li>` +
      stages.map((st, i) => `<li><a class="stop" data-id="${st.id}" href="#${st.id}" style="--line:var(--l-${st.line})" title="第 ${i} 章：${esc(st.title)}"><span class="roundel"><b>${i}</b></span><b>${esc(st.short || st.title)}</b><small></small></a></li>`).join('');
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
      h += `<a href="#${st.id}" aria-label="第 ${i} 章：${esc(st.title)}，已完成 ${d} / ${t}"><circle cx="${x}" cy="${y}" r="17" fill="${full ? `var(--l-${st.line})` : 'var(--surface)'}" stroke="var(--l-${st.line})" stroke-width="5"/>
        <text class="code" x="${x}" y="${y + 4}" text-anchor="middle" ${full ? 'style="fill:var(--surface)"' : ''}>${i}</text>
        <text x="${x}" y="${y + 42}" text-anchor="middle" font-size="13.5" font-weight="600">${esc(st.short)}</text>
        <text x="${x}" y="${y + 59}" text-anchor="middle" font-size="11" style="fill:var(--muted)">${esc(st.time.split(',')[0])}</text></a>`;
    });
    return `<svg viewBox="0 0 ${W} 290" role="img" aria-label="课程地图，共 ${n} 章，从学会如何学习到毕业项目">${h}</svg>`;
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
    return `<div class="col" style="--line:var(--signal)"><header class="st-head"><div class="meta"><span class="pill solid">参考</span><span class="pill">${G.length} 个术语</span></div>
      <h1>术语表</h1><p class="lede">本标准使用的词，用大白话解释，并注明每个词在哪一章讲授。</p>
      <div class="ctl"><label for="gl-q">筛选 <input type="text" id="gl-q" placeholder="输入一个词" autocomplete="off"></label></div></header>
      <dl class="gloss">${G.map(g => { const st = stages.find(x => x.id === g[2]); return `<div data-t="${esc((g[0] + ' ' + g[1]).toLowerCase())}"><dt>${esc(g[0])}</dt><dd>${esc(g[1])} ${st ? `<a href="#${st.id}">第 ${stages.indexOf(st)} 章</a>` : ''}</dd></div>`; }).join('')}</dl>
      <nav class="pager"><a href="#map">← 概览</a></nav></div>`;
  }
  const nLessons = () => stages.reduce((a, x) => a + x.lessons.length, 0);
  const loopBar = on => `<ol class="loopbar" aria-label="周期的十个阶段">${T.LOOP.map((n, k) => `<li class="${on.includes(k) ? 'on' : ''}">${esc(n)}${on.includes(k) ? '<span class="vh">（本章训练）</span>' : ''}</li>`).join('')}</ol>`;
  // ---- ranking and the core path
  const RANK = { core: ['核心', '本标准依赖它'], depth: ['进阶', '磨炼你的判断力'], ref: ['参考', '需要时再打开'] };
  const byKey = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? { st, l, i: stages.indexOf(st), k } : null; };
  const labDone = k => !!state.done['lab/' + k];
  const ALL = stages.flatMap((st, i) => st.lessons.map(l => ({ st, l, i, k: st.id + '/' + l.id })));
  const CORE_ORDER = (() => { const set = new Set(T.coreKeys || []), ks = ALL.filter(x => set.has(x.k)).map(x => x.k); ks.forEach((k, n) => { const x = byKey(k); if (x) x.l.coreAt = n; }); return ks; })();
  const coreKeys = () => CORE_ORDER;
  const STD_ORDER = ['map', 'method', 'agents', 'estimate', 'tests'];
  // where a page sits in its sequence, and what comes before and after it
  function seqInfo(st, les) {
    const lk = x => ({ href: '#' + x.k, title: x.l.title, sub: x.l.q || '', where: '第 ' + x.i + '.' + (x.st.lessons.indexOf(x.l) + 1) + ' 课' });
    if (st && les) { const key = st.id + '/' + les.id, i = stages.indexOf(st), k = st.lessons.indexOf(les), core = state.track === 'core';
      const fin = { href: '#' + st.id + '/finish', title: '完成第 ' + i + ' 章：项目与自测', sub: stages[i + 1] ? '接着是第 ' + (i + 1) + ' 章 · ' + stages[i + 1].title : '', where: '本章结尾' };
      if (core) { const keys = coreKeys(), at = keys.indexOf(key), p = ALL.findIndex(x => x.k === key), pos = k2 => ALL.findIndex(x => x.k === k2);
        const prevK = at >= 0 ? keys[at - 1] : keys.filter(k2 => pos(k2) < p).pop(), nextK = at >= 0 ? keys[at + 1] : keys.find(k2 => pos(k2) > p);
        return { crumbs: [['#' + st.id, '第 ' + i + ' 章 · ' + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: at >= 0 ? '核心课 ' + (at + 1) + ' / ' + keys.length : '非核心课', frac: at >= 0 ? (at + 1) / keys.length : 0,
          prev: prevK ? lk(byKey(prevK)) : { href: '#path', title: '核心路径', where: '返回' }, next: nextK ? lk(byKey(nextK)) : { href: '#path', title: '核心路径已完成', sub: '接下来学进阶课', where: '完成' }, track: true }; }
      return { crumbs: [['#' + st.id, '第 ' + i + ' 章 · ' + st.short], [null, i + '.' + (k + 1) + ' ' + les.title]], pos: '第 ' + (k + 1) + ' / ' + st.lessons.length + ' 课', frac: (k + 1) / st.lessons.length,
        prev: k > 0 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k - 1].id)) : { href: '#' + st.id, title: '第 ' + i + ' 章 · ' + st.title, where: '返回' }, next: k < st.lessons.length - 1 ? lk(ALL.find(x => x.k === st.id + '/' + st.lessons[k + 1].id)) : fin, track: true }; }
    if (st) { const i = stages.indexOf(st), a = stages[i - 1], b = stages[i + 1], first = st.lessons[0];
      return { crumbs: [['#map/s-route', '课程'], [null, '第 ' + i + ' 章 · ' + st.title]], pos: '第 ' + i + ' / ' + (stages.length - 1) + ' 章', frac: (i + 1) / stages.length,
        prev: a ? { href: '#' + a.id, title: a.title, where: '第 ' + (i - 1) + ' 章' } : { href: '#map', title: '概览', where: '返回' },
        next: first ? { href: '#' + st.id + '/' + first.id, title: first.title, sub: first.q || '', where: '第一课' } : b ? { href: '#' + b.id, title: b.title, where: '第 ' + (i + 1) + ' 章' } : null }; }
    const n = STD_ORDER.indexOf(current); if (n < 0) return { crumbs: [['#map', 'Tandem'], [null, PAGE_NAMES[current] || '']], pos: '', frac: 0, prev: { href: '#map', title: '概览', where: '返回' }, next: null };
    const pg = k => k ? { href: '#' + k, title: PAGE_NAMES[k], where: '本标准' } : null;
    return { crumbs: [['#map', '本标准'], [null, PAGE_NAMES[current]]], pos: '第 ' + (n + 1) + ' / ' + STD_ORDER.length + ' 部分', frac: (n + 1) / STD_ORDER.length, prev: pg(STD_ORDER[n - 1]), next: pg(STD_ORDER[n + 1]) || { href: '#path', title: '核心路径', where: '然后学习' } };
  }
  function locBar(q) {
    return `<nav class="locbar" aria-label="当前位置"><div class="lb-where">${q.crumbs.map(c => c[0] ? `<a href="${c[0]}">${esc(c[1])}</a><span aria-hidden="true">›</span>` : `<b>${esc(c[1])}</b>`).join('')}</div>
      ${q.track ? `<div class="lb-track" role="group" aria-label="“下一页”经过哪些课"><button data-track="all" aria-pressed="${state.track !== 'core'}">全部课</button><button data-track="core" aria-pressed="${state.track === 'core'}">仅核心课</button></div>` : ''}
      <span class="lb-pos">${esc(q.pos)}</span>
      ${q.prev ? `<a class="lb-btn" href="${q.prev.href}" title="${esc(q.prev.title)}" aria-label="上一页：${esc(q.prev.title)}">‹</a>` : '<span class="lb-btn off" aria-hidden="true">‹</span>'}${q.next ? `<a class="lb-btn fw" href="${q.next.href}" title="${esc(q.next.title)}">下一页 ›</a>` : '<span class="lb-btn off fw" aria-hidden="true">下一页 ›</span>'}
      <i class="lb-bar" style="width:${Math.round(q.frac * 100)}%"></i></nav>`;
  }
  const seqPager = q => `<nav class="pager lp">${q.prev ? `<a href="${q.prev.href}"><small>← ${esc(q.prev.where || '上一页')}</small><b>${esc(q.prev.title)}</b></a>` : '<span></span>'}${q.next ? `<a class="fw" href="${q.next.href}"><small>下一页：${esc(q.next.where || '')} →</small><b>${esc(q.next.title)}</b>${q.next.sub ? `<span>${esc(q.next.sub)}</span>` : ''}</a>` : ''}</nav>`;
  const nextCore = () => { const k = coreKeys().find(x => !labDone(x)); return k ? byKey(k) : null; };
  const rankCount = r => stages.reduce((a, st) => a + st.lessons.filter(l => l.rank === r).length, 0);
  const tag = l => l.rank ? `<span class="rk ${l.rank}" title="${RANK[l.rank][1]}">${RANK[l.rank][0]}</span>` : '';
  const passes = () => `<ol class="passes">
      <li class="core"><span class="eyebrow">第一遍</span><b>核心路径</b><span>${rankCount('core')} 课，按周期的顺序阅读。足以让你在真实团队里按本标准工作。连同实验约 35 小时。</span><a href="#path">走核心路径 →</a></li>
      <li class="depth"><span class="eyebrow">第二遍</span><b>进阶</b><span>${rankCount('depth')} 课，磨炼核心课要求你具备的判断力：Web、数据、架构、模型和资金在底层是如何运作的。每一章先学核心课，再学进阶课。</span></li>
      <li class="ref"><span class="eyebrow">需要时</span><b>参考</b><span>${rankCount('ref')} 课，需要时再打开：专门的算法、关于学习的证据，以及职业方面的材料。知道有这些课就行，用到时再读。</span></li></ol>`;
  function renderPath() {
    const keys = coreKeys(), done = keys.filter(labDone).length, nx = nextCore(); let n = 0;
    return `<div class="col" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">路线说明</span><span class="pill">${keys.length} 节核心课</span><span class="pill">已完成 ${done}</span></div>
        <h1>核心路径</h1><p class="lede">按本标准工作的最短路线：${keys.length} 课，按章的顺序排列，每一章只取本标准离不开的内容。每一课都注明它服务于周期的哪个阶段。</p></header>
      <section class="block"><h2><small>怎么走</small>三遍，按这个顺序</h2>${passes()}
        <div class="prose"><p><strong>每一课都是同样的五步：</strong>读懂思路，操作每一张图直到你能预测它，看它在新型银行里位于何处，和你的助手一起做实验，然后运行检验。实验的检验通过了，这一课才算完成，而不是读到页面底部就算。</p></div>
        ${nx ? `<a class="next" href="#${nx.k}"><span class="eyebrow">${done ? '继续核心路径' : '从这里开始'} · 第 ${keys.indexOf(nx.k) + 1} / ${keys.length} 步</span><b>${esc(nx.l.title)}</b><span>${esc(nx.l.q || '')}</span></a>` : '<div class="next"><span class="eyebrow">核心路径已完成</span><b>你已经做完所有核心实验。</b><span>开始第二遍：每一章的进阶课。</span></div>'}</section>
      <section class="block"><h2><small>开始之前</small>先读两个规范性部分</h2>
        <ol class="path"><li><a href="#map" data-goto="s-loop"><i>·</i><span><b>周期</b><small>十个阶段，各由谁来做，以及每个阶段的安全职责。完整播放一圈。</small></span><em></em></a></li>
        <li><a href="#method"><i>·</i><span><b>Tandem 方法</b><small>人、团队和代理如何协作：角色、风险等级、值守、协调代理和二十五条规则。</small></span><em></em></a></li></ol></section>
      ${stages.map((st, i) => { const ls = keys.map(byKey).filter(x => x.st === st); return ls.length ? `<section class="part"><h3><span>第 ${i} 章</span>${esc(st.title)}</h3><ol class="path">${ls.map(x => `<li class="${labDone(x.k) ? 'done' : ''}"><a href="#${x.k}" data-settrack="core"><i>${x.l.coreAt + 1}</i><span><b>${esc(x.l.title)}</b><small>${esc(x.l.q || '')}</small><small class="from">服务于：${esc(x.l.serves || '')}</small></span><em>${labDone(x.k) ? '实验已完成' : ''}</em></a></li>`).join('')}</ol></section>` : ''; }).join('')}
      <section class="block"><h2><small>核心之后</small>第二遍，逐章进行</h2>
        <div class="tablewrap"><table class="plan"><tr><th>章</th><th>进阶课</th><th>参考</th></tr>${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a></td><td>${st.lessons.filter(l => l.rank === 'depth').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join('；') || '—'}</td><td>${st.lessons.filter(l => l.rank === 'ref').map(l => `<a href="#${st.id}/${l.id}">${esc(l.title)}</a>`).join('；') || '—'}</td></tr>`).join('')}</table></div></section>
      <nav class="pager"><a href="#map">← 本标准</a><a href="#method">方法 →</a></nav></div>`;
  }
  function renderOverview() {
    const o = overview, nx = nextStep();
    return `<div class="col wide" style="--line:var(--signal)">
      <header class="hero"><span class="eyebrow">面向软件工程师的开放标准 · 版本 ${window.TANDEM.version} · ${window.TANDEM.date}</span>
        <h1>AI 写代码，<em>你</em>为它负责。</h1>
        <p class="lede">代理让产出代码变得廉价。现在值钱的是代码周围的一切：选对方案，证明结果正确，保证安全，以及决定什么值得构建。这是一份关于如何做这些工作的标准，面向新一代工程师和他们加入的团队。它分为四个部分，每一部分都可以动手操作，而不只是阅读。</p>
        <div class="three four4">
          <a href="#" data-jump="s-loop"><span class="eyebrow">1 · 周期</span><b>融入 AI 的 DevSecOps</b><span>十个阶段连成一圈。每个阶段都有安全和证据。其中三个阶段必须有人参与，另有一个阶段由人按风险评审。</span></a>
          <a href="#method"><span class="eyebrow">2 · 方法</span><b>Tandem</b><span>人、团队和代理如何协作：角色、风险等级、对运行中系统的值守、知道何时该问人的协调代理，以及用来对照检查团队的二十五条规则。</span></a>
          <a href="#" data-jump="s-product"><span class="eyebrow">3 · 参考产品</span><b>一家用代理运转的小型新型银行</b><span>五个人和他们的代理运营一家银行，服务从海外收款的自由职业者，资金走稳定币通道。过去要占满整个部门的机械性工作由代理来做。每一课都会说明它的思路在这家银行里位于何处。</span></a>
          <a href="#" data-jump="s-route"><span class="eyebrow">4 · 课程</span><b>${stages.length} 章，${nLessons()} 课</b><span>工程师要这样工作必须懂什么，按能让“把工作交给代理”变得安全的顺序排列。</span></a>
        </div></header>
      <section class="block" id="s-loop"><h2><small>1 · 周期</small>开发、安全和运维，合为一个周期</h2>
        <p style="max-width:760px">生成代码不再是慢的环节，所以工作围绕证明来组织。每个阶段都有一位负责人、一项安全职责和一份证据，最后一个阶段又接回第一个：出过的任何问题，都会变成下一轮的一条测试或一条规则。课程的每一章都会说明它训练哪些阶段。</p>
        <figure class="demo" data-demo="aiCycle"></figure>
        <p style="max-width:760px">代理是快的那一部分。跟着一个变更走完一圈周期，把分钟数加起来：机器不到一小时就做完了，而这个变更仍然要花大半天，因为它在等人做决定。</p>
        <figure class="demo" data-demo="cycleTime"></figure>
        <a class="next alt" href="#estimate"><span class="eyebrow">写给做计划的人</span><b>估算项目</b><span>按风险等级清点变更，描述团队，然后得到时间、成本、这些工时是谁的，以及哪些条件必须到位。</span></a></section>
      <section class="block" id="s-method"><h2><small>2 · 方法</small>Tandem：人和代理如何协作</h2>
        <p style="max-width:760px">周期说的是一个变更会经历什么。方法说的是一个团队如何推动许多变更走向一个结果：谁对什么负责，每个变更得到多少关注，团队每周看什么。它由 Shape Up、看板（Kanban）、极限编程（Extreme Programming）、持续发现（continuous discovery）、DevSecOps 和站点可靠性工程（SRE）中，在模型写大部分代码时仍然成立的部分组合而成。</p>
        <figure class="demo" data-demo="threeLoops"></figure>
        <a class="next" href="#method"><span class="eyebrow">本标准第 2 部分</span><b>阅读完整的方法</b><span>六种适用场景、四个角色、四个风险等级、值守，以及用来对照检查你团队的二十五条规则。</span></a>
        <a class="next alt" href="#agents"><span class="eyebrow">2.1 版新增</span><b>工作中的代理</b><span>反馈在每个阶段从哪里进入，工作如何切分到适合代理的上下文，协调代理，把决策交给人的九个触发条件，以及本标准已知的薄弱点。</span></a>
        <a class="next alt" href="#tests"><span class="eyebrow">我们怎么知道</span><b>实地检验</b><span>1.0 版用真实事故、真实项目和一次现场构建实验检验过。它干净利落拦住的非常少。此后的每个版本，都是根据这次检验暴露出来的问题写的。</span></a></section>
      <section class="block" id="s-product"><h2><small>3 · 参考产品</small>一个产品，按本标准构建</h2>
        <figure class="demo" data-demo="anatomy"></figure>
        <p style="max-width:760px">那张图最下面一行，是银行过去花人手的地方。这些岗位大多是阅读、比对和起草，现在这些是代理的工作。留给这五个人的，是每一个可能伤害客户的决定。</p>
        <figure class="demo" data-demo="opsDesk"></figure>
        <p style="max-width:760px">以上是静止状态的产品。下面是同一个产品在变化：一个功能（支付链接）走完一圈周期，从一位自由职业者的抱怨到一个经过度量的结果，每一步都附上所用的 prompt。</p>
        <figure class="demo" data-demo="journey"></figure></section>
      <section class="block" id="s-route"><h2><small>4 · 课程</small>十章，按能让交接变得安全的顺序排列</h2>
        <p style="max-width:760px">这些章包含工程师需要的一切，按主题分组，并按一条原则排序：<strong>你检验结果的能力增长多少，就多交出去多少。</strong>不必从头读到尾。每一课都有分级，下面的核心路径按周期的顺序横穿各章。</p>
        <div class="routemap">${routeMapSvg()}</div>
        <h3 class="h3">怎么走：按本标准对它的依赖程度分级</h3>${passes()}
        ${(() => { const c = nextCore(), keys = coreKeys(); return c ? `<a class="next" href="#${c.k}"><span class="eyebrow">${keys.some(labDone) ? '继续核心路径' : '你的第一步'} · ${keys.indexOf(c.k) + 1} / ${keys.length}</span><b>${esc(c.l.title)}</b><span>${esc(c.l.q || '')}</span></a>` : '<a class="next" href="#path"><span class="eyebrow">核心路径已完成</span><b>开始第二遍</b><span>进阶课，逐章进行。</span></a>'; })()}
        <div class="tablewrap"><table class="plan spine"><tr><th>章</th><th>你将学会</th><th>它训练的周期阶段</th><th>新型银行得到什么</th></tr>
        ${stages.map((st, i) => { const t = T.STOPS[st.id] || { loop: [], app: '' }; return `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.short)}</b></a><br><span class="src">${esc(st.time)}</span></td><td>${esc(st.tagline)}</td><td>${t.loop.length === T.LOOP.length ? '全部十个' : t.loop.length ? t.loop.map(k => esc(T.LOOP[k])).join('、') : '引入周期'}</td><td>${esc(t.app)}</td></tr>`; }).join('')}</table></div></section>
      <section class="block"><h2><small>每一课怎么上</small>同样的五步，重复 ${nLessons()} 次</h2>
        <ol class="moves"><li><b>一个问题</b><span>这一课要回答的问题，用大白话说。</span></li><li><b>一张你来操作的图</b><span>一个动画或图示，一步步操作，直到你能预测它。</span></li><li><b>在新型银行里</b><span>这个思路在真实产品中位于何处，以及没有它时出过什么问题。</span></li><li><b>一个 AI 实验</b><span>和助手或编码代理一起完成的任务，附一个可改写的 prompt。</span></li><li><b>一项你来运行的检验</b><span>由你亲自验证的东西。检验通过之前，实验不算完成。</span></li></ol>
        <p style="max-width:760px">从第一天起，每个实验你都用 AI。一路上变化的是由谁来思考。每个实验标有四种模式之一，从开始时以“教练”为主，到最后以“构建者”为主。</p>
        <div class="cards four">${o.modes.map(m => `<div class="fact"><span class="eyebrow">${m[2]}</span><span class="n" style="font-size:26px">${m[1]}</span><p>${m[3]}</p></div>`).join('')}</div></section>
      <section class="block" style="max-width:760px"><h2><small>从这里开始</small>今天的三步</h2>
        <ol class="rules">${o.start.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}</ol></section>
      <section class="block"><h2><small>找到你的章</small>不借助外力，给自己打分</h2><figure class="demo" data-demo="radar"></figure></section>
      <section class="block" style="max-width:760px"><h2><small>在找什么？</small>查找一课</h2>
        <div class="ctl"><label for="find-q" style="flex:1">搜索 ${nLessons()} 课 <input type="text" id="find-q" placeholder="例如：索引、prompt 注入、留存" autocomplete="off" style="flex:1;min-width:0"></label></div>
        <ul class="res" id="find-out" aria-live="polite"></ul>
        <p class="src">被某个词卡住了？<a href="#glossary">术语表</a>用大白话解释本标准的术语。</p></section>
      <section class="block" style="max-width:760px"><h2><small>习惯</small>用 AI 学习的六条规则</h2>
        <ol class="rules">${o.rules.map(s => `<li><div><b>${s[0]}</b> ${s[1]}</div></li>`).join('')}</ol></section>
      <details class="fold big"><summary><small>你的节奏</small>要花多长时间：规划器、普通的一周，以及时间表</summary>
        <section class="block"><figure class="demo" data-demo="planner"></figure></section>
        <section class="block" style="max-width:760px"><h3>一周十五小时是什么样</h3>
        <div class="tablewrap"><table class="plan"><tr><th>时段</th><th>小时</th><th>你做什么</th></tr>
        <tr><td>课和图</td><td class="num">3</td><td>两到三课。操作每一张图，直到你能预测它会做什么。</td></tr>
        <tr><td>AI 实验</td><td class="num">4</td><td>每课一个实验，和你的助手或编码代理一起做。每个实验结束时运行检验。</td></tr>
        <tr><td>里程碑项目</td><td class="num">5</td><td>构建本章的项目。大部分学习发生在这里。</td></tr>
        <tr><td>独立时段</td><td class="num">2</td><td>关掉助手。重做本周早些时候做过的东西，或者手工调试。</td></tr>
        <tr><td>复习和写作</td><td class="num">1</td><td>对旧内容做间隔自测，更新你的错题记录，公开写一篇短笔记。</td></tr></table></div></section>
        <section class="block"><h3>课程一览</h3>
        <div class="tablewrap"><table class="plan"><tr><th>章</th><th>时间</th><th>这里怎么用 AI</th><th>何时可以离开</th></tr>
        ${stages.map((st, i) => `<tr><td><a href="#${st.id}"><b>${i} · ${esc(st.title)}</b></a></td><td class="num">${esc(st.time)}</td><td>${esc(st.ai)}</td><td>${esc(st.exit)}</td></tr>`).join('')}</table></div>
        <p class="src">时间指你自己投入注意力的小时数，按课估算，没有在真实学习者身上测量过。整条核心路径约 ${Math.round(stages.reduce((a, st) => a + ((st.hours || {}).core || 0), 0))} 小时。各章在实践中有重叠：安全和产品方面的习惯很早就开始，之后逐步加深。</p></section></details>
      <details class="fold big"><summary><small>本标准为何存在</small>证据：市场上发生了什么变化，以及它目前还不能告诉你什么</summary>
        <section class="block"><div class="cards">${o.facts.map(f => `<div class="fact"><span class="n">${f[0]}</span><p>${f[1]}</p><small>${f[2]}</small></div>`).join('')}</div>
        <div class="prose" style="max-width:760px">${o.marketNote}</div></section>
        <section class="block" style="max-width:760px"><h3>技能，按它们现在能让你拉开多大差距排序</h3>
        <ol class="rules">${o.skills.map(s => `<li><div><b>${s[0]}.</b> ${s[1]}</div></li>`).join('')}</ol>
        <p class="src">这个排序是根据上面的证据作出的推断，不是调查结果。</p></section>
        <section class="block"><h3>日常工作发生了什么变化</h3>
        <div class="tablewrap"><table class="plan"><tr><th></th><th>过去的做法</th><th>现在的做法</th></tr>
        ${o.shift.map(r => `<tr><td><b>${r[0]}</b></td><td style="color:var(--muted)">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">左列作为基础仍然重要：你无法评审自己本来就不可能理解的东西。课程两者都教，顺序以让右列变得安全为准。</p></section>
        <section class="block" style="max-width:760px"><h3>证据目前还不能告诉你什么</h3><div class="prose">${o.limits}</div></section></details>
    </div>`;
  }

  // -------------------------------------------------------------- station
  // A lesson's figures. A body may place one where it is discussed with <!--fig:name-->; the rest follow the text.
  function lessonBody(st, l) {
    const k = st.id + '/' + l.id, figs = [];
    const fig = (name, key) => figs.push({ name, html: name === 'kit' ? `<details class="fold proof"><summary>可选的证明（含代码）：模型在这里出错，一个测试把它拦住</summary><figure class="demo" data-demo="kit" data-key="${key}"></figure></details>` : `<figure class="demo" data-demo="${name}"${key ? ` data-key="${key}"` : ''}></figure>` });
    if (l.demo) fig(l.demo); if (VIS[k]) fig(VIS[k], k); (l.more || []).forEach(m => fig(m[0], m[1])); if (FLAWS[k]) fig('flaw', k);
    const body = l.body.replace(/<!--fig:(\w+)-->/g, (m, n) => { const f = figs.find(x => !x.used && x.name === n); if (!f) return ''; f.used = true; return f.html; });
    return `<div class="prose">${body}</div>${figs.filter(f => !f.used).map(f => f.html).join('')}`;
  }
  const tutorHtml = () => `<section class="tutor" hidden><h3>就本章向导师提问</h3><p class="src">回答来自 Claude，并遵循“先尝试”规则：得到答案之前，你会先被反问一个问题。</p><div class="log" aria-live="polite"></div>
        <div class="ctl"><button class="btn" data-ask="Quiz me on this chapter. Ask one question at a time and wait for my answer.">考考我</button><button class="btn" data-ask="Give me one practice exercise for this chapter that I should solve without AI. Do not include the solution.">给我一道练习</button><button class="btn" data-ask="Show me a short, flawed piece of AI-written code or design related to this chapter and ask me to find the flaw. Do not reveal it yet.">找出缺陷</button></div>
        <form><label for="tutor-q" class="src" style="flex-basis:100%">你的问题或回答</label><textarea id="tutor-q" placeholder="说明你试过什么，或回答导师的问题"></textarea><button class="btn primary">发送</button></form></section>`;
  const partsOf = st => (T.STOPS[st.id] && T.STOPS[st.id].parts) || [['全部课', '', st.lessons.map(l => l.id)]];
  function renderStage(st) {
    const i = stages.indexOf(st), prev = stages[i - 1], next = stages[i + 1], t = T.STOPS[st.id], parts = partsOf(st);
    const labsDone = st.lessons.filter(l => state.done['lab/' + st.id + '/' + l.id]).length;
    return `<div class="col" style="--line:var(--l-${st.line})">
      <header class="st-head"><div class="meta"><span class="pill solid">第 ${i} 章</span><span class="pill">${esc(st.lineName)}</span><span class="pill">${esc(st.time)}</span></div>
        <h1>${esc(st.title)}</h1><p class="lede">${esc(st.tagline)}</p></header>
      ${t ? `<section class="spine"><p class="arrive">${esc(t.arrive)}</p>
        <div class="sp"><h2>在周期中</h2>${loopBar(t.loop)}<p>${esc(t.role)}</p></div>
        <div class="sp"><h2>在新型银行里</h2><p>${esc(t.app)}</p></div>
        <div class="sp"><h2>这里你怎么用 AI</h2><p>${esc(st.ai)}</p></div></section>` : ''}
      <section class="block"><h2><small>为什么学这一章</small>为什么它现在重要</h2><div class="prose">${st.why}</div></section>
      <section class="block"><h2><small>课 · 已完成实验 ${labsDone} / ${st.lessons.length}</small>${st.lessons.length} 课，分 ${parts.length} 部分</h2>
        <p class="src">核心 ${st.lessons.filter(l => l.rank === 'core').length} 课，进阶 ${st.lessons.filter(l => l.rank === 'depth').length} 课，参考 ${st.lessons.filter(l => l.rank === 'ref').length} 课。核心课在<a href="#path">核心路径</a>上；进阶课留到第二遍再学。</p>
        ${parts.map((p, pk) => `<div class="part"><h3><span>第 ${pk + 1} 部分</span>${esc(p[0])}</h3>${p[1] ? `<p>${esc(p[1])}</p>` : ''}<ol class="path">${p[2].map(id => { const l = st.lessons.find(x => x.id === id), k = st.lessons.indexOf(l), done = state.done['lab/' + st.id + '/' + id]; return l ? `<li class="${done ? 'done' : ''}"><a href="#${st.id}/${l.id}"><i>${i}.${k + 1}</i><span><b>${esc(l.title)} ${tag(l)}</b>${l.q ? `<small>${esc(l.q)}</small>` : ''}</span><em>${done ? '实验已完成' : ''}</em></a></li>` : ''; }).join('')}</ol></div>`).join('')}</section>
      <aside class="callout"><h3>在本章使用 AI：${esc(st.ai)}</h3><div class="cols"><div class="do"><h4>要做</h4><ul>${st.aiDo.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="dont"><h4>避免</h4><ul>${st.aiDont.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div></aside>
      <section class="project" id="finish"><span class="eyebrow">里程碑项目</span><h3>${esc(st.project.title)}</h3><p>${esc(st.project.brief)}</p><ul>${st.project.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p><b>出口检验，不借助外力：</b>${esc(st.exit)}</p></section>
      <section class="block"><h2><small>跟踪进度</small>不用助手，你能做到吗？</h2><ul class="checks">${st.checklist.map(c => `<li><label><input type="checkbox" id="ck-${st.id}-${c[0]}" data-ck="${key(st, c[0])}" ${state.done[key(st, c[0])] ? 'checked' : ''}><span>${esc(c[1])}</span></label></li>`).join('')}</ul></section>
      <section class="block"><h2><small>回忆提取</small>自测</h2><div class="quiz">${st.quiz.map(q => renderQ(st, q)).join('')}</div></section>
      ${tutorHtml()}
      <section class="block"><h2><small>深入</small>资源</h2><ul class="res">${st.resources.map(r => `<li><div><a href="${esc(r[2])}"><b>${esc(r[0])}</b></a><span class="tag">${esc(r[4])}</span></div><span>${esc(r[1])}。${esc(r[3])}</span></li>`).join('')}</ul></section>
      <nav class="pager">${prev ? `<a href="#${prev.id}">← ${i - 1} · ${esc(prev.title)}</a>` : '<a href="#map">← 本标准</a>'}${next ? `<a href="#${next.id}">${i + 1} · ${esc(next.title)} →</a>` : '<a href="#map">返回课程地图 →</a>'}</nav>
    </div>`;
  }
  function renderLesson(st, l) {
    const i = stages.indexOf(st), k = st.lessons.indexOf(l), prev = st.lessons[k - 1], next = st.lessons[k + 1], nextSt = stages[i + 1];
    const parts = partsOf(st), pk = parts.findIndex(p => p[2].includes(l.id)), part = parts[pk];
    return `<div class="col" style="--line:var(--l-${st.line})">
      <header class="st-head lh">
        <div class="meta"><span class="pill solid">第 ${i}.${k + 1} 课</span>${part ? `<span class="pill">第 ${pk + 1} 部分 · ${esc(part[0])}</span>` : ''}${tag(l)}${l.rank === 'core' ? `<a class="pill" href="#path">核心课 ${l.coreAt + 1} / ${coreKeys().length} · 服务于 ${esc(l.serves)}</a>` : ''}</div>
        <h1>${esc(l.title)}</h1>${l.q ? `<p class="lede q">${esc(l.q)}</p>` : ''}
        <ol class="five" aria-label="如何阅读本页"><li>读懂思路</li><li>操作图示</li><li>放到产品里</li><li>用 AI 做实验</li><li>运行检验</li></ol></header>
      <article class="lesson" id="l-${l.id}">${lessonBody(st, l)}
        ${l.app ? `<aside class="incase"><h2>在新型银行里</h2><p>${esc(l.app)}</p><a href="#map" data-goto="s-product">查看整个产品 →</a></aside>` : ''}
        ${renderLab(st, l)}</article>
      ${tutorHtml()}
      ${seqPager(seqInfo(st, l))}
    </div>`;
  }
  function renderLab(st, l) {
    const lab = LABS[st.id + '/' + l.id]; if (!lab) return '';
    const m = MODES[lab.mode] || MODES.coach;
    return `<section class="ailab" data-mode="${lab.mode}"><div class="lab-top"><span class="pill solid">AI 实验</span><span class="lab-mode"><b>${m[0]}</b> · ${m[1]}</span></div>
      <h4>${esc(lab.title)}</h4><ol>${lab.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${lab.prompt.split('\n---\n').map((pr, k, all) => `<div class="prompt"><div class="prompt-bar"><span>${all.length > 1 ? (k === 0 ? '第一个 prompt' : '然后，作为单独的一条消息') : '可改写的 prompt'}</span><button class="btn copy" data-copy>复制</button></div><pre>${esc(pr)}</pre></div>`).join('')}
      <p class="verify"><b>由你验证：</b>${esc(lab.check)}</p>
      <div class="ctl"><label class="labdone"><input type="checkbox" id="lab-${st.id}-${l.id}" data-ck="lab/${st.id}/${l.id}" ${state.done['lab/' + st.id + '/' + l.id] ? 'checked' : ''}> 我做了这个实验并运行了检验</label>
      <button class="btn" data-labtutor="${st.id}/${l.id}" hidden>带我一步步做这个实验</button></div></section>`;
  }
  function renderQ(st, q) {
    const got = state.quiz[key(st, q.id)], answered = got !== undefined;
    // stable shuffle per question, so the right answer is not always in the same place
    let seed = [...key(st, q.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const order = q.opts.map((_, k) => k);
    for (let k = order.length - 1; k > 0; k--) { seed = (seed * 1664525 + 1013904223) >>> 0; const j = seed % (k + 1); [order[k], order[j]] = [order[j], order[k]]; }
    return `<div class="q" data-q="${key(st, q.id)}"><p class="qq">${esc(q.q)}</p><div class="opts">${order.map(k => `<button data-opt="${k}" class="${answered && k === q.a ? 'right' : answered && k === got ? 'wrong' : ''}">${esc(q.opts[k])}</button>`).join('')}</div>${answered ? `<p class="why"><b>${got === q.a ? '正确。' : '不完全对。'}</b> ${esc(q.why)}</p>` : ''}</div>`;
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
    const sys = `You are a tutor inside a learning guide for software engineers in the AI era. Current chapter: "${st.title}". Topics covered: ${st.lessons.map(l => l.title).join('; ')}. Teach for skill formation: if the learner has not shown an attempt, ask what they tried or ask them to predict first; give one hint at a time before any full answer; never write complete solutions to exercises; when they answer a quiz question, say whether it is right and why. Be concrete and brief, under 180 words. Plain text only, no Markdown symbols. Reply in Simplified Chinese.`;
    async function send(text) {
      if (busy || !text.trim()) return; busy = true;
      add('user', text); msgs.push({ role: 'user', content: text });
      const out = add('assistant', '思考中…'); ctl = new AbortController();
      try {
        const input = msgs.map((m, k) => k === 0 ? { role: m.role, content: sys + '\n\n学员：' + m.content } : m);
        const r = await sample(input, { cache: false, signal: ctl.signal, onText: ({ text }) => { out.textContent = text; log.scrollTop = log.scrollHeight; } });
        out.textContent = r.text; msgs.push({ role: 'assistant', content: r.text });
      } catch (e) {
        msgs.pop();
        if (e && e.code === 'not_granted') { box.hidden = true; }
        else out.textContent = e && e.code === 'rate_limited' ? '导师暂时被限流了。请一分钟后再试。' : '导师没能回答。请再试一次。';
      }
      busy = false;
    }
    tutorSend = k => {
      const lab = LABS[k]; if (!lab) return;
      box.scrollIntoView({ block: 'center' });
      send(`我想做 AI 实验“${lab.title}”（${(MODES[lab.mode] || MODES.coach)[0]}模式）。它的步骤：${lab.steps.join(' ')} 我的验证方式：${lab.check} 请一步一步带我做。先问我准备好了什么，不要替我做。`);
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
  const PAGE_NAMES = { map: '概览', method: '方法', agents: '工作中的代理', estimate: '估算项目', tests: '实地检验', path: '核心路径', glossary: '术语表' };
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
    a.parentNode.insertAdjacentHTML('beforeend', `<ol class="sub" aria-label="${st ? '本章的课' : '本页内容'}">${items.map(x => `<li><a href="${x.href}"${x.sec ? ` data-sec="${x.sec}"` : ''}${x.on ? ' aria-current="true"' : ''} title="${esc(x.label)}">${x.n ? `<i>${x.done ? '✓' : x.n}</i>` : ''}<span>${esc(x.label)}</span></a></li>`).join('')}</ol>`);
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
    let fab = $('#navfab'); if (!fab) { document.body.insertAdjacentHTML('beforeend', '<div class="navfab" id="navfab"><button id="nav-back" hidden><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M12 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></button><button id="nav-top" hidden aria-label="回到页面顶部"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M4 12l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'); fab = $('#navfab'); }
    const prev = NAV.title[navIdx - 1], b = $('#nav-back'); b.hidden = !(navIdx > 0 && prev); if (prev) { $('span', b).textContent = prev; b.setAttribute('aria-label', '返回：' + prev); }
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
    return les ? { href: '#' + h, kind: '第 ' + i + '.' + (st.lessons.indexOf(les) + 1) + ' 课 · 第 ' + i + ' 章 · ' + st.short, title: les.title, text: les.q || '', rank: les.rank }
      : st ? { href: '#' + h, kind: '第 ' + i + ' 章', title: st.title, text: st.tagline || '' }
      : { href: '#' + h, kind: '本标准', title: PAGE_NAMES[seg[0]], text: seg[1] ? '会打开该页的某一节。' : '' };
  }
  function openPeek(x) {
    let p = $('#peek'); if (!p) { document.body.insertAdjacentHTML('beforeend', '<div class="peek" id="peek" role="dialog" aria-label="这个链接通往哪里" hidden></div>'); p = $('#peek'); }
    p.innerHTML = `<small>这个链接会离开你正在读的页面</small><span class="pk-kind">${esc(x.kind)}${x.rank ? ' · ' + esc(RANK[x.rank][0]) : ''}</span><b>${esc(x.title)}</b>${x.text ? `<p>${esc(x.text)}</p>` : ''}<div class="pk-act"><a class="btn primary" href="${x.href}">打开</a><button class="btn" data-peek-close>继续阅读</button></div><span class="pk-note">你可以用左下角的返回按钮回来。</span>`;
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
      NAV.title[navIdx] = (les ? les.title : st ? st.title : PAGE_NAMES[current] || '概览') + (t ? '：' + secLabel(t) : ''); navSave(); navChrome(les ? les.title : st ? st.title : PAGE_NAMES[current] || '概览'); return;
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
    document.title = (les ? les.title + ' · ' : current === 'method' ? 'Tandem 方法 · ' : current === 'path' ? '核心路径 · ' : current === 'tests' ? '实地检验 · ' : current === 'agents' ? '工作中的代理 · ' : current === 'estimate' ? '估算项目 · ' : '') + (st ? st.title + ' · Tandem' : 'Tandem');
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
      const title = les ? les.title : st ? st.title : PAGE_NAMES[current] || '概览';
      NAV.title[navIdx] = title + (t && !wasPop ? '：' + secLabel(t) : ''); Object.keys(NAV.title).forEach(k => { if (+k > navIdx + 40) delete NAV.title[k]; }); navSave(); navChrome(title); spy(); }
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
      const done = ok => { cp.textContent = ok ? '已复制' : '请选中后复制'; setTimeout(() => { cp.textContent = '复制'; }, 1600); };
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
    out.innerHTML = hits.length ? hits.map(x => `<li><div><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}</b></a></div><span>第 ${x.i} 章 · ${esc(x.st.title)} · 第 ${x.i}.${x.k + 1} 课${x.l.q ? ' · ' + esc(x.l.q) : ''}</span></li>`).join('') : '<li><span>没有哪一课提到它。试试<a href="#glossary">术语表</a>。</span></li>';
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
    out.innerHTML = hits.length ? hits.map(x => `<li><a href="#${x.st.id}/${x.l.id}"><b>${esc(x.l.title)}</b><small>第 ${x.i} 章 · ${esc(x.st.short || x.st.title)}</small></a></li>`).join('') : '<li class="none">没有哪一课提到它。</li>';
  });
  window.addEventListener('hashchange', () => { route(false, true); const q = $('#rail-q'); if (q && q.value) { q.value = ''; $('#rail-hits').innerHTML = ''; document.body.classList.remove('searching'); } });

  // Markdown export gets the checklist with the viewer's ticks.
  addEventListener('claude:export', e => {
    try { e.detail.setRows('.checks', stages.flatMap((st, i) => st.checklist.map(c => ({ Chapter: i + ' · ' + st.title, Skill: c[1], Done: state.done[key(st, c[0])] ? '是' : '否' })))); } catch (err) { /* optional */ }
  });

  function start(d) {
    loadLocal(); merge(d);
    buildRail(); buildLangs(); route(true); initRemote();
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => state);
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
