// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-agents.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// The interactive diagrams of "Agents at work": feedback at every stage, sizing a packet, the manager agent,
// whose decision it is, and the neobank's operations desk. The page's own text is in messages/<language>/agents.json.
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STG = [__(0), __(1), __(2), __(3), __(4), __(5), __(6), __(7), __(8), __(9)];
  const pickers = (el, draw, set) => el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b || !el.contains(b)) return; set(+b.dataset.k); draw(); });

  // ---------------------------------------------------------------- feedback at every stage
  // [signal produced here, how fast, who receives it, [[stage it sends work back to, when]], what it changes for good]
  const FB = [
    [__(10), __(11), __(12), [], __(13)],
    [__(14), __(15), __(16), [[0, __(17)]], __(18)],
    [__(19), __(20), __(21), [[0, __(22)]], __(23)],
    [__(24), __(25), __(26), [[1, __(27)], [0, __(28)]], __(29)],
    [__(30), __(31), __(32), [[3, __(33)]], __(34)],
    [__(35), __(36), __(37), [[3, __(38)], [2, __(39)], [0, __(40)]], __(41)],
    [__(42), __(43), __(44), [[3, __(45)], [2, __(46)]], __(47)],
    [__(48), __(49), __(50), [[3, __(51)]], __(52)],
    [__(53), __(54), __(55), [], __(56)],
    [__(57), __(58), __(59), [[0, __(60)]], __(61)]
  ];
  D.feedback = el => {
    let i = 5; const CX = 380, CYc = 218, R = 172, BW = 104, BH = 34, N = 10;
    const ang = k => (-90 + k * 360 / N) * Math.PI / 180, pt = (a, r) => [CX + r * Math.cos(a), CYc + r * Math.sin(a)];
    el.innerHTML = `${__(62)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      let o = `<defs><marker id="fba" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs><circle class="frame" cx="${CX}" cy="${CYc}" r="${R}"/>`;
      FB.forEach((f, k) => f[3].forEach(([to]) => { if (k === 9 && to === 0) return; const on = k === i, a = pt(ang(k), R - 30), b = pt(ang(to), R - 30), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cx = CX + (mx - CX) * .35, cy = CYc + (my - CYc) * .35;
        o += `<path class="edge${on ? ' on' : ''}" fill="none" d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}" ${on ? 'marker-end="url(#fba)"' : 'opacity=".28"'}/>`; }));
      STG.forEach((s, k) => { const [x, y] = pt(ang(k), R), tgt = FB[i][3].some(t => t[0] === k);
        o += `<g class="nd" data-k="${k}" tabindex="0" role="button" aria-pressed="${k === i}${__(63)}${k + 1}${__(64)}${esc(s)}"><rect class="box${k === i ? ' on' : ''}${tgt ? ' hum' : ''}" x="${(x - BW / 2).toFixed(1)}" y="${(y - BH / 2).toFixed(1)}" width="${BW}" height="${BH}" rx="9"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}">${k + 1} ${esc(s)}</text></g>`; });
      svg.innerHTML = o; const f = FB[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(STG[i])}${__(71)}${esc(f[0])}${__(72)}${esc(f[1])}${__(73)}${esc(f[2])}${__(74)}${f[3].length ? f[3].map(t => `${__(65)}${esc(STG[t[0]])}${__(66)}${esc(t[1])}`).join(__(67)) + __(68) : i === 8 ? __(69) : __(70)}${__(75)}${esc(f[4])}</dd></dl>`;
      out.textContent = `${__(76)}${i + 1}${__(77)}${N}${__(78)}`;
    }
    el.addEventListener('click', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (n) { i = +n.dataset.k; draw(); return; }
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; i = (i + (a === 'prev' ? N - 1 : 1)) % N; draw(); });
    svg.addEventListener('keydown', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (!n || (ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); i = +n.dataset.k; draw(); const f = svg.querySelector(`.nd[data-k="${i}"]`); if (f && f.focus) f.focus(); });
    draw();
  };
  // ---------------------------------------------------------------- sizing a packet
  const CAP = 0.4, CAPABS = 150000, TOK = 12, BRIEF = 4000;
  D.packet = el => {
    const f = [['read', __(103), 500, 40000, 500, 9000], ['chg', __(104), 20, 2000, 20, 320], ['mod', __(105), 1, 6, 1, 2], ['dec', __(106), 0, 5, 1, 1]];
    const tg = [['tier', __(107)], ['unk', __(108)], ['nochk', __(109)], ['share', __(110)]];
    const v = { win: 200000 }; f.forEach(x => v[x[0]] = x[5]); tg.forEach(x => v[x[0]] = false); v.tier = true;
    el.innerHTML = `${__(111)}${f.map(x => `<label for="pk-${x[0]}">${x[1]}<output></output><input type="range" id="pk-${x[0]}" data-f="${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>
      <div class="ctl wrap">${tg.map(x => `<label><input type="checkbox" data-t="${x[0]}"${v[x[0]] ? ' checked' : ''}> ${x[1]}</label>`).join('')}${__(112)}`;
    const bar = el.querySelector('.ctxbar'), cap = el.querySelector('.cap');
    function draw() {
      f.forEach(x => { el.querySelector(`#pk-${x[0]}`).previousElementSibling.textContent = v[x[0]].toLocaleString('en-US'); });
      el.querySelectorAll('[data-w]').forEach(b => { const on = +b.dataset.w === v.win; b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); });
      const budget = Math.min(v.win * CAP, CAPABS), read = v.read * TOK, load = read + BRIEF, lim = v.tier ? 200 : 400;
      const byRead = Math.ceil(load / budget), byDiff = Math.ceil(v.chg / lim), n = Math.max(byRead, byDiff, v.mod);
      const pb = Math.min(100, BRIEF / v.win * 100), over = Math.max(0, load - budget), pr = Math.min(100 - pb, (Math.min(load, budget) - BRIEF) / v.win * 100), po = Math.min(100 - pb - pr, over / v.win * 100);
      bar.innerHTML = `<i class="k1" style="width:${pb.toFixed(1)}%"></i><i class="k2" style="width:${pr.toFixed(1)}%"></i><i class="k4" style="width:${po.toFixed(1)}%"></i><i class="k3" style="width:${(100 - pb - pr - po).toFixed(1)}%"></i>`;
      bar.setAttribute('aria-label', `${__(113)}${Math.round(load / v.win * 100)}${__(114)}${Math.round(budget / v.win * 100)}${__(115)}`);
      const steps = [];
      if (v.dec) steps.push([__(116), `${__(121)}${v.dec}${__(122)}${v.dec > 1 ? __(117) : __(118)}${__(123)}${v.dec > 1 ? __(119) : __(120)}${__(124)}`]);
      if (v.nochk) steps.push([__(125), __(126)]);
      if (v.unk) steps.push([__(127), __(128)]);
      if (v.tier) steps.push([__(129), `${__(130)}${lim}${__(131)}`]);
      const why = [byRead > 1 ? `${__(132)}${Math.round(load / 1000)}${__(133)}${Math.round(budget / 1000)}k` : '', byDiff > 1 ? `${v.chg}${__(134)}${lim}${__(135)}` : '', v.mod > 1 ? `${__(136)}${v.mod}${__(137)}` : ''].filter(Boolean);
      if (n > 1) steps.push([__(138), `${__(143)}${n}${__(144)}${why.join(__(139))}${__(145)}${v.mod > 1 ? __(140) : ''}${v.share ? __(141) : __(142)}`]);
      else steps.push([__(146), __(147)]);
      const ready = !v.dec && !v.nochk;
      cap.innerHTML = `<b>${ready ? (n > 1 ? `${__(148)}${n}${__(149)}` : __(150)) : __(151)}${__(153)}${Math.round(load / v.win * 100)}${__(154)}${Math.round(budget / v.win * 100)}${__(155)}${Math.round(budget / 1000)}${__(156)}${v.win > 200000 ? __(152) : ''}
        <ol class="cuts">${steps.map(s => `<li><span class="pill">${s[0]}</span><span>${s[1]}</span></li>`).join('')}</ol>`;
    }
    el.addEventListener('input', ev => { const t = ev.target; if (t.dataset.f) v[t.dataset.f] = +t.value; if (t.dataset.t) v[t.dataset.t] = t.checked; draw(); });
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-w]'); if (b) { v.win = +b.dataset.w; draw(); } });
    draw();
  };
  // ---------------------------------------------------------------- the manager agent at work
  // nodes: [id, label, sub, x, y, kind (0 person, 1 agent, 2 automation)]
  const CN = [['bu', __(215), __(216), 190, 44, 0], ['ve', __(217), __(218), 570, 44, 0],
    ['led', __(221), __(222), 95, 160, 2], ['mg', __(223), __(224), 380, 160, 1], ['pipe', __(225), __(226), 665, 160, 2],
    ['sc', __(227), __(228), 95, 276, 1], ['ba', __(231), __(232), 380, 276, 1], ['rv', __(233), __(234), 665, 276, 1]];
  // steps: [from, to, title, what happens, who decided (0 person, 1 manager agent, 2 automation), note]
  const RUN = [
    ['bu', 'mg', __(235), __(236), 0, __(237)],
    ['mg', 'sc', __(238), __(239), 1, __(240)],
    ['mg', 'led', __(241), __(242), 1, __(243)],
    ['mg', 'bu', __(244), __(245), 0, __(246)],
    ['mg', 'ba', __(247), __(248), 1, __(249)],
    ['mg', 've', __(250), __(251), 0, __(252)],
    ['mg', 'ba', __(253), __(254), 1, __(255)],
    ['ba', 'mg', __(256), __(257), 1, __(258)],
    ['mg', 've', __(259), __(260), 0, __(261)],
    ['mg', 'pipe', __(262), __(263), 2, __(264)],
    ['mg', 'rv', __(265), __(266), 1, __(267)],
    ['mg', 've', __(268), __(269), 0, __(270)],
    ['ve', 'bu', __(271), __(272), 0, __(273)],
    ['mg', 'led', __(274), __(275), 1, __(276)]
  ];
  D.conductor = el => {
    let i = 0; const W = 158, H = 44, pos = Object.fromEntries(CN.map(n => [n[0], [n[3], n[4]]]));
    el.innerHTML = `${__(277)}`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { const s = RUN[i];
      let o = `${__(278)}`;
      CN.forEach(n => { if (n[0] === 'mg') return; const a = pos.mg, b = pos[n[0]], on = (s[0] === n[0] && s[1] === 'mg') || (s[1] === n[0] && s[0] === 'mg');
        if (!on) o += `<line class="edge" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" opacity=".3"/>`; });
      { const a = pos[s[0]], b = pos[s[1]], dx = b[0] - a[0], dy = b[1] - a[1], t = dy ? (H / 2 + 6) / Math.abs(dy) : (W / 2 + 6) / Math.abs(dx);
        o += `<line class="edge on" x1="${(a[0] + dx * t).toFixed(1)}" y1="${(a[1] + dy * t).toFixed(1)}" x2="${(b[0] - dx * t).toFixed(1)}" y2="${(b[1] - dy * t).toFixed(1)}" marker-end="url(#cda)"/>`; }
      CN.forEach(n => { const on = n[0] === s[0] || n[0] === s[1], w = n[0] === 'mg' ? 232 : W;
        o += `<g><rect class="box${on ? ' on' : ''}${n[5] === 0 ? ' hum' : n[5] === 2 ? ' auto' : ''}" x="${n[3] - w / 2}" y="${n[4] - H / 2}" width="${w}" height="${H}" rx="9"/><text text-anchor="middle" x="${n[3]}" y="${n[4] - 2}">${esc(n[1])}</text><text class="sub" text-anchor="middle" x="${n[3]}" y="${n[4] + 13}">${esc(n[2])}</text></g>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${i + 1}. ${esc(s[2])}</b>${esc(s[3])}<span class="evi"><span class="pill${s[4] === 0 ? ' solid' : ''}">${[__(279), __(280), __(281)][s[4]]}</span> ${esc(s[5])}</span>`;
      out.textContent = `${__(282)}${i + 1}${__(283)}${RUN.length}${__(284)}${RUN.slice(0, i + 1).filter(r => r[4] === 0).length}${__(285)}`;
    }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; i = Math.max(0, Math.min(RUN.length - 1, i + (a === 'prev' ? -1 : 1))); draw(); });
    draw();
  };
  // ---------------------------------------------------------------- whose decision is it?
  // [situation, 0 = a person, 1 = the manager agent, who exactly, why and what happens]
  const WHO = [
    [__(306), 1, __(307), __(308)],
    [__(309), 0, __(310), __(311)],
    [__(312), 1, __(313), __(314)],
    [__(318), 0, __(319), __(320)],
    [__(321), 1, __(322), __(323)],
    [__(324), 1, __(325), __(326)],
    [__(327), 1, __(328), __(329)],
    [__(330), 0, __(331), __(332)],
    [__(333), 0, __(334), __(335)],
    [__(336), 1, __(337), __(338)],
    [__(339), 1, __(340), __(341)],
    [__(342), 0, __(343), __(344)]
  ];
  D.whoDecides = el => {
    let i = 0, ans = null, score = 0, seen = 0;
    el.innerHTML = `${__(348)}`;
    const cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { const w = WHO[i];
      cap.innerHTML = `<b>${esc(w[0])}</b>${ans === null ? __(349) : `<p><span class="vd ${ans === w[1] ? 'C' : 'M'}">${ans === w[1] ? __(350) : __(351)}${__(352)}${esc(w[2])}${__(353)}${esc(w[3])}</p>`}`;
      el.querySelectorAll('[data-a="0"],[data-a="1"]').forEach(b => { b.disabled = ans !== null; });
      el.querySelector('[data-a="n"]').disabled = ans === null;
      out.textContent = `${__(354)}${i + 1}${__(355)}${WHO.length}${__(356)}${score}${__(357)}${seen}${__(358)}`;
    }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (a === undefined || ev.target.disabled) return;
      if (a === 'n') { i = (i + 1) % WHO.length; ans = null; if (i === 0) { score = 0; seen = 0; } } else { ans = +a; seen++; if (ans === WHO[i][1]) score++; }
      draw(); });
    draw();
  };
  // ---------------------------------------------------------------- the neobank's operations: work people used to do by hand
  // [name, before, [[step, lane 0 person / 1 agent / 2 automation]], what a person still decides, how the agent is checked, how it fails]
  const OPS = [
    [__(390), __(391), [[__(392), 0], [__(393), 1], [__(394), 2], [__(395), 1], [__(396), 0]], __(397), __(398), __(399)],
    [__(400), __(401), [[__(402), 2], [__(403), 1], [__(404), 1], [__(405), 0]], __(406), __(407), __(408)],
    [__(409), __(410), [[__(411), 2], [__(412), 1], [__(413), 1], [__(414), 0]], __(415), __(416), __(417)],
    [__(418), __(419), [[__(420), 0], [__(421), 1], [__(422), 1], [__(423), 2], [__(424), 0]], __(425), __(426), __(427)],
    [__(428), __(429), [[__(430), 0], [__(431), 1], [__(432), 2], [__(433), 0]], __(434), __(435), __(436)],
    [__(437), __(438), [[__(439), 2], [__(440), 1], [__(441), 1], [__(442), 0]], __(443), __(444), __(445)],
    [__(446), __(447), [[__(448), 0], [__(449), 1], [__(450), 1], [__(451), 2], [__(452), 0]], __(453), __(454), __(455)]
  ];
  D.opsDesk = el => {
    let i = 1;
    el.innerHTML = `${__(456)}${OPS.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}${__(457)}`;
    const lane = el.querySelector('.lane'), cap = el.querySelector('.cap');
    function draw() { const t = OPS[i];
      lane.innerHTML = t[2].map(s => `<li class="${['hum', 'ai', 'auto'][s[1]]}"><small>${[__(458), __(459), __(460)][s[1]]}</small>${esc(s[0])}</li>`).join('');
      cap.innerHTML = `<b>${esc(t[0])}${__(461)}${esc(t[1])}${__(462)}${esc(t[3])}${__(463)}${esc(t[4])}${__(464)}${esc(t[5])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    pickers(el, draw, k => { i = k; }); draw();
  };
})();

}
