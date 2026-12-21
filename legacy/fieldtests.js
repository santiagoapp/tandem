// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-fieldtests.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Field tests of the standard, version 1.0: what was tried, what was found, what changed.
// Verdicts are judgments made in hindsight by reviewers briefed to find failures, not proofs.
(function () {
  // [set, case, year, verdict (C caught, L limited, M missed), what the standard lacked]
  const CASES = [
    ['ai', __(0), '2025', 'C', __(1)],
    ['ai', __(2), '2025', 'L', __(3)],
    ['ai', __(4), '2025', 'M', __(5)],
    ['ai', __(6), '2024', 'L', __(7)],
    ['ai', __(8), '2025', 'L', __(9)],
    ['ai', __(10), '2025', 'L', __(11)],
    ['ai', __(12), '2025', 'L', __(13)],
    ['ai', __(14), '2025', 'M', __(15)],
    ['ai', __(16), '2025', 'L', __(17)],
    ['ai', __(18), '2023', 'M', __(19)],
    ['ai', __(20), '2023', 'M', __(21)],
    ['ai', __(22), '2025', 'L', __(23)],
    ['ai', __(24), '2025', 'L', __(25)],

    ['web3', 'The DAO', '2016', 'L', __(26)],
    ['web3', __(27), '2017', 'M', __(28)],
    ['web3', 'Knight Capital', '2012', 'L', __(29)],
    ['web3', __(30), '2022', 'M', __(31)],
    ['web3', __(32), '2022', 'L', __(33)],
    ['web3', __(34), '2022', 'L', __(35)],
    ['web3', 'Euler Finance', '2023', 'M', __(36)],
    ['web3', __(37), '2025', 'M', __(38)],
    ['web3', 'Mango Markets', '2022', 'M', __(39)],
    ['web3', __(40), '2023', 'L', __(41)],

    ['ops', __(42), '2024', 'L', __(43)],
    ['ops', __(44), '2017', 'L', __(45)],
    ['ops', __(46), '2017', 'M', __(47)],
    ['ops', 'Log4Shell', '2021', 'L', __(48)],
    ['ops', __(49), '2024', 'M', __(50)],
    ['ops', 'SolarWinds', '2020', 'M', __(51)],
    ['ops', __(52), '2021', 'M', __(53)],
    ['ops', __(54), '2019', 'L', __(55)],
    ['ops', __(56), '2025', 'M', __(57)],
    ['ops', __(58), '2017', 'M', __(59)],
    ['ops', 'Heartbleed', '2014', 'M', __(60)],
    ['ops', __(61), '2023', 'M', __(62)],
    ['ops', __(63), '2021', 'M', __(64)],
    ['ops', 'LastPass', '2022', 'M', __(65)],

    ['proj', __(66), '2013', 'L', __(67)],
    ['proj', __(68), '2018', 'L', __(69)],
    ['proj', __(70), '1999–2019', 'M', __(71)],
    ['proj', __(72), '2005', 'C', __(73)],
    ['proj', 'Quibi', '2020', 'L', __(74)],
    ['proj', 'Google Stadia', '2023', 'M', __(75)],
    ['proj', __(76), '2024', 'L', __(77)],
    ['proj', __(78), '2012', 'C', __(79)],
    ['proj', __(80), '2018–19', 'M', __(81)]
  ];
  const SETS = { ai: __(82), web3: __(83), ops: __(84), proj: __(85) };
  const V = { C: __(86), L: __(87), M: __(88) };

  // Audits of real projects: rule -> [SQLite, Kubernetes, Linux, Uniswap v4, Bitwarden, Cal.com]  K keeps, P partly, B breaks, ? cannot tell
  const AUDIT_P = ['SQLite', 'Kubernetes', __(89), 'Uniswap v4', 'Bitwarden', 'Cal.com'];
  const AUDIT = [
    [__(90), 'BPB???'], [__(91), 'PPBPPP'], [__(92), 'BPBBBB'], [__(93), 'KKKKKK'],
    [__(94), 'BPPBPP'], [__(95), 'PKPKKK'], [__(96), 'PBBBPK'], [__(97), 'PKBPPP'],
    [__(98), 'PPP?PP'], [__(99), 'PKPBKP'], [__(100), 'BPB?PP'], [__(101), 'KPPPPP'], [__(102), 'P?????']
  ];
  // Hard contexts: [setting, verdict, biggest misfit]
  const CONTEXTS = [
    [__(103), __(104), __(105)],
    [__(106), __(107), __(108)],
    [__(109), __(110), __(111)],
    [__(112), __(113), __(114)],
    [__(115), __(116), __(117)],
    [__(118), __(119), __(120)],
    [__(121), __(122), __(123)],
    [__(124), __(125), __(126)],
    [__(127), __(128), __(129)]
  ];
  // What changed in version 2, and the evidence for each change
  const CHANGES = [
    [__(130), __(131)],
    [__(132), __(133)],
    [__(134), __(135)],
    [__(136), __(137)],
    [__(138), __(139)],
    [__(140), __(141)],
    [__(142), __(143)],
    [__(144), __(145)],
    [__(146), __(147)],
    [__(148), __(149)],
    [__(150), __(151)],
    [__(152), __(153)],
    [__(154), __(155)],
    [__(156), __(157)],
    [__(158), __(159)],
    [__(160), __(161)]
  ];
  // Live experiment results are filled in below once scoring is complete.
  const LIVE = window.__LIVE__ || [];

  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  D.fieldCases = el => {
    let set = 'all', ver = 'all';
    el.innerHTML = `<div class="hd">${CASES.length}${__(162)}${Object.keys(SETS).map(k => `<button class="btn" data-v="${k}">${esc(SETS[k])}</button>`).join('')}${__(163)}${Object.keys(V).map(k => `<button class="btn" data-v="${k}">${V[k]}</button>`).join('')}</div>
      <p class="src" aria-live="polite"></p><div class="tablewrap"><table class="plan cases"></table></div>`;
    const tb = el.querySelector('table'), note = el.querySelector('p.src');
    function draw() { const rows = CASES.filter(c => (set === 'all' || c[0] === set) && (ver === 'all' || c[3] === ver));
      const n = k => rows.filter(c => c[3] === k).length;
      note.textContent = `${__(164)}${rows.length}${__(165)}${n('C')}${__(166)}${n('L')}${__(167)}${n('M')}${__(168)}`;
      tb.innerHTML = `${__(169)}` + rows.map(c => `<tr><td><b>${esc(c[1])}</b><br><span class="src">${esc(SETS[c[0]])} · ${esc(c[2])}</span></td><td><span class="vd ${c[3]}">${V[c[3]]}</span></td><td>${esc(c[4])}</td></tr>`).join('');
      el.querySelectorAll('.ctl[data-g] .btn').forEach(b => { const on = b.dataset.v === (b.parentNode.dataset.g === 'set' ? set : ver); b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.ctl[data-g] .btn'); if (!b) return; if (b.parentNode.dataset.g === 'set') set = b.dataset.v; else ver = b.dataset.v; draw(); });
    draw();
  };

  window.PATH_FIELD = { CASES, SETS, V, AUDIT, AUDIT_P, CONTEXTS, CHANGES,
    html() {
      const n = k => CASES.filter(c => c[3] === k).length, L = window.PATH_LIVE || {};
      const cell = ch => `<td class="au ${ch === '?' ? 'unk' : ch}">${{ K: __(170), P: __(171), B: __(172), '?': __(173) }[ch]}</td>`;
      return `${__(174)}${n('C')}${__(175)}${CASES.length}${__(176)}${n('L')}${__(177)}${n('M')}${__(178)}${esc(L.headline || '…')}</span><p>${esc(L.headlineText || '')}${__(179)}${AUDIT_P.map(p => `<th>${esc(p)}</th>`).join('')}</tr>${AUDIT.map(r => `<tr><td><b>${esc(r[0])}</b></td>${[...r[1]].map(cell).join('')}</tr>`).join('')}${__(180)}${CONTEXTS.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}${__(181)}${esc(String(L.builds || ''))}${__(182)}${L.html || ''}${__(183)}${CHANGES.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td></tr>`).join('')}${__(184)}${(window.TANDEM || {}).version || ''}${__(185)}`;
    } };
})();

}
