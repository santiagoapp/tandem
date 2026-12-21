// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-thread.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// The spine. Three things hold the guide together: one loop, one product, one route.
// This file ties every chapter to the loop and every lesson to the running product (the neobank),
// groups lessons into parts, and gives each lesson the question it answers.
(function () {
  const P = window.PATH, byId = Object.fromEntries(P.stages.map(s => [s.id, s]));
  const LOOP = [__(0), __(1), __(2), __(3), __(4), __(5), __(6), __(7), __(8), __(9)];
  const card = (name, does, cost, yes, no) => `<div class="acard"><h4>${name}${__(10)}${does}${__(11)}${cost}${__(12)}${yes}${__(13)}${no}</dd></dl></div>`;

  // ---- stops: where you arrive from, which loop stages it trains, what the neobank gains, and the parts
  const STOPS = {
    orientation: {
      arrive: __(14),
      loop: [], role: __(15),
      app: __(16),
      parts: [[__(17), __(18), ['illusion', 'ai-learning']],
        [__(19), __(20), ['protocol', 'tools']],
        [__(21), __(22), ['cycle']]]
    },
    foundations: {
      arrive: __(23),
      loop: [2, 6], role: __(24),
      app: __(25),
      parts: [[__(26), __(27), ['language', 'reading', 'memory']],
        [__(28), __(29), ['debugging', 'tests1']],
        [__(30), __(31), ['git']]]
    },
    algorithms: {
      arrive: __(32),
      loop: [0, 1, 6], role: __(33),
      app: __(34),
      parts: [[__(35), __(36), ['bigo', 'choose']],
        [__(37), __(38), ['hash', 'structures', 'graphs']],
        [__(39), __(40), ['search', 'sorting', 'window']],
        [__(41), __(42), ['paths', 'sets', 'order']],
        [__(43), __(44), ['strings', 'scale']],
        [__(45), __(46), ['patterns', 'aitdd']]]
    },
    building: {
      arrive: __(47),
      loop: [0, 3, 4, 7], role: __(48),
      app: __(49),
      parts: [[__(50), __(51), ['web', 'api', 'data', 'concurrency']],
        [__(52), __(53), ['frontend']],
        [__(54), __(55), ['ship', 'slices', 'user1']]]
    },
    architecture: {
      arrive: __(56),
      loop: [0, 1], role: __(57),
      app: __(58),
      parts: [[__(59), __(60), ['modules', 'styles']],
        [__(61), __(62), ['scale', 'failure']],
        [__(63), __(64), ['agentready', 'adr']]]
    },
    quality: {
      arrive: __(65),
      loop: [2, 4, 5, 6, 7, 8], role: __(66),
      app: __(67),
      parts: [[__(68), __(69), ['testing', 'review', 'gaming']],
        [__(70), __(71), ['branches', 'delivery', 'envs', 'deploys', 'platform', 'agentsci']],
        [__(72), __(73), ['security', 'observe']]]
    },
    security: {
      arrive: __(74),
      loop: [0, 4, 6], role: __(75),
      app: __(76),
      parts: [[__(77), __(78), ['breach', 'threat']],
        [__(79), __(80), ['identity', 'input', 'supply']],
        [__(81), __(82), ['aicode', 'agentsec', 'ahead']]]
    },
    ai: {
      arrive: __(83),
      loop: [1, 3, 5, 8], role: __(84),
      app: __(85),
      parts: [[__(86), __(87), ['llm', 'context']],
        [__(88), __(89), ['agentic']],
        [__(90), __(91), ['patterns', 'rag', 'cost']],
        [__(92), __(93), ['evals', 'aisec', 'judgment']]]
    },
    product: {
      arrive: __(94),
      loop: [0, 8, 9], role: __(95),
      app: __(96),
      parts: [[__(97), __(98), ['loop']],
        [__(99), __(100), ['discovery', 'define', 'aiux']],
        [__(101), __(102), ['measure', 'business', 'communicate']]]
    },
    capstone: {
      arrive: __(103),
      loop: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], role: __(104),
      app: __(105),
      parts: [[__(106), __(107), ['stem', 'onboard']],
        [__(108), __(109), ['portfolio', 'interviews']],
        [__(110), __(111), ['cadence']]]
    }
  };

  // ---- lessons: [the question it answers, where the idea lives in the neobank]
  const L = {
    'orientation/illusion': [__(112), __(113)],
    'orientation/ai-learning': [__(114), __(115)],
    'orientation/protocol': [__(116), __(117)],
    'orientation/tools': [__(118), __(119)],
    'orientation/cycle': [__(120), __(121)],

    'foundations/language': [__(122), __(123)],
    'foundations/reading': [__(124), __(125)],
    'foundations/memory': [__(126), __(127)],
    'foundations/debugging': [__(128), __(129)],
    'foundations/tests1': [__(130), __(131)],
    'foundations/git': [__(132), __(133)],

    'algorithms/bigo': [__(134), __(135)],
    'algorithms/choose': [__(136), __(137)],
    'algorithms/hash': [__(138), __(139)],
    'algorithms/structures': [__(140), __(141)],
    'algorithms/graphs': [__(142), __(143)],
    'algorithms/search': [__(144), __(145)],
    'algorithms/sorting': [__(146), __(147)],
    'algorithms/window': [__(148), __(149)],
    'algorithms/paths': [__(150), __(151)],
    'algorithms/sets': [__(152), __(153)],
    'algorithms/order': [__(154), __(155)],
    'algorithms/strings': [__(156), __(157)],
    'algorithms/scale': [__(158), __(159)],
    'algorithms/patterns': [__(160), __(161)],
    'algorithms/aitdd': [__(162), __(163)],

    'building/web': [__(164), __(165)],
    'building/api': [__(166), __(167)],
    'building/data': [__(168), __(169)],
    'building/concurrency': [__(170), __(171)],
    'building/frontend': [__(172), __(173)],
    'building/ship': [__(174), __(175)],
    'building/slices': [__(176), __(177)],
    'building/user1': [__(178), __(179)],

    'architecture/modules': [__(180), __(181)],
    'architecture/styles': [__(182), __(183)],
    'architecture/scale': [__(184), __(185)],
    'architecture/failure': [__(186), __(187)],
    'architecture/agentready': [__(188), __(189)],
    'architecture/adr': [__(190), __(191)],

    'quality/testing': [__(192), __(193)],
    'quality/review': [__(194), __(195)],
    'quality/gaming': [__(196), __(197)],
    'quality/branches': [__(198), __(199)],
    'quality/delivery': [__(200), __(201)],
    'quality/envs': [__(202), __(203)],
    'quality/deploys': [__(204), __(205)],
    'quality/platform': [__(206), __(207)],
    'quality/agentsci': [__(208), __(209)],
    'quality/security': [__(210), __(211)],
    'quality/observe': [__(212), __(213)],

    'security/breach': [__(214), __(215)],
    'security/threat': [__(216), __(217)],
    'security/identity': [__(218), __(219)],
    'security/input': [__(220), __(221)],
    'security/supply': [__(222), __(223)],
    'security/aicode': [__(224), __(225)],
    'security/agentsec': [__(226), __(227)],
    'security/ahead': [__(228), __(229)],

    'ai/llm': [__(230), __(231)],
    'ai/context': [__(232), __(233)],
    'ai/agentic': [__(234), __(235)],
    'ai/patterns': [__(236), __(237)],
    'ai/rag': [__(238), __(239)],
    'ai/cost': [__(240), __(241)],
    'ai/evals': [__(242), __(243)],
    'ai/aisec': [__(244), __(245)],
    'ai/judgment': [__(246), __(247)],

    'product/loop': [__(248), __(249)],
    'product/discovery': [__(250), __(251)],
    'product/define': [__(252), __(253)],
    'product/aiux': [__(254), __(255)],
    'product/measure': [__(256), __(257)],
    'product/business': [__(258), __(259)],
    'product/communicate': [__(260), __(261)],

    'capstone/stem': [__(262), __(263)],
    'capstone/onboard': [__(264), __(265)],
    'capstone/portfolio': [__(266), __(267)],
    'capstone/interviews': [__(268), __(269)],
    'capstone/cadence': [__(270), __(271)]
  };

  // ---- the neobank, part by part: [id, label, sub, column, row, what it is, what goes wrong, lessons]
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

  // ---- apply: order lessons by part, attach the question and the neobank line
  Object.entries(STOPS).forEach(([id, t]) => {
    const st = byId[id]; if (!st) return;
    const order = t.parts.flatMap(p => p[2]), known = new Set(order);
    const rest = st.lessons.filter(l => !known.has(l.id)).map(l => l.id);
    if (rest.length) t.parts.push([__(347), '', rest]);
    st.lessons = [...order, ...rest].map(k => st.lessons.find(l => l.id === k)).filter(Boolean);
    st.lessons.forEach(l => { const x = L[id + '/' + l.id]; if (x) { l.q = x[0]; l.app = x[1]; } });
  });

  // ---- algorithms: the older lessons, brought into line with the newer ones (choose first, code optional)
  const A = byId.algorithms, al = k => A.lessons.find(l => l.id === k);
  A.tagline = __(348);
  A.ai = __(349);
  A.aiDo = [__(350), __(351), __(352)];
  A.aiDont = [__(353), __(354), __(355)];
  A.project = { title: __(356), brief: __(357),
    items: [__(358), __(359), __(360), __(361), __(362)] };
  A.exit = __(363);
  const ck = { bs: __(364), bfsdfs: __(365), lib: __(366), hundred: __(367) };
  A.checklist.forEach(c => { if (ck[c[0]]) c[1] = ck[c[0]]; });

  const s = al('search');
  if (s) { s.title = __(368);
    s.body = `${__(369)}` +
      card(__(370), __(371), __(372), __(373), __(374)); }
  const g = al('graphs');
  if (g) { g.title = __(375);
    g.body = `${__(376)}` +
      card(__(377), __(378), __(379), __(380), __(381)) +
      card(__(382), __(383), __(384), __(385), __(386)); }
  const add = (k, html) => { const l = al(k); if (l) l.body += html; };
  add('hash', card(__(387), __(388), __(389), __(390), __(391)));
  add('sorting', card(__(392), __(393), __(394), __(395), __(396)));
  add('window', card(__(397), __(398), __(399), __(400), __(401)));
  add('paths', card(__(402), __(403), __(404), __(405), __(406)));
  add('patterns', card(__(407), __(408), __(409), __(410), __(411)));

  // ---- put each animation next to the text that talks about it
  const afterCards = (k, names) => { const l = al(k); if (!l) return; let n = 0; l.body = l.body.replace(/(<div class="acard">[\s\S]*?<\/dl><\/div>\s*<p>[\s\S]*?<\/p>)/g, m => n < names.length ? m + `<!--fig:${names[n++]}-->` : m); };
  afterCards('strings', ['trie', 'editDist']); afterCards('sets', ['unionFind', 'mst']); afterCards('order', ['topo', 'intervals', 'queens']);
  const sc = al('scale');
  if (sc) { const ps = sc.body.match(/<p>[\s\S]*?<\/p>/g) || [], last = ps[ps.length - 1], names = ['bloom', 'ring', 'merkle', 'knn']; let n = 0;
    if (ps.length > 1) sc.body = sc.body.replace(last, '').replace(ps[0], ps[0] + last);
    sc.body = sc.body.replace(/(<div class="acard">[\s\S]*?<\/dl><\/div>)/g, m => n < names.length ? m + `<!--fig:${names[n++]}-->` : m); }
  const pa = al('paths');
  if (pa) { let n = 0; pa.body = pa.body.replace(/<\/p>/g, m => { n++; return n === 2 ? m + '<!--fig:gridPath--><!--fig:kit-->' : n === 3 ? m + '<!--fig:dijkstra--><!--fig:kit-->' : m; }); }

  // ---- ranking: what the standard depends on. The core path is read in the order of the cycle.
  // [group title, cycle stages it serves (indexes into LOOP), why it is here, lessons in reading order]
  const CORE = [
    [__(412), [], __(413), ['orientation/cycle', 'orientation/protocol', 'orientation/tools']],
    [__(414), [], __(415), ['foundations/reading', 'foundations/tests1', 'foundations/git', 'foundations/debugging']],
    [__(416), [0], __(417), ['product/discovery', 'product/define', 'building/slices', 'algorithms/choose', 'security/threat']],
    [__(418), [1, 2], __(419), ['ai/agentic', 'ai/context', 'quality/testing', 'algorithms/aitdd']],
    [__(420), [3], __(421), ['architecture/agentready', 'security/agentsec']],
    [__(422), [4], __(423), ['quality/delivery', 'quality/security', 'quality/gaming']],
    [__(424), [5, 6], __(425), ['quality/review', 'quality/agentsci', 'security/aicode', 'security/identity', 'building/concurrency', 'algorithms/bigo']],
    [__(426), [7], __(427), ['quality/branches', 'quality/deploys']],
    [__(428), [8], __(429), ['quality/observe', 'ai/evals', 'product/measure']],
    [__(430), [9], __(431), ['product/loop', 'architecture/adr']]
  ];
  const REF = ['algorithms/sorting', 'algorithms/paths', 'algorithms/sets', 'algorithms/order', 'algorithms/strings', 'algorithms/scale', 'algorithms/patterns', 'security/ahead',
    'capstone/stem', 'capstone/onboard', 'capstone/portfolio', 'capstone/interviews', 'capstone/cadence', 'product/communicate', 'orientation/illusion', 'orientation/ai-learning'];
  const coreKeys = CORE.flatMap(g => g[3]);
  P.stages.forEach(st => st.lessons.forEach(l => { const k = st.id + '/' + l.id, c = coreKeys.indexOf(k);
    l.rank = c >= 0 ? 'core' : REF.includes(k) ? 'ref' : 'depth'; if (c >= 0) { l.coreAt = c; l.serves = CORE.find(g => g[3].includes(k))[0]; } }));

  // ---- the map of the neobank: click a part, see what it is, what goes wrong, and which lessons teach it
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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

  // ---- the copy review of December 2026: what was cut or merged. Text that only repeated another lesson,
  // career advice, and drills that assume the reader types the code by hand.
  const CUTS = {
    remove: ['algorithms/patterns', 'quality/security', 'product/communicate', 'capstone/stem', 'capstone/portfolio', 'capstone/interviews', 'capstone/cadence'],
    // a merged lesson keeps its text and diagrams and becomes a section of the lesson named here
    merge: { 'algorithms/hash': 'algorithms/structures', 'algorithms/search': 'algorithms/sorting', 'algorithms/graphs': 'algorithms/paths', 'quality/agentsci': 'quality/review', 'product/loop': 'product/define', 'orientation/illusion': 'orientation/protocol', 'orientation/ai-learning': 'orientation/protocol' },
    labs: ['foundations/language', 'foundations/memory', 'building/ship'],
    quiz: { orientation: ['q1', 'q3'], foundations: ['q1', 'q2'], algorithms: ['q1', 'q3'], building: ['q4', 'q5', 'q6'], architecture: ['q1'], quality: ['q2', 'q3', 'q6'], security: ['q2', 'q3'], ai: ['q5', 'q6'], product: ['q2'], capstone: ['q1', 'q2', 'q3'] },
    checklist: { orientation: ['schedule', 'deck'], foundations: ['debugger'], algorithms: ['hundred', 'lib', 'choose', 'ds-pick'], architecture: ['paper'], quality: ['dep', 'owasp', 'branchpr'], security: ['labs', 'ssrf', 'deps'], ai: ['agentsmd', 'plan'], product: ['why', 'doc'], capstone: ['stem', 'depth', 'oss', 'writing', 'weekly', 'live'] },
    // matched against the start of a resource's title
    resources: { orientation: ['Which study strategies', 'Earning judgment'], foundations: ['CS50x', 'Teach Yourself Computer Science', 'Open Source Society University', 'Computer Systems: A Programmer'], algorithms: ['The Algorithm Design Manual', 'Data structure visualizations', 'NeetCode'],
      architecture: ['The System Design Primer'], quality: ['OWASP Top 10:2025'], security: ['Application Security Verification', 'Secure by Design', 'Threat Modeling Manifesto', 'SLSA'], ai: ['Neural networks', 'AI Engineering', 'AGENTS.md'], capstone: ['Learn in public', 'State of talent report', 'Canaries in the coal mine'] }
  };
  const ALIAS = {}, RANKS = ['core', 'depth', 'ref'], LABS0 = window.PATH_LABS || {};
  const lessonAt = k => { const [sid, lid] = k.split('/'), st = byId[sid]; return st ? { st, l: st.lessons.find(x => x.id === lid) } : {}; };
  Object.entries(CUTS.merge).forEach(([from, to]) => { const a = lessonAt(from), b = lessonAt(to); if (!a.l || !b.l) return;
    const before = a.st.lessons.indexOf(a.l) < a.st.lessons.indexOf(b.l); (before ? (b.l.before = b.l.before || []) : (b.l.after = b.l.after || [])).push(a.l);
    if (RANKS.indexOf(a.l.rank) < RANKS.indexOf(b.l.rank)) { b.l.rank = a.l.rank; if (b.l.serves == null) b.l.serves = a.l.serves; }
    a.st.lessons = a.st.lessons.filter(x => x !== a.l); ALIAS[from] = to + '/l-' + a.l.id; delete LABS0[from]; });
  CUTS.remove.forEach(k => { const a = lessonAt(k); if (!a.l) return; a.st.lessons = a.st.lessons.filter(x => x !== a.l); ALIAS[k] = a.st.id; delete LABS0[k]; });
  CUTS.labs.forEach(k => { delete LABS0[k]; });
  P.stages.forEach(st => { const q = CUTS.quiz[st.id] || [], c = CUTS.checklist[st.id] || [], r = CUTS.resources[st.id] || [];
    st.quiz = st.quiz.filter(x => !q.includes(x.id)); st.checklist = st.checklist.filter(x => !c.includes(x[0])); st.resources = st.resources.filter(x => !r.some(t => x[0].startsWith(t))); });
  // every list of lesson keys now points at lessons that exist
  const live = k => { const t = ALIAS[k]; if (t == null) return lessonAt(k).l ? k : null; const p = t.split('/'); return p.length > 1 ? p[0] + '/' + p[1] : null; };
  const fix = list => [...new Set(list.map(live).filter(Boolean))];
  CORE.forEach(g => { g[3] = fix(g[3]); }); { const ck = fix(coreKeys); coreKeys.length = 0; ck.forEach(k => coreKeys.push(k)); }
  PARTS.forEach(p => { p[7] = fix(p[7]); });
  Object.values(STOPS).forEach(t => { t.parts = t.parts.map(p => [p[0], p[1], p[2].filter(lid => P.stages.some(st => STOPS[st.id] === t && st.lessons.some(l => l.id === lid)))]).filter(p => p[2].length); });

  // ---- time: hours of a person's attention, not weeks. An agent builds in minutes; what takes time is understanding.
  // Estimates: a core lesson with its lab and check about 2 hours, a depth lesson 1.5, a reference lesson half an hour, a chapter project about 6.
  const HRS = { core: 2, depth: 1.5, ref: 0.5, project: 6 };
  P.stages.forEach(st => { const n = k => st.lessons.filter(l => l.rank === k).length, core = n('core') * HRS.core, all = core + n('depth') * HRS.depth + n('ref') * HRS.ref + HRS.project;
    st.hours = { core, all: Math.round(all) }; st.time = core ? __(438) + core + __(439) + Math.round(all) + __(440) : __(441) + Math.round(all) + __(442); });
  window.PATH_THREAD = { ALIAS, HRS, LOOP, STOPS, PARTS, LINKS, CORE, coreKeys, name: __(443) };
})();

}
