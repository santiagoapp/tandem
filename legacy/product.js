// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-product.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document;
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = { stages: [] };
  // ---- the reference product, part by part: [id, label, sub, column, row, what it is, what goes wrong, lessons]
  const PARTS = [
    ['free', __(272), __(273), 0, 0, __(274), __(275), ['product/discovery', 'building/user1', 'product/aiux']],
    ['client', __(276), __(277), 1, 0, __(278), __(279), ['building/web', 'building/frontend', 'product/measure']],
    ['spec', __(280), __(281), 2, 0, __(282), __(283), ['orientation/cycle', 'product/define', 'building/slices', 'security/threat', 'architecture/adr']],
    ['team', __(284), __(285), 3, 0, __(286), __(287), ['orientation/protocol', 'ai/agentic', 'architecture/agentready', 'quality/review', 'security/agentsec']],
    ['ui', __(288), __(289), 0, 1, __(290), __(291), ['building/web', 'building/frontend', 'algorithms/strings', 'algorithms/sorting']],
    ['bot', __(292), __(293), 1, 1, __(294), __(295), ['ai/llm', 'ai/context', 'ai/rag', 'ai/evals', 'ai/aisec', 'ai/cost', 'ai/judgment']],
    ['pipe', __(296), __(297), 3, 1, __(298), __(299), ['quality/branches', 'quality/testing', 'quality/delivery', 'quality/gaming', 'quality/agentsci', 'algorithms/aitdd']],
    ['api', 'API', __(300), 0, 2, __(301), __(302), ['building/api', 'building/concurrency', 'security/identity', 'security/input', 'algorithms/window']],
    ['watch', __(303), __(304), 1, 2, __(305), __(306), ['algorithms/hash', 'algorithms/scale', 'algorithms/graphs', 'architecture/failure', 'quality/observe']],
    ['chain', __(307), __(308), 2, 2, __(309), __(310), ['quality/deploys', 'quality/envs', 'security/breach', 'security/supply', 'algorithms/order']],
    ['rel', __(311), __(312), 3, 2, __(313), __(314), ['building/ship', 'quality/envs', 'quality/deploys', 'quality/platform']],
    ['ledger', __(315), __(316), 0, 3, __(317), __(318), ['building/data', 'algorithms/search', 'algorithms/bigo', 'algorithms/sets', 'architecture/modules']],
    ['queue', __(319), __(320), 1, 3, __(321), __(322), ['algorithms/structures', 'architecture/failure', 'architecture/scale', 'algorithms/patterns']],
    ['bank', __(323), __(324), 2, 3, __(325), __(326), ['architecture/failure', 'algorithms/paths', 'security/supply', 'product/business']],
    ['recon', __(327), __(328), 0, 4, __(329), __(330), ['algorithms/hash', 'building/data', 'quality/observe', 'ai/judgment']],
    ['mon', __(331), __(332), 1, 4, __(333), __(334), ['algorithms/window', 'algorithms/sets', 'ai/evals', 'ai/aisec']],
    ['kyc', __(335), __(336), 2, 4, __(337), __(338), ['security/identity', 'security/input', 'product/aiux', 'ai/context']],
    ['cond', __(339), __(340), 3, 4, __(341), __(342), ['ai/agentic', 'architecture/agentready', 'quality/agentsci', 'security/agentsec']],
    ['obs', __(343), __(344), 3, 3, __(345), __(346), ['quality/observe', 'foundations/debugging', 'product/measure', 'product/business']]
  ];
  const LINKS = [['free', 'ui'], ['client', 'ui'], ['ui', 'api'], ['ui', 'bot'], ['bot', 'api'], ['api', 'ledger'], ['watch', 'ledger'], ['chain', 'watch'], ['ledger', 'queue'], ['queue', 'bank'], ['spec', 'team'], ['team', 'pipe'], ['pipe', 'rel'], ['rel', 'obs'], ['client', 'spec'], ['ledger', 'recon'], ['queue', 'mon'], ['bank', 'kyc'], ['obs', 'cond'], ['recon', 'mon']];
  D.anatomy = (el, ctx) => {
    const stages = (ctx && ctx.stages) || P.stages, X = [92, 262, 432, 664], Y = [58, 136, 214, 292, 384], W = 144, H = 46;
    const pos = Object.fromEntries(PARTS.map(p => [p[0], [X[p[3]], Y[p[4]]]]));
    const les = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? { st, l, i: stages.indexOf(st) } : null; };
    let sel = 'watch';
    el.innerHTML = `${__(433)}${PARTS.map(p => `<tr><td><b>${esc(p[1])}</b></td><td>${esc(p[5])}</td><td>${p[7].map(les).filter(Boolean).map(x => `<a href="#${x.st.id}/${x.l.id}">${esc(x.l.title)}</a>`).join(__(432))}</td></tr>`).join('')}</table></div></details>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() {
      let o = `${__(434)}`;
      LINKS.forEach(([a, b]) => { const A = pos[a], B = pos[b]; o += `<line class="edge${a === sel || b === sel ? ' on' : ''}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`; });
      PARTS.forEach(p => { const [x, y] = pos[p[0]]; o += `<g class="nd" data-k="${p[0]}" tabindex="0" role="button" aria-pressed="${p[0] === sel}" aria-label="${esc(p[1])}"><rect class="box${p[0] === sel ? ' on' : ''}" x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="9"/><text text-anchor="middle" x="${x}" y="${y - 2}">${esc(p[1])}</text><text class="sub" text-anchor="middle" x="${x}" y="${y + 14}">${esc(p[2])}</text></g>`; });
      svg.innerHTML = o;
      const p = PARTS.find(x => x[0] === sel);
      cap.innerHTML = `<b>${esc(p[1])}</b>${esc(p[5])}${__(437)}${esc(p[6])}</span>
        <ul class="lessonlinks">${p[7].map(les).filter(Boolean).map(x => `<li><a href="#${x.st.id}/${x.l.id}"><span class="pill" style="--line:var(--l-${x.st.line}${__(435)}${x.i}${__(436)}${esc(x.l.title)}</a></li>`).join('')}</ul>`;
    }
    const pick = e => { const n = e.target.closest && e.target.closest('.nd'); if (!n) return; if (e.type === 'keydown') { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); } sel = n.dataset.k; draw(); const f = svg.querySelector(`.nd[data-k="${sel}"]`); if (e.type === 'keydown' && f && f.focus) f.focus(); };
    svg.addEventListener('click', pick); svg.addEventListener('keydown', pick);
    draw();
  };
})();
}
