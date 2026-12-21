// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-estimate.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Estimating a project under the cycle: time, cost and assets from a count of slices by risk tier.
// All per-stage figures are planning assumptions, stated on the page, and meant to be replaced by a team's own measurements.
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STG = [__(0), __(1), __(2), __(3), __(4), __(5), __(6), __(7), __(8), __(9)];
  const ROLE = { O: __(10), S: __(13) }; // O: the owner of the change. S: the second person, who acts only on sensitive changes (Tier 2 and 3).

  // Per tier, per stage: minutes of machine time, minutes of attention by role, minutes waiting for a person (working hours).
  // [machine, {role: minutes}, wait]
  const T = [
    { name: __(14), label: __(15), eg: __(16), model: 1, dec: 0,
      st: [[1, { O: 5 }, 0], [0, {}, 0], [0, {}, 0], [5, {}, 0], [5, {}, 0], [0, {}, 0], [0, { O: 2 }, 0], [2, {}, 0], [0, {}, 0], [0, {}, 0]] },
    { name: __(17), label: __(18), eg: __(19), model: 8, dec: 0.5,
      st: [[2, { O: 35 }, 0], [3, {}, 0], [5, {}, 0], [20, {}, 0], [8, {}, 0], [5, {}, 0], [0, { O: 10 }, 30], [15, { O: 5 }, 0], [0, {}, 0], [0, { O: 10 }, 0]] },
    { name: __(20), label: __(21), eg: __(22), model: 30, dec: 1.5,
      st: [[3, { O: 80, S: 10 }, 0], [5, { O: 10, S: 5 }, 30], [8, { S: 45 }, 60], [40, {}, 0], [12, {}, 0], [10, { O: 5, S: 20 }, 0], [0, { S: 90 }, 240], [180, { O: 10, S: 5 }, 0], [0, {}, 0], [0, { O: 20 }, 0]] },
    { name: __(23), label: __(24), eg: __(25), model: 120, dec: 3,
      st: [[5, { O: 210, S: 30 }, 0], [10, { O: 30, S: 30 }, 120], [15, { S: 120 }, 240], [90, {}, 0], [20, {}, 0], [20, { O: 15, S: 45 }, 0], [0, { O: 240, S: 240 }, 480], [240, { O: 60, S: 60 }, 480], [0, {}, 0], [0, { O: 60 }, 0]] }
  ];
  // Why each stage costs what it does. Shown on the page so a manager can disagree with a specific line.
  const WHY = [
    [__(26), __(27), __(28)],
    [__(29), __(30), __(31)],
    [__(32), __(33), __(34)],
    [__(35), __(36), __(37)],
    [__(38), __(39), __(40)],
    [__(41), __(42), __(43)],
    [__(44), __(45), __(46)],
    [__(47), __(48), __(49)],
    [__(50), __(51), __(52)],
    [__(53), __(54), __(55)]
  ];
  const BENCH = [
    [__(56), __(57), __(58), __(59)],
    [__(60), __(61), __(62), __(63)],
    [__(64), __(65), __(66), __(67)],
    [__(68), __(69), __(70), __(71)],
    [__(72), __(73), __(74), __(75)],
    [__(76), __(77), __(78), __(79)],
    [__(80), '$60', __(81), __(82)],
    [__(83), __(84), __(85), __(86)],
    [__(87), __(88), __(89), __(90)],
    [__(91), __(92), __(93), '']
  ];
  const sum = (t, f) => t.st.reduce((a, s) => a + f(s), 0);
  const att = s => Object.values(s[1]).reduce((a, b) => a + b, 0);
  const per = t => ({ m: sum(t, s => s[0]), a: sum(t, att), w: sum(t, s => s[2]), role: Object.fromEntries(Object.keys(ROLE).map(r => [r, sum(t, s => s[1][r] || 0)])) });
  const dur = m => m >= 2880 ? (Math.round(m / 480 * 2) / 2) + __(94) : m >= 90 ? (Math.round(m / 30) / 2) + ' h' : Math.round(m) + ' min';
  const money = v => '$' + (v >= 10000 ? Math.round(v / 1000) + 'k' : Math.round(v).toLocaleString('en-US'));

  // ---- one turn of the cycle, by tier
  D.cycleTime = el => {
    let k = 2;
    el.innerHTML = `${__(95)}${T.map((t, j) => `<button class="btn" data-k="${j}">${t.name} · ${t.label}</button>`).join('')}${__(96)}`;
    const rows = el.querySelector('.ctime'), cap = el.querySelector('.cap');
    function draw() { const t = T[k], p = per(t), max = Math.max(...t.st.map(s => s[0] + att(s) + s[2]), 1);
      rows.innerHTML = t.st.map((s, j) => { const r = [s[0], att(s), s[2]], who = Object.keys(s[1]).map(x => ROLE[x]).join(__(97));
        return `<div class="r" role="row"><b>${j + 1} ${STG[j]}</b><span class="tr">${r.map((v, q) => v ? `<i class="t${q + 1}" style="width:${Math.max(1.2, v / max * 100).toFixed(1)}%"></i>` : '').join('')}</span><span class="n"${who ? ` title="${esc(who)}"` : ''}>${j === 8 ? __(98) : r[0] + r[1] + r[2] ? r.map((v, q) => v ? `<em class="t${q + 1}">${dur(v)}</em>` : '').join('') : __(99)}</span></div>`; }).join('');
      const work = p.m + p.a, all = work + p.w;
      cap.innerHTML = `<b>${esc(t.eg)}${__(100)}${dur(p.m)}${__(101)}${dur(p.a)}${__(102)}${dur(p.w)}${__(103)}${Math.round(p.a / work * 100)}${__(104)}${Math.round((p.a + p.w) / all * 100)}${__(105)}${Object.keys(ROLE).filter(r => p.role[r]).map(r => `${ROLE[r]} ${dur(p.role[r])}`).join(' · ')}${__(106)}${dur(p.m / 2)}${__(107)}${dur(all)}${__(108)}`;
      el.querySelectorAll('[data-k]').forEach((b, j) => { b.classList.toggle('primary', j === k); b.setAttribute('aria-pressed', j === k); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; k = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the estimator
  const PRESETS = [
    [__(109), __(110), { n0: 4, n1: 9, n2: 4, n3: 0, fresh: false }],
    [__(111), __(112), { n0: 25, n1: 60, n2: 30, n3: 2, fresh: true }],
    [__(113), __(114), { n0: 12, n1: 14, n2: 1, n3: 0, fresh: true }]
  ];
  // Everything a manager can change. [key, label, min, max, step, default, unit]
  const IN = [
    ['n0', __(115), 0, 60, 1, 4, ''], ['n1', __(116), 0, 120, 1, 9, ''], ['n2', __(117), 0, 60, 1, 4, ''], ['n3', __(118), 0, 8, 1, 0, ''],
    ['people', __(119), 1, 5, 1, 3, ''], ['focus', __(120), 2, 7, 0.5, 5, ' h'], ['rate', __(121), 20, 200, 5, 60, '$'],
    ['rework', __(122), 0, 70, 5, 20, '%'], ['waitx', __(123), 25, 800, 25, 100, '%'], ['modelx', __(124), 25, 400, 25, 100, '%'],
    ['tools', __(125), 0, 5000, 100, 1200, '$'], ['audit', __(126), 0, 150000, 5000, 40000, '$'], ['auditd', __(127), 0, 60, 1, 15, '']
  ];
  const OVERHEAD = 1.25, WATCH = 2, SETUP = 40, REDO = 0.5; // hours per person per week of rhythm (the weekly hour with users and the demo, plus the quarterly rehearsal spread over the quarter); hours per week on the watch; hours to set up a new product; share of a slice repeated on rework
  function calc(v, o) {
    o = o || {}; const n = [v.n0, v.n1, v.n2, v.n3], rw = Math.min(0.9, (v.rework / 100) * (o.rw || 1)), wx = (v.waitx / 100) * (o.wx || 1), mx = o.mx || 1, ppl = v.people + (o.plus || 0);
    let mach = 0, attn = 0, wait = 0, model = 0, lead = 0, slices = 0; const role = { O: 0, S: 0 };
    T.forEach((t, k) => { const p = per(t), f = n[k] * (1 + rw * REDO); slices += n[k];
      mach += f * p.m * mx; attn += f * (p.a + t.dec * 5); wait += f * (p.w + t.dec * 60) * wx; model += n[k] * (1 + rw) * t.model * (v.modelx / 100);
      Object.keys(role).forEach(r => { role[r] += f * p.role[r]; }); role.O += f * t.dec * 5;
      lead += f * (p.m * mx + p.a + (p.w + t.dec * 60) * wx); });
    const setup = v.fresh ? SETUP * 60 : 0; attn += setup; role.O += setup;
    const capDay = ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 60 / 5;     // minutes of slice work the team can give per day
    const byPeople = attn / Math.max(30, capDay), byFlow = lead / (480 * 2 * ppl);       // two slices in flight per person
    const days = Math.max(Math.max(byPeople, byFlow), v.n3 ? v.auditd + 3 : 0), weeks = days / 5;
    const ohHours = weeks * (ppl * OVERHEAD + WATCH), hours = attn / 60 + ohHours;
    const cost = { people: hours * v.rate, model, tools: v.tools * weeks / 4.35, audit: v.n3 * v.audit };
    const team = ppl * 40 * weeks * v.rate;
    return { team, slices, mach, attn, wait, role, days, weeks, hours, cost, total: cost.people + cost.model + cost.tools + cost.audit, bound: byPeople >= byFlow ? 'people' : 'flow', byPeople, byFlow, ppl };
  }
  D.estimate = el => {
    const v = { fresh: false }; IN.forEach(x => v[x[0]] = x[5]);
    const grp = [[__(128), IN.slice(0, 4)], [__(129), IN.slice(4, 7)], [__(130), IN.slice(7, 10)], [__(131), IN.slice(10)]];
    el.innerHTML = `${__(132)}${PRESETS.map((p, k) => `<button class="btn" data-p="${k}" title="${esc(p[1])}">${esc(p[0])}</button>`).join('')}${__(133)}${grp.map(g => `<h4 class="esth">${g[0]}</h4><div class="sliders">${g[1].map(x => `<label for="es-${x[0]}">${x[1]}<output></output><input type="range" id="es-${x[0]}" data-f="${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>`).join('')}
      <div class="estout" aria-live="polite"></div>`;
    const out = el.querySelector('.estout');
    function draw() {
      IN.forEach(x => { const i = el.querySelector('#es-' + x[0]); i.value = v[x[0]]; i.previousElementSibling.textContent = x[6] === '$' ? '$' + v[x[0]].toLocaleString('en-US') : v[x[0]] + x[6]; });
      el.querySelector('[data-fresh]').checked = v.fresh;
      const r = calc(v), lo = calc(v, { rw: 0.5, wx: 0.5 }), hi = calc(v, { rw: 2, wx: 2 });
      const wk = x => x.weeks < 1 ? Math.max(1, Math.round(x.days)) + __(134) : (Math.round(x.weeks * 2) / 2) + __(135);
      const warn = [];
      if (v.people === 1 && (v.n2 || v.n3)) warn.push(__(136));
      if (v.people === 2 && v.n3) warn.push(__(137));
      if (r.role.S / r.attn > 0.45 && v.people > 1) warn.push(__(138));
      if (!r.slices) warn.push(__(139));
      const sens = [[__(140), calc(v, { mx: 0.5 })], [__(141), calc(v, { wx: 0.5 })], [__(142), calc(v, { rw: 0.5 })], [__(143), calc(v, { plus: 1 })]].map(s => [s[0], r.days - s[1].days, r.total - s[1].total]);
      const smax = Math.max(...sens.map(s => Math.abs(s[1])), 0.1), c = r.cost;
      const roleRows = Object.keys(ROLE).map(k => [ROLE[k], r.role[k] / 60]).filter(x => x[1] > 0.05);
      out.innerHTML = `<div class="stats est"><div><b>${wk(r)}${__(161)}${wk(lo)}${__(162)}${wk(hi)}${__(163)}${money(r.total)}${__(164)}${money(lo.total)}${__(165)}${money(hi.total)}</small></div><div><b>${Math.round(r.hours)}${__(166)}${Math.round(r.mach / 60)}${__(167)}${r.slices}${__(168)}${r.slices === 1 ? '' : __(144)}${__(169)}${warn.map(w => `<p class="verdict warn">${esc(w)}</p>`).join('')}${__(170)}${r.bound === 'people' ? __(145) : __(146)}</b>${r.bound === 'people' ? `${__(147)}${Math.round((r.ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 12) / 60)}${__(148)}${Math.round(r.attn / 60)}${__(149)}` : `${__(150)}`}${__(171)}${Math.round(r.mach / (r.mach + r.attn) * 100)}${__(172)}${Math.round(c.model / r.total * 100)}${__(173)}${Math.round(r.hours)}${__(174)}${v.rate}</td><td class="num">${money(c.people)}${__(175)}${r.slices}${__(176)}${money(c.model)}${__(177)}${(r.weeks / 4.35).toFixed(1)}${__(178)}${money(c.tools)}</td></tr>${v.n3 ? `${__(151)}${v.n3}${__(152)}${money(c.audit)}</td></tr>` : ''}${__(179)}${money(r.total)}${__(180)}${r.slices ? money(r.total / r.slices) : ''}${__(181)}${money(r.team)}${__(182)}${roleRows.map(x => `<tr><td>${x[0]}</td><td class="num">${Math.round(x[1])} h</td></tr>`).join('')}${__(183)}${Math.round(r.hours - r.attn / 60)}${__(184)}${sens.map(s => `<div class="r"><b>${esc(s[0])}</b><span class="tr"><i class="t2" style="width:${Math.max(0, s[1] / smax * 100).toFixed(1)}%"></i></span><span class="n">${s[1] > 0.2 ? __(153) + (Math.round(s[1] * 2) / 2) + __(154) : __(155)}${s[2] < -1 ? __(156) + money(-s[2]) + __(157) : s[2] > 1 ? __(158) + money(s[2]) + __(159) : ''}</span></div>`).join('')}${__(185)}${assets(v, r).map(a => `<li><strong>${a[0]}${__(160)}${a[1]}</li>`).join('')}</ul>`;
    }
    const assets = (v, r) => [
      [__(186), `${v.people}${__(188)}${v.n2 || v.n3 ? __(187) : ''}`],
      [__(189), `${__(190)}${v.people * 2}${__(191)}`],
      [__(192), __(193)],
      [__(194), `${__(196)}${v.fresh ? __(195) : ''}`],
      [__(197), __(198)],
      [__(199), __(200)]
    ].concat(v.n2 || v.n3 ? [[__(201), __(202)]] : [])
      .concat(v.n3 ? [[__(203), `${__(205)}${v.n3}${__(206)}${v.n3 > 1 ? __(204) : ''}${__(207)}${v.auditd}${__(208)}`]] : []);
    el.addEventListener('input', ev => { const t = ev.target; if (t.dataset.f) v[t.dataset.f] = +t.value; if (t.hasAttribute('data-fresh')) v.fresh = t.checked; draw(); });
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-p]'); if (!b) return; Object.assign(v, PRESETS[+b.dataset.p][2]); draw(); });
    draw();
  };

  window.PATH_EST = { T, calc, per,
    html() {
      const row = (t) => { const p = per(t); return `<tr><td><b>${t.name}</b> · ${t.label}<br><span class="src">${esc(t.eg)}</span></td><td class="num">${dur(p.m)}</td><td class="num">${dur(p.a)}</td><td class="num">${dur(p.w)}</td><td class="num">${dur(p.m + p.a + p.w)}</td><td class="num">$${t.model}</td></tr>`; };
      return `${__(209)}${T.map(row).join('')}${__(210)}${WHY.map(w => `<tr><td><b>${w[0]}</b></td><td>${esc(w[1])}</td><td class="src">${esc(w[2])}</td></tr>`).join('')}${__(211)}${OVERHEAD}${__(212)}${WATCH}${__(213)}${SETUP}${__(214)}${BENCH.map(b => `<tr><td><b>${esc(b[0])}</b></td><td>${esc(b[1])}</td><td>${esc(b[2])}</td><td class="src">${esc(b[3])}</td></tr>`).join('')}${__(215)}`;
    }
  };
})();

}
