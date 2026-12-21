// Estimating a project under the cycle: time, cost and assets from a count of slices by risk tier.
// All per-stage figures are planning assumptions, stated on the page, and meant to be replaced by a team's own measurements.
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STG = ['Spec', 'Plan', 'Contract', 'Build', 'Gates', 'AI review', 'Review', 'Release', 'Observe', 'Decide'];
  const ROLE = { O: 'Outcome owner', B: 'Builder', V: 'Verifier', S: 'Steward' };

  // Per tier, per stage: minutes of machine time, minutes of attention by role, minutes waiting for a person (working hours).
  // [machine, {role: minutes}, wait]
  const T = [
    { name: 'Tier 0', label: 'routine', eg: 'A page of internal documentation', model: 1, dec: 0,
      st: [[1, { B: 5 }, 0], [0, {}, 0], [0, {}, 0], [5, {}, 0], [5, {}, 0], [0, {}, 0], [0, { V: 2 }, 0], [2, {}, 0], [0, {}, 0], [0, {}, 0]] },
    { name: 'Tier 1', label: 'ordinary', eg: 'A new filter on the invoice list', model: 8, dec: 0.5,
      st: [[2, { O: 10, B: 25 }, 0], [3, { B: 5 }, 0], [5, { V: 15 }, 20], [20, {}, 0], [8, {}, 0], [5, { V: 10 }, 0], [0, { V: 20 }, 120], [15, { B: 5 }, 0], [0, {}, 0], [0, { O: 5, B: 5 }, 0]] },
    { name: 'Tier 2', label: 'sensitive', eg: 'A higher daily cash-out limit for verified businesses', model: 30, dec: 1.5,
      st: [[3, { O: 20, B: 60, V: 10 }, 0], [5, { B: 10, S: 5 }, 30], [8, { V: 45 }, 60], [40, {}, 0], [12, {}, 0], [10, { V: 20, B: 5 }, 0], [0, { V: 90 }, 240], [180, { B: 10, S: 5 }, 0], [0, {}, 0], [0, { O: 10, B: 10 }, 0]] },
    { name: 'Tier 3', label: 'irreversible', eg: 'A new version of the payment contract on the blockchain', model: 120, dec: 3,
      st: [[5, { O: 60, B: 150, V: 30 }, 0], [10, { B: 30, S: 30 }, 120], [15, { V: 120 }, 240], [90, {}, 0], [20, {}, 0], [20, { V: 45, B: 15 }, 0], [0, { V: 240, B: 240 }, 480], [240, { B: 60, S: 60 }, 480], [0, {}, 0], [0, { O: 30, B: 30 }, 0]] }
  ];
  // Why each stage costs what it does. Shown on the page so a manager can disagree with a specific line.
  const WHY = [
    ['Spec', 'A person writes it; the agent only attacks the draft. This is the stage the live experiment found decides the outcome, so it is not the place to save time.', 'Assumption. No published measurement of time spent on specs for agents was found. This is the least certain line.'],
    ['Plan', 'The manager agent reads the code and cuts the work. A person reads a two-minute plan. Sensitive work waits for the Steward to look at new access or dependencies.', 'Assumption'],
    ['Contract', 'An agent drafts the tests in minutes. A person must read every one, because the tests are the definition of done. The wait is for that person to be free.', 'Assumption'],
    ['Build', 'One to three packets, each sized to about an hour of skilled human work, which agents finish in minutes. Run one after another when they share files.', 'Measured: a coding agent took a median of 13 minutes on an issue-sized task, 18 at the slower quarter (AIDev, 2025)'],
    ['Gates', 'A full pipeline run on a clean machine, plus security scans on sensitive work.', 'Measured: a median pipeline run is about 2 minutes and a shipped change takes about 5 runs (CircleCI, 2026)'],
    ['AI review', 'A cold review by a second model takes minutes. A person reads the findings and answers each one.', 'Assumption'],
    ['Review', 'A person reads at most about 400 changed lines an hour with care, and attention falls after an hour. Sensitive packets are capped at 200 lines so this fits one sitting. The wait is the queue for a reviewer, and it is usually the largest single number.', 'Reading speed: SmartBear and Cisco, 2006, never replicated. Waiting: measured, see the comparison below'],
    ['Release', 'Staged: a preview, a small share of traffic, then everyone, with time to watch between steps. Irreversible work adds a rehearsal.', 'Assumption. Large companies publish soaks of hours to days; a small product can go faster'],
    ['Observe', 'Continuous and automatic. Its cost is in the weekly overhead and the tooling line, not per change.', 'By design'],
    ['Decide', 'A short look at the number and the findings.', 'Assumption']
  ];
  const BENCH = [
    ['Waiting for a reviewer', '2 hours for an ordinary slice, 4 for a sensitive one', 'A typical pull request is picked up within an hour. Agent-written ones wait far longer: 17.6 hours at the slower quarter, against 3.4 for unassisted work.', 'LinearB, 2026, 8.1 million pull requests'],
    ['A second round', '20% of slices', '8 to 16% of changes fail or need rework at the median team. Only a third to four fifths of agent-written pull requests are merged at all.', 'DORA, 2025; LinearB, 2026; AIDev, 2025'],
    ['Agent build time', '20 minutes for an ordinary slice', 'A median of 13 minutes per issue-sized task.', 'AIDev, 2025'],
    ['Review reading speed', 'At most 400 changed lines in a sitting', '200 to 400 lines per review and sessions under an hour find most defects.', 'SmartBear and Cisco, 2006'],
    ['Start to finish', 'About 5 working hours for an ordinary slice', 'A quarter of teams ship a change in under a day. The median is between a day and a week.', 'DORA, 2025'],
    ['Model spend', '$8 for an ordinary slice, $30 sensitive, $120 irreversible', 'About $13 per developer per active day with one agent. Setups with several agents use roughly 7 to 15 times the tokens of a single one.', 'Anthropic documentation, 2025 and 2026'],
    ['A person-hour', '$60', 'Fully loaded: about $93 in the United States, $45 to $75 in Western Europe, $40 to $60 in Latin America.', 'Derived from national wage statistics, 2025'],
    ['Tooling', '$1,200 a month', '$215 to $295 a month for a lean team of five, $800 to $1,600 with heavy agent use.', 'List prices, December 2026'],
    ['An outside audit', '$40,000 and 15 working days', '$25,000 to $100,000 and 2 to 12 weeks for a typical smart-contract audit.', 'Audit firms\' published guides, 2026'],
    ['Time to write a spec', '35 minutes ordinary, 90 sensitive', 'Nothing found.', '']
  ];
  const sum = (t, f) => t.st.reduce((a, s) => a + f(s), 0);
  const att = s => Object.values(s[1]).reduce((a, b) => a + b, 0);
  const per = t => ({ m: sum(t, s => s[0]), a: sum(t, att), w: sum(t, s => s[2]), role: Object.fromEntries(Object.keys(ROLE).map(r => [r, sum(t, s => s[1][r] || 0)])) });
  const dur = m => m >= 2880 ? (Math.round(m / 480 * 2) / 2) + ' working days' : m >= 90 ? (Math.round(m / 30) / 2) + ' h' : Math.round(m) + ' min';
  const money = v => '$' + (v >= 10000 ? Math.round(v / 1000) + 'k' : Math.round(v).toLocaleString('en-US'));

  // ---- one turn of the cycle, by tier
  D.cycleTime = el => {
    let k = 2;
    el.innerHTML = `<div class="hd">Where the time goes in one turn of the cycle</div>
      <p class="goal">Three clocks run on every change: machines working, a person's attention, and time spent waiting for a person. Choose a tier and compare them, stage by stage.</p>
      <div class="ctl wrap">${T.map((t, j) => `<button class="btn" data-k="${j}">${t.name} · ${t.label}</button>`).join('')}</div>
      <p class="legend"><span><i class="lg t1"></i>machines working</span><span><i class="lg t2"></i>a person's attention</span><span><i class="lg t3"></i>waiting for a person</span></p>
      <div class="ctime" role="table" aria-label="Minutes per stage"></div><div class="cap" aria-live="polite"></div>`;
    const rows = el.querySelector('.ctime'), cap = el.querySelector('.cap');
    function draw() { const t = T[k], p = per(t), max = Math.max(...t.st.map(s => s[0] + att(s) + s[2]), 1);
      rows.innerHTML = t.st.map((s, j) => { const r = [s[0], att(s), s[2]], who = Object.keys(s[1]).map(x => ROLE[x]).join(', ');
        return `<div class="r" role="row"><b>${j + 1} ${STG[j]}</b><span class="tr">${r.map((v, q) => v ? `<i class="t${q + 1}" style="width:${Math.max(1.2, v / max * 100).toFixed(1)}%"></i>` : '').join('')}</span><span class="n"${who ? ` title="${esc(who)}"` : ''}>${j === 8 ? 'continuous' : r[0] + r[1] + r[2] ? r.map((v, q) => v ? `<em class="t${q + 1}">${dur(v)}</em>` : '').join('') : 'not needed'}</span></div>`; }).join('');
      const work = p.m + p.a, all = work + p.w;
      cap.innerHTML = `<b>${esc(t.eg)}</b>Machines: <strong>${dur(p.m)}</strong>. People's attention: <strong>${dur(p.a)}</strong>. Waiting for a person: <strong>${dur(p.w)}</strong>. People are ${Math.round(p.a / work * 100)}% of the work, and people plus waiting are ${Math.round((p.a + p.w) / all * 100)}% of the elapsed time.
        <span class="evi">By hat: ${Object.keys(ROLE).filter(r => p.role[r]).map(r => `${ROLE[r]} ${dur(p.role[r])}`).join(' · ')}. Making the agent twice as fast would save ${dur(p.m / 2)} of ${dur(all)}. These are planning assumptions, not measurements. <a href="#estimate/the-assumptions-stage-by-stage">See the basis for each stage.</a></span>`;
      el.querySelectorAll('[data-k]').forEach((b, j) => { b.classList.toggle('primary', j === k); b.setAttribute('aria-pressed', j === k); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; k = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the estimator
  const PRESETS = [
    ['One feature', 'Payment links: a two-week bet', { n0: 4, n1: 9, n2: 4, n3: 0, fresh: false }],
    ['A first release', 'The neobank up to its first real customers', { n0: 25, n1: 60, n2: 30, n3: 2, fresh: true }],
    ['A content site', 'Help pages and a marketing site', { n0: 12, n1: 14, n2: 1, n3: 0, fresh: true }]
  ];
  // Everything a manager can change. [key, label, min, max, step, default, unit]
  const IN = [
    ['n0', 'Tier 0 slices: internal docs', 0, 60, 1, 4, ''], ['n1', 'Tier 1 slices: ordinary features and fixes', 0, 120, 1, 9, ''], ['n2', 'Tier 2 slices: sign-in, money, personal data', 0, 60, 1, 4, ''], ['n3', 'Tier 3 slices: cannot be undone', 0, 8, 1, 0, ''],
    ['people', 'People in the pod', 1, 5, 1, 3, ''], ['focus', 'Focused hours per person per day', 2, 7, 0.5, 5, ' h'], ['rate', 'Cost of one person-hour', 20, 200, 5, 60, '$'],
    ['rework', 'Slices that need a second round', 0, 70, 5, 20, '%'], ['waitx', 'How long people keep work waiting', 25, 800, 25, 100, '%'], ['modelx', 'Model spend against the default', 25, 400, 25, 100, '%'],
    ['tools', 'Tooling per month: pipeline, hosting, monitoring, agent seats', 0, 5000, 100, 1200, '$'], ['audit', 'Outside audit per Tier 3 slice', 0, 150000, 5000, 40000, '$'], ['auditd', 'Working days an outside audit takes', 0, 60, 1, 15, '']
  ];
  const OVERHEAD = 2.5, WATCH = 2, SETUP = 40, COOL = 1.25, REDO = 0.5; // hours per person per week of rhythm; Steward hours per week on the watch; hours to set up a new product; cool-down; share of a slice repeated on rework
  function calc(v, o) {
    o = o || {}; const n = [v.n0, v.n1, v.n2, v.n3], rw = Math.min(0.9, (v.rework / 100) * (o.rw || 1)), wx = (v.waitx / 100) * (o.wx || 1), mx = o.mx || 1, ppl = v.people + (o.plus || 0);
    let mach = 0, attn = 0, wait = 0, model = 0, lead = 0, slices = 0; const role = { O: 0, B: 0, V: 0, S: 0 };
    T.forEach((t, k) => { const p = per(t), f = n[k] * (1 + rw * REDO); slices += n[k];
      mach += f * p.m * mx; attn += f * (p.a + t.dec * 5); wait += f * (p.w + t.dec * 60) * wx; model += n[k] * (1 + rw) * t.model * (v.modelx / 100);
      Object.keys(role).forEach(r => { role[r] += f * p.role[r]; }); role.O += f * t.dec * 5;
      lead += f * (p.m * mx + p.a + (p.w + t.dec * 60) * wx); });
    const setup = v.fresh ? SETUP * 60 : 0; attn += setup; role.S += setup;
    const capDay = ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 60 / 5;     // minutes of slice work the pod can give per day
    const byPeople = attn / Math.max(30, capDay), byFlow = lead / (480 * 2 * ppl);       // two slices in flight per person
    const days = Math.max(Math.max(byPeople, byFlow) * COOL, v.n3 ? v.auditd + 3 : 0), weeks = days / 5;
    const ohHours = weeks * (ppl * OVERHEAD + WATCH), hours = attn / 60 + ohHours;
    const cost = { people: hours * v.rate, model, tools: v.tools * weeks / 4.35, audit: v.n3 * v.audit };
    const pod = ppl * 40 * weeks * v.rate;
    return { pod, slices, mach, attn, wait, role, days, weeks, hours, cost, total: cost.people + cost.model + cost.tools + cost.audit, bound: byPeople >= byFlow ? 'people' : 'flow', byPeople, byFlow, ppl };
  }
  D.estimate = el => {
    const v = { fresh: false }; IN.forEach(x => v[x[0]] = x[5]);
    const grp = [['The work', IN.slice(0, 4)], ['The pod', IN.slice(4, 7)], ['How it goes', IN.slice(7, 10)], ['Other costs', IN.slice(10)]];
    el.innerHTML = `<div class="hd">Estimate a project</div>
      <p class="goal">Count the work as slices by risk tier, describe the pod, and read off the time, the cost and what you need. A slice is one checkable change that reaches users. Start from an example, then change any number.</p>
      <div class="ctl wrap">${PRESETS.map((p, k) => `<button class="btn" data-p="${k}" title="${esc(p[1])}">${esc(p[0])}</button>`).join('')}<label><input type="checkbox" data-fresh> A new product: no pipeline or environments yet</label></div>
      ${grp.map(g => `<h4 class="esth">${g[0]}</h4><div class="sliders">${g[1].map(x => `<label for="es-${x[0]}">${x[1]}<output></output><input type="range" id="es-${x[0]}" data-f="${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>`).join('')}
      <div class="estout" aria-live="polite"></div>`;
    const out = el.querySelector('.estout');
    function draw() {
      IN.forEach(x => { const i = el.querySelector('#es-' + x[0]); i.value = v[x[0]]; i.previousElementSibling.textContent = x[6] === '$' ? '$' + v[x[0]].toLocaleString('en-US') : v[x[0]] + x[6]; });
      el.querySelector('[data-fresh]').checked = v.fresh;
      const r = calc(v), lo = calc(v, { rw: 0.5, wx: 0.5 }), hi = calc(v, { rw: 2, wx: 2 });
      const wk = x => x.weeks < 1 ? Math.max(1, Math.round(x.days)) + ' days' : (Math.round(x.weeks * 2) / 2) + ' weeks';
      const warn = [];
      if (v.people === 1 && (v.n2 || v.n3)) warn.push('One person cannot ship Tier 2 on other people\'s data or any Tier 3: both need a second human, and a model does not count. Add a person or drop those slices.');
      if (v.people === 2 && v.n3) warn.push('Tier 3 needs two people and an outside reviewer. With a pod of two, both are tied up for every such slice.');
      if (r.role.V / r.attn > 0.45 && v.people > 1) warn.push('Nearly half of all attention is the Verifier\'s. If one person wears that hat, they are the bottleneck: plan review hours first.');
      if (!r.slices) warn.push('Add at least one slice.');
      const sens = [['Agents twice as fast', calc(v, { mx: 0.5 })], ['People answer twice as fast', calc(v, { wx: 0.5 })], ['Half as much rework', calc(v, { rw: 0.5 })], ['One more person', calc(v, { plus: 1 })]].map(s => [s[0], r.days - s[1].days, r.total - s[1].total]);
      const smax = Math.max(...sens.map(s => Math.abs(s[1])), 0.1), bets = Math.ceil(r.weeks / 4), c = r.cost;
      const roleRows = Object.keys(ROLE).map(k => [ROLE[k], r.role[k] / 60]).filter(x => x[1] > 0.05);
      out.innerHTML = `<div class="stats est"><div><b>${wk(r)}</b><small>elapsed, likely. ${wk(lo)} if it goes well, ${wk(hi)} if it does not</small></div><div><b>${money(r.total)}</b><small>likely. ${money(lo.total)} to ${money(hi.total)}</small></div><div><b>${Math.round(r.hours)} h</b><small>of people's attention, ${Math.round(r.mach / 60)} h of machine time</small></div><div><b>${bets}</b><small>four-week bet${bets > 1 ? 's' : ''}, with cool-down</small></div></div>
        ${warn.map(w => `<p class="verdict warn">${esc(w)}</p>`).join('')}
        <div class="cap"><b>What limits it: ${r.bound === 'people' ? 'people\'s attention' : 'waiting'}</b>${r.bound === 'people' ? `The pod can give about ${Math.round((r.ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 12) / 60)} hours a day to slices, and the work needs ${Math.round(r.attn / 60)}. Agents wait for people, never the other way round.` : `There are enough hours, but slices sit in queues. With two slices in flight per person, the waiting sets the pace.`} Machines account for ${Math.round(r.mach / (r.mach + r.attn) * 100)}% of the working time and ${Math.round(c.model / r.total * 100)}% of the cost.</div>
        <div class="estgrid"><div><h5>Where the money goes</h5><div class="tablewrap"><table class="plan"><tr><td>People, ${Math.round(r.hours)} h at $${v.rate}</td><td class="num">${money(c.people)}</td></tr><tr><td>Models, ${r.slices} slices</td><td class="num">${money(c.model)}</td></tr><tr><td>Tooling, ${(r.weeks / 4.35).toFixed(1)} months</td><td class="num">${money(c.tools)}</td></tr>${v.n3 ? `<tr><td>Outside audits, ${v.n3}</td><td class="num">${money(c.audit)}</td></tr>` : ''}<tr><td><b>Total</b></td><td class="num"><b>${money(r.total)}</b></td></tr><tr><td>Per slice</td><td class="num">${r.slices ? money(r.total / r.slices) : ''}</td></tr><tr><td class="src">If the pod does nothing else for the whole period, its salary is</td><td class="num src">${money(r.pod)}</td></tr></table></div></div>
          <div><h5>Whose hours</h5><div class="tablewrap"><table class="plan">${roleRows.map(x => `<tr><td>${x[0]}</td><td class="num">${Math.round(x[1])} h</td></tr>`).join('')}<tr><td>Rhythm and the watch</td><td class="num">${Math.round(r.hours - r.attn / 60)} h</td></tr></table></div></div></div>
        <h5 class="esth">What would shorten it</h5><div class="ctime">${sens.map(s => `<div class="r"><b>${esc(s[0])}</b><span class="tr"><i class="t2" style="width:${Math.max(0, s[1] / smax * 100).toFixed(1)}%"></i></span><span class="n">${s[1] > 0.2 ? 'saves ' + (Math.round(s[1] * 2) / 2) + ' days' : 'almost nothing'}${s[2] < -1 ? ', costs ' + money(-s[2]) + ' more' : s[2] > 1 ? ', ' + money(s[2]) + ' less' : ''}</span></div>`).join('')}</div>
        <h5 class="esth">What you need to have</h5><ul class="plain assets">${assets(v, r).map(a => `<li><strong>${a[0]}:</strong> ${a[1]}</li>`).join('')}</ul>`;
    }
    const assets = (v, r) => [
      ['People', `${v.people}, covering four hats: Outcome owner, Builder, Verifier, Steward.${v.n2 || v.n3 ? ' The Builder and the Verifier of a sensitive slice are different people.' : ''}`],
      ['Agents', `A manager agent, a scout, a test drafter, up to ${v.people * 2} building agents at once (two slices in flight per person), and a reviewing agent on a different model from the builders.`],
      ['Two model providers', 'One for building, one for the cold review, each approved for the data it will see.'],
      ['A pipeline', `Tests, types, scans and a guard against weakened tests on a clean machine.${v.fresh ? ' Not built yet: about a working week of the Steward\'s time is included.' : ''}`],
      ['Environments', 'A copy per change, a staging copy, and production with staged release and rollback.'],
      ['The paper', 'A bet, a spec per slice, the run ledger, the findings ledger and the registers.']
    ].concat(v.n2 || v.n3 ? [['For sensitive work', 'Abuse-case tests run from outside, threat notes, and flags to release to 5% first.']] : [])
      .concat(v.n3 ? [['For irreversible work', `A rehearsal environment, a cap and a pause, and an outside auditor for ${v.n3} slice${v.n3 > 1 ? 's' : ''}. Book it at the start: an audit takes about ${v.auditd} working days and runs alongside the other work.`]] : []);
    el.addEventListener('input', ev => { const t = ev.target; if (t.dataset.f) v[t.dataset.f] = +t.value; if (t.hasAttribute('data-fresh')) v.fresh = t.checked; draw(); });
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-p]'); if (!b) return; Object.assign(v, PRESETS[+b.dataset.p][2]); draw(); });
    draw();
  };

  window.PATH_EST = { T, calc, per,
    html() {
      const row = (t) => { const p = per(t); return `<tr><td><b>${t.name}</b> · ${t.label}<br><span class="src">${esc(t.eg)}</span></td><td class="num">${dur(p.m)}</td><td class="num">${dur(p.a)}</td><td class="num">${dur(p.w)}</td><td class="num">${dur(p.m + p.a + p.w)}</td><td class="num">$${t.model}</td></tr>`; };
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">Estimate a project</span><span class="pill">Part 2 of the standard</span><span class="pill">new in version 2.2</span><span class="pill">planning assumptions, not measurements</span></div>
        <h1>How long, how much, and what you need</h1><p class="lede">Agents made building fast, so a project is no longer sized by how much code it needs. It is sized by how many decisions and reviews people must make, and how risky the changes are. This page turns a count of changes into time, cost and a list of what must be in place.</p></header>
      <section class="block"><h2><small>The unit</small>Count slices, not lines or story points</h2>
        <div class="prose" style="max-width:760px"><p>A <strong>slice</strong> is one checkable change that reaches users: one spec, one set of approved tests, one to three packets of agent work. To count them, list what the product must do as statements someone could check, and give each its own slice unless two are trivially the same change. Then sort them by what they touch.</p></div>
        <div class="tablewrap"><table class="plan"><tr><th>One slice</th><th>Machines</th><th>People's attention</th><th>Waiting</th><th>Start to finish</th><th>Model spend</th></tr>${T.map(row).join('')}</table></div>
        <p class="src" style="max-width:760px">Start to finish is in working hours, with eight to a day. Waiting is time a change sits until a person is free to decide or review. An outside audit for Tier 3 is added separately in the estimator, and runs alongside other work.</p></section>
      <section class="block"><h2><small>The estimator</small>From a count of slices to a plan</h2><figure class="demo" data-demo="estimate"></figure></section>
      <section class="block"><h2><small>One turn</small>Where the time goes, stage by stage</h2><figure class="demo" data-demo="cycleTime"></figure></section>
      <section class="block" style="max-width:760px"><h2><small>How to read it</small>Five things the numbers say</h2>
        <div class="prose"><ul><li><strong>People set the pace.</strong> In every example, machines are a small share of the working time and a few percent of the cost. A faster model changes almost nothing.</li>
        <li><strong>Risk sets the price.</strong> A sensitive slice takes about four times the attention of an ordinary one, and an irreversible one about three times that again. Moving a change down a tier by design, for example by making it reversible, is the largest saving available.</li>
        <li><strong>The Verifier is the scarce hat.</strong> Reading tests and reviewing by tier is roughly half of all attention. Plan a project from review hours, not from building hours.</li>
        <li><strong>Waiting is free and expensive.</strong> It costs no salary and most of the calendar. Answering decision requests and reviews quickly shortens a project more than adding a person.</li>
        <li><strong>The date is fixed, the scope is not.</strong> Under this method a bet has a fixed length. Use the estimate to decide how many slices fit, and cut slices when it does not, never the checks.</li></ul></div></section>
      <section class="block"><h2><small>The basis</small>The assumptions, stage by stage</h2>
        <p style="max-width:760px">Every figure above comes from this table and the per-stage minutes in the diagram. Disagree with a line, and you know which number to change.</p>
        <div class="tablewrap"><table class="plan"><tr><th>Stage</th><th>Why it takes what it takes</th><th>Basis</th></tr>${WHY.map(w => `<tr><td><b>${w[0]}</b></td><td>${esc(w[1])}</td><td class="src">${esc(w[2])}</td></tr>`).join('')}</table></div>
        <div class="tablewrap"><table class="plan"><tr><th>Also counted</th><th>Value</th><th>Why</th></tr>
          <tr><td><b>Rework</b></td><td>A second round repeats half a slice's work</td><td>Build, gates and both reviews run again; the spec and the tests mostly stand.</td></tr>
          <tr><td><b>Decision requests</b></td><td>0.5, 1.5 and 3 per slice for Tiers 1 to 3; five minutes to answer, an hour of waiting</td><td>The manager agent stops and asks. More than three on one slice sends it back to Spec.</td></tr>
          <tr><td><b>Rhythm</b></td><td>${OVERHEAD} hours per person per week</td><td>The written check-in, the weekly demo and numbers, the review of the method each bet.</td></tr>
          <tr><td><b>The watch</b></td><td>${WATCH} hours a week for the Steward</td><td>Registers, access, patches and rehearsals do not stop while a project runs.</td></tr>
          <tr><td><b>Cool-down</b></td><td>One fifth of every bet</td><td>The method reserves it, so the calendar is a quarter longer than the work.</td></tr>
          <tr><td><b>In flight</b></td><td>Two slices per person</td><td>The method's limit. It caps how much waiting can overlap.</td></tr>
          <tr><td><b>A new product</b></td><td>${SETUP} hours of setup</td><td>Pipeline, environments, rules file and registers before the first slice.</td></tr>
          <tr><td><b>The range</b></td><td>Half and double</td><td>"Goes well" halves rework and waiting; "does not" doubles both.</td></tr></table></div></section>
      <section class="block"><h2><small>Check it</small>The defaults against published measurements</h2>
        <p style="max-width:760px">Where a measurement exists, here it is beside the default. Most measurements of agent-written changes describe 2025 tools. Two defaults are deliberately better than what typical teams achieve, because the method requires it: move the sliders if your team is not there yet.</p>
        <div class="tablewrap"><table class="plan"><tr><th>Number</th><th>The default here</th><th>What has been measured</th><th>Source</th></tr>${BENCH.map(b => `<tr><td><b>${esc(b[0])}</b></td><td>${esc(b[1])}</td><td>${esc(b[2])}</td><td class="src">${esc(b[3])}</td></tr>`).join('')}</table></div></section>
      <section class="block" style="max-width:760px"><h2><small>Honest limits</small>What this cannot tell you</h2>
        <div class="prose"><ul><li><strong>Nothing here was measured on a team using this method.</strong> The minutes are planning assumptions, checked against published studies where any exist. Treat the first two bets as calibration: time each stage, then replace these numbers with yours.</li>
        <li><strong>Discovery is not included.</strong> Finding out what is worth building, talking to users and shaping a bet happen before the first slice.</li>
        <li><strong>Slices are not equal.</strong> The estimate is good for thirty slices and poor for three.</li>
        <li><strong>It does not cover what is already running.</strong> Incidents, support and migrations take people away from the plan.</li></ul></div></section>
      <nav class="pager"><a href="#method">← Tandem, the method</a><a href="#agents">Agents at work →</a></nav></div>`;
    }
  };
})();
