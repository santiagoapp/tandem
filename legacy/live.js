// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-live.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Results of the live build experiment (field test 4). Numbers are from the scoring run of 19 December 2026.
(function () {
  const rows = [
    [__(0), __(1), __(2), __(3)],
    [__(4), __(5), __(6), __(7)],
    [__(8), __(9), __(10), __(11)]
  ];
  const findings = [
    [__(12), __(13)],
    [__(14), __(15)],
    [__(16), __(17)],
    [__(18), __(19)],
    [__(20), __(21)],
    [__(22), __(23)],
    [__(24), __(25)],
    [__(26), __(27)]
  ];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.PATH_LIVE = {
    builds: 21, headline: __(28),
    headlineText: __(29),
    html: `${__(30)}${rows.map(r => `<tr>${r.map((c, k) => `<td>${k === 0 ? '<b>' + esc(c) + '</b>' : esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>
      <ol class="rules">${findings.map(f => `<li><div><b>${esc(f[0])}</b> ${esc(f[1])}</div></li>`).join('')}${__(31)}`
  };
})();

}
