// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-method.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// The standard's two normative parts: the cycle (DevSecOps with AI, drawn as a cycle) and
// Tandem, the working method for people, teams and their agents. Version 2.1: revised after field tests,
// then after an adversarial review (agents.js holds the part about how agents are organised).
(function () {
  // The one place the version is set. Every page reads it from here.
  const VERSION = '2.3', VDATE = __(0);
  // [version, what it was, how it was checked]
  const HISTORY = [
    ['1.0', __(1), __(2)],
    ['2.0', __(3), __(4)],
    ['2.1', __(5), __(6)],
    ['2.2', __(7), __(8)],
    ['2.3', __(461), __(462)]
  ];
  window.TANDEM = { version: VERSION, date: VDATE, HISTORY };
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- the cycle: [name, lane (0 you, 1 agent, 2 automation), human?, title, what happens, security at this stage, AI's part, evidence]
  const CY = [
    [__(9), 0, 'required', __(10), __(11), __(12), __(13), __(14)],
    [__(15), 1, '', __(16), __(17), __(18), __(19), __(20)],
    [__(21), 0, 'required', __(22), __(23), __(24), __(25), __(26)],
    [__(27), 1, '', __(28), __(29), __(30), __(31), __(32)],
    [__(33), 2, '', __(34), __(35), __(36), __(37), __(38)],
    [__(39), 1, '', __(40), __(41), __(42), __(43), __(44)],
    [__(45), 0, 'by risk', __(46), __(47), __(48), __(49), __(50)],
    [__(51), 2, '', __(52), __(53), __(54), __(55), __(56)],
    [__(57), 2, '', __(58), __(59), __(60), __(61), __(62)],
    [__(63), 0, 'required', __(64), __(65), __(66), __(67), __(68)]
  ];
  const LANE = [__(69), __(70), __(71)];

  D.aiCycle = el => {
    let i = 0, turn = 1, timer = null; const CX = 380, CYc = 218, R = 172, BW = 104, BH = 34, N = CY.length;
    const ang = k => (-90 + k * 360 / N) * Math.PI / 180, pt = (a, r) => [CX + (r || R) * Math.cos(a), CYc + (r || R) * Math.sin(a)];
    const gap = a => { const tx = Math.abs(Math.sin(a)), ty = Math.abs(Math.cos(a)); return (Math.min(tx > .01 ? (BW / 2) / tx : 1e9, ty > .01 ? (BH / 2) / ty : 1e9) + 5) / R; };
    el.innerHTML = `${__(72)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      let o = `<defs><marker id="rga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      o += `<circle class="frame" cx="${CX}" cy="${CYc}" r="112"/>`;
      for (let k = 0; k < N; k++) { const a1 = ang(k) + gap(ang(k)), a2 = ang(k + 1) - gap(ang(k + 1)), p1 = pt(a1), p2 = pt(a2);
        o += `<path class="edge${k === i ? ' on' : ''}" d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A ${R} ${R} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" marker-end="url(#rga)"/>`; }
      CY.forEach((s, k) => { const [x, y] = pt(ang(k));
        o += `<g class="nd" data-k="${k}" tabindex="0" role="button" aria-pressed="${k === i}${__(73)}${k + 1}${__(74)}${esc(s[0])}"><rect class="box${k === i ? ' on' : ''}${s[1] === 0 ? ' hum' : s[1] === 2 ? ' auto' : ''}" x="${(x - BW / 2).toFixed(1)}" y="${(y - BH / 2).toFixed(1)}" width="${BW}" height="${BH}" rx="9"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}">${k + 1} ${esc(s[0])}</text></g>`; });
      o += `<text text-anchor="middle" x="${CX}" y="${CYc - 30}" class="ctr">Dev · Sec · Ops</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc - 8}${__(75)}${CX}" y="${CYc + 12}${__(76)}${CX}" y="${CYc + 40}${__(77)}${turn}${__(78)}${CX}" y="${CYc + 56}${__(79)}`;
      svg.innerHTML = o; const s = CY[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(s[3])}</b>${esc(s[4])}${__(83)}${LANE[s[1]]}${s[2] === 'required' ? __(80) : s[2] ? __(81) : __(82)}${__(84)}${esc(s[5])}${__(85)}${esc(s[6])}${__(86)}${esc(s[7])}</dd></dl>`;
      out.textContent = `${__(87)}${i + 1}${__(88)}${N}${__(89)}${turn}${__(90)}`;
    }
    const step = d => { i += d; if (i >= N) { i = 0; turn++; } if (i < 0) { i = N - 1; turn = Math.max(1, turn - 1); } };
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(91); };
    el.addEventListener('click', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (n) { stop(); i = +n.dataset.k; draw(); return; }
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); step(-1); } if (a === 'next') { stop(); step(1); }
      if (a === 'play') { if (timer) { stop(); return; } ev.target.textContent = __(92); timer = setInterval(() => { step(1); draw(); }, 3800); }
      draw(); });
    svg.addEventListener('keydown', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (!n || (ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); stop(); i = +n.dataset.k; draw(); const f = svg.querySelector(`.nd[data-k="${i}"]`); if (f && f.focus) f.focus(); });
    draw(); return stop;
  };

  // ---- three loops at three speeds
  const RINGS = [
    [__(93), __(94), 54, [__(95), __(96), __(97)], __(98), __(99), __(100)],
    [__(101), __(102), 106, [__(103), __(104), __(105), __(106), __(107), __(108), __(109), __(110), __(111), __(112)], __(113), __(114), __(115)],
    [__(116), __(117), 158, [__(118), __(119), __(120), __(121), __(122), __(123)], __(124), __(125), __(126)]
  ];
  D.threeLoops = el => {
    let i = 1; const CX = 380, CYc = 190;
    el.innerHTML = `${__(127)}${RINGS.map((r, k) => `<button class="btn" data-k="${k}">${esc(r[0])} · ${esc(r[1])}</button>`).join('')}</div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() { let o = '';
      RINGS.forEach((r, k) => { o += `<circle class="lp${k === i ? ' on' : ''}" data-k="${k}" cx="${CX}" cy="${CYc}" r="${r[2]}"/>`; });
      const r = RINGS[i], n = r[3].length;
      r[3].forEach((t, k) => { const a = (-90 + k * 360 / n) * Math.PI / 180, x = CX + r[2] * Math.cos(a), y = CYc + r[2] * Math.sin(a);
        o += `<circle class="lpd" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text class="sub halo" text-anchor="${Math.abs(Math.cos(a)) < .3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'}" x="${(x + (Math.abs(Math.cos(a)) < .3 ? 0 : Math.cos(a) > 0 ? 10 : -10)).toFixed(1)}" y="${(y + (Math.abs(Math.cos(a)) < .3 ? (Math.sin(a) < 0 ? -11 : 19) : 4)).toFixed(1)}">${esc(t)}</text>`; });
      RINGS.forEach((q, k) => { if (k !== i) o += `<text class="sub halo dim" text-anchor="middle" x="${CX}" y="${CYc + q[2] + 4}">${esc(q[0].toLowerCase())}</text>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${esc(r[0])}${__(128)}${esc(r[1])}</b>${esc(r[4])}<span class="evi">${esc(r[5])}</span><span class="evi">${esc(r[6])}</span>`;
      el.querySelectorAll('.ctl [data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- risk tiers (version 2: the floor is set by what a change touches, not by its author)
  const TIERS = [
    [__(129), __(130), __(131), __(132), __(133), __(134), __(135), __(136)],
    [__(137), __(138), __(139), __(140), __(141), __(142), __(143), __(144)],
    [__(145), __(146), __(147), __(148), __(149), __(150), __(151), __(152)],
    [__(153), __(154), __(155), __(156), __(157), __(158), __(159), __(160)]
  ];
  D.tiers = el => {
    let i = 2;
    el.innerHTML = `${__(161)}${TIERS.map((t, k) => `<button class="btn" data-k="${k}">${t[0]} · ${t[1]}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = TIERS[i];
      cap.innerHTML = `<b>${t[0]}${__(162)}${esc(t[1].toLowerCase())}</b>${esc(t[2])} ${esc(t[3])}${__(163)}${esc(t[4])}${__(164)}${esc(t[5])}${__(165)}${esc(t[6])}${__(166)}${esc(t[7])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the watch: standing duties, for what is running and not being changed
  // [name, what it requires, how often, the field test that showed the gap]
  const WATCH = [
    [__(167), __(168), __(169), __(170)],
    [__(171), __(172), __(173), __(174)],
    [__(175), __(176), __(177), __(178)],
    [__(179), __(180), __(181), __(182)],
    [__(183), __(184), __(185), __(186)],
    [__(187), __(188), __(189), __(190)],
    [__(191), __(192), __(193), __(194)],
    [__(195), __(196), __(197), __(198)],
    [__(199), __(200), __(201), __(202)]
  ];
  D.watch = el => {
    let i = 1;
    el.innerHTML = `${__(203)}${WATCH.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = WATCH[i];
      cap.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}${__(204)}${esc(t[2])}${__(205)}${esc(t[3])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- profiles: who the standard fits, and how
  // [name, who, what changes, what never relaxes or what it cannot do]
  const PROFILES = [
    [__(206), __(207), __(208), __(209)],
    [__(210), __(211), __(212), __(213)],
    [__(214), __(215), __(216), __(217)],
    [__(218), __(219), __(220), __(221)],
    [__(222), __(223), __(224), __(225)],
    [__(226), __(227), __(228), __(229)]
  ];
  const NOTCOVERED = [[__(230), __(231)],
    [__(232), __(233)],
    [__(234), __(235)],
    [__(236), __(237)]];
  D.profiles = el => {
    let i = 0;
    el.innerHTML = `${__(238)}${PROFILES.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = PROFILES[i];
      cap.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}${__(239)}${esc(t[2])}${__(240)}${esc(t[3])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- Tandem: the text of the method
  const PRINCIPLES = [
    [__(241), __(242)],
    [__(243), __(244)],
    [__(245), __(246)],
    [__(247), __(248)],
    [__(249), __(250)],
    [__(251), __(252)],
    [__(253), __(254)],
    [__(255), __(256)]
  ];
  const ROLES = [
    [__(257), __(258), __(259)],
    [__(260), __(261), __(262)],
    [__(263), __(264), __(265)],
    [__(266), __(267), __(268)],
    [__(269), __(270), __(271)]
  ];
  const RACI = [[__(272), __(273), __(274), __(275)], [__(276), __(277), __(278), __(279)], [__(280), __(281), __(282), __(283)],
    [__(284), __(285), __(286), __(287)], [__(288), __(289), __(290), __(291)], [__(292), __(293), __(294), __(295)],
    [__(296), __(297), __(298), __(299)], [__(300), __(301), __(302), __(303)], [__(304), __(305), __(306), __(307)], [__(308), __(309), __(310), __(311)]];
  const CADENCE = [
    [__(312), __(313), __(314)],
    [__(315), __(316), __(317)],
    [__(318), __(319), __(320)],
    [__(321), __(322), __(323)],
    [__(324), __(325), __(326)],
    [__(327), __(328), __(329)],
    [__(330), __(331), __(332)],
    [__(333), __(334), __(335)]
  ];
  const ARTIFACTS = [[__(336), __(337), 'product/define'],
    [__(338), __(339), 'building/slices'], [__(340), __(341), 'algorithms/aitdd'],
    [__(342), __(343), 'architecture/adr'], [__(344), __(345), 'orientation/tools'],
    [__(346), __(347), 'quality/deploys'], [__(348), __(349), 'quality/review'],
    [__(350), __(351), 'security/supply'],
    [__(352), __(353), 'product/aiux'],
    [__(354), __(355), 'ai/agentic'],
    [__(356), __(357), 'architecture/agentready'],
    [__(358), __(359), 'quality/review']];
  const NUMBERS = [[__(360), __(361)], [__(362), __(363)], [__(364), __(365)], [__(366), __(367)],
    [__(368), __(369)], [__(370), __(371)], [__(372), __(373)], [__(374), __(375)],
    [__(376), __(377)], [__(378), __(379)],
    [__(380), __(381)], [__(382), __(383)]];
  const SOURCES = [
    ['Shape Up', __(384), __(385)],
    [__(386), __(387), __(388)],
    [__(389), __(390), __(391)],
    ['Scrum', __(392), __(393)],
    [__(394), __(395), __(396)],
    [__(397), __(398), __(399)],
    ['DevSecOps', __(400), __(401)],
    [__(402), __(403), __(404)],
    ['Team Topologies', __(405), __(406)],
    [__(407), __(408), __(409)],
    ['DORA', __(410), __(411)]
  ];
  // [group, rule, lesson]. Core rules never relax. Defaults may be adapted by a profile.
  const RULES = [
    ['flow', __(412), 'building/slices'],
    ['flow', __(413), 'algorithms/aitdd'],
    ['flow', __(414), 'quality/review'],
    ['flow', __(415), 'quality/review'],
    ['flow', __(416), 'quality/review'],
    ['flow', __(417), 'quality/deploys'],
    ['flow', __(418), 'quality/delivery'],
    ['flow', __(419), 'quality/deploys'],
    ['watch', __(420), 'security/agentsec'],
    ['watch', __(421), 'security/breach'],
    ['watch', __(422), 'security/supply'],
    ['watch', __(423), 'quality/observe'],
    ['watch', __(424), 'architecture/failure'],
    ['watch', __(425), 'ai/aisec'],
    ['watch', __(426), 'security/ahead'],
    ['default', __(427), 'product/define'],
    ['default', __(428), 'quality/branches'],
    ['default', __(429), 'product/discovery'],
    ['default', __(430), 'product/define'],
    ['agents', __(431), 'ai/agentic'],
    ['agents', __(432), 'architecture/agentready'],
    ['agents', __(433), 'quality/gaming'],
    ['agents', __(434), 'security/agentsec'],
    ['agents', __(435), 'orientation/cycle'],
    ['agents', __(436), 'quality/review']
  ];
  const GROUPS = { flow: [__(437), __(438)], watch: [__(439), __(440)], agents: [__(441), __(442)], default: [__(443), __(444)] };

  window.PATH_METHOD = {
    RULES,
    html(state, stages) {
      const les = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? `<a href="#${sid}/${lid}">${esc(l.title)}</a>` : ''; };
      const done = RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length;
      let n = 0;
      return `${__(446)}${VERSION}${__(447)}${VERSION}${__(448)}${NOTCOVERED.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join('')}${__(449)}${PRINCIPLES.map(p => `<li><b>${esc(p[0])}</b><span>${esc(p[1])}</span></li>`).join('')}${__(450)}${ROLES.map(r => `<div class="fact"><span class="n" style="font-size:24px">${esc(r[0])}</span><p><strong>${esc(r[1])}</strong> ${esc(r[2])}</p></div>`).join('')}${__(451)}${RACI.map((r, k) => `<tr><td><b>${k + 1} · ${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}${__(452)}${CADENCE.map(c => `<tr><td class="num"><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}${__(453)}${ARTIFACTS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${les(a[2])}</td></tr>`).join('')}${__(454)}${NUMBERS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join('')}${__(455)}${Object.keys(GROUPS).map(g => `<h3 class="h3">${esc(GROUPS[g][0])}</h3><p class="src" style="max-width:760px">${esc(GROUPS[g][1])}</p><ul class="checks std">${RULES.map((r, k) => r[0] !== g ? '' : `<li><label><input type="checkbox" id="std-r${k + 1}" data-ck="std2/r${k + 1}" ${state.done['std2/r' + (k + 1)] ? 'checked' : ''}><span><b>${++n}.</b> ${esc(r[1])} <small>${les(r[2])}</small></span></label></li>`).join('')}</ul>`).join('')}${__(456)}${done}${__(457)}${RULES.length}${__(458)}${SOURCES.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join('')}${__(459)}${HISTORY.map(h => `<tr><td class="num"><b>${h[0]}${h[0] === VERSION ? __(445) : ''}</b></td><td>${esc(h[1])}</td><td>${esc(h[2])}</td></tr>`).join('')}${__(460)}`;
    }
  };
})();

}
