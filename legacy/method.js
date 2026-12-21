// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-method.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// The diagrams of the method: the cycle, the three loops, the risk tiers and the watch.
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- the cycle: [name, lane (0 you, 1 agent, 2 automation), human?, title, what happens, security at this stage, AI's part, evidence]
  const CY = [
    [__(9), 0, 'required', __(10), __(11), __(12), __(13), __(14)],
    [__(15), 1, 'by risk', __(16), __(17), __(18), __(19), __(20)],
    [__(21), 1, 'by risk', __(22), __(23), __(24), __(25), __(26)],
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

  // ---- risk tiers: the floor is set by what a change touches, not by its author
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
    [__(470), __(471), __(472), __(473)],
    [__(187), __(188), __(189), __(190)],
    [__(191), __(192), __(193), __(194)],
    [__(474), __(475), __(476), __(477)],
    [__(199), __(200), __(201), __(202)],
    [__(183), __(184), __(185), __(186)],
    [__(195), __(196), __(197), __(198)]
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

})();

}
