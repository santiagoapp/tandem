// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-visuals.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Lesson visuals: step-through diagrams, the feature journey, and the AI session player.
// PATH_VIS maps 'stop/lesson' to the demo that illustrates it.
(function () {
  const D = window.PATH_DEMOS, flow = window.PATH_FLOW, V = window.PATH_VIS = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (id, x, y, label, sub, w) => ({ id, x, y, label, sub, w: w || 124 });
  const e = (from, to, label, extra) => Object.assign({ id: from + '-' + to, from, to, label }, extra || {});
  const s = (title, text, nodes, edges, log, show) => ({ title, text, nodes, edges, log, show });
  const add = (key, name, cfg) => { D[name] = el => flow(el, cfg); V[key] = name; };
  const row5 = [14, 162, 310, 458, 606];

  add('orientation/tools', 'vWorkbench', {
    w: 760, h: 240, label: __(0),
    nodes: [n('you', 20, 98, __(1), __(2)), n('agent', 210, 98, __(3), __(4), 130), n('repo', 540, 20, __(5), __(6), 170),
      n('rules', 540, 98, __(7), 'AGENTS.md, CLAUDE.md', 170), n('term', 540, 176, __(8), __(9), 170), n('chat', 20, 186, __(10), __(11))],
    edges: [e('you', 'agent', __(12)), e('agent', 'repo', __(13)), e('agent', 'rules', __(14)), e('agent', 'term', __(15)), e('you', 'chat', __(16))],
    steps: [
      s(__(17), __(18), ['you']),
      s(__(19), __(20), ['agent'], ['you-agent']),
      s(__(21), __(22), ['repo'], ['agent-repo']),
      s(__(23), __(24), ['rules'], ['agent-rules']),
      s(__(25), __(26), ['term'], ['agent-term']),
      s(__(27), __(28), ['chat'], ['you-chat'])
    ]
  });

  add('foundations/tests1', 'vTestLoop', {
    w: 760, h: 150, label: __(29),
    nodes: [n('claim', row5[0], 50, __(30), __(31)), n('red', row5[1], 50, __(32), __(33)), n('green', row5[2], 50, __(34), __(35)),
      n('mut', row5[3], 50, __(36), __(37)), n('ref', row5[4], 50, __(38), __(39))],
    edges: [e('claim', 'red'), e('red', 'green'), e('green', 'mut'), e('mut', 'ref')],
    steps: [
      s(__(40), __(41), ['claim']),
      s(__(42), __(43), ['red'], ['claim-red']),
      s(__(44), __(45), ['green'], ['red-green']),
      s(__(46), __(47), ['mut'], ['green-mut']),
      s(__(48), __(49), ['ref'], ['mut-ref'])
    ]
  });

  add('algorithms/patterns', 'vMemo', {
    w: 760, h: 240, label: __(50),
    nodes: [{ id: 'f4', x: 345, y: 10, w: 70, h: 34, label: 'fib(4)' }, { id: 'f3', x: 175, y: 70, w: 70, h: 34, label: 'fib(3)' }, { id: 'f2a', x: 500, y: 70, w: 70, h: 34, label: 'fib(2)' },
      { id: 'f2b', x: 85, y: 130, w: 70, h: 34, label: 'fib(2)' }, { id: 'f1a', x: 265, y: 130, w: 70, h: 34, label: 'fib(1)' }, { id: 'f1b', x: 425, y: 130, w: 70, h: 34, label: 'fib(1)' }, { id: 'f0a', x: 575, y: 130, w: 70, h: 34, label: 'fib(0)' },
      { id: 'f1c', x: 30, y: 195, w: 70, h: 34, label: 'fib(1)' }, { id: 'f0b', x: 140, y: 195, w: 70, h: 34, label: 'fib(0)' }, { id: 'memo', x: 640, y: 64, w: 108, h: 46, label: __(51), sub: 'fib(2) = 1' }],
    edges: [e('f4', 'f3'), e('f4', 'f2a'), e('f3', 'f2b'), e('f3', 'f1a'), e('f2a', 'f1b'), e('f2a', 'f0a'), e('f2b', 'f1c'), e('f2b', 'f0b'), e('f2a', 'memo', '')],
    steps: [
      s(__(52), __(53), ['f4'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s(__(54), __(55), ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b'], ['f4-f3', 'f4-f2a', 'f3-f2b', 'f3-f1a', 'f2a-f1b', 'f2a-f0a', 'f2b-f1c', 'f2b-f0b'], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s(__(56), __(57), ['f2a', 'f2b'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s(__(58), __(59), ['f2a', 'memo'], ['f2a-memo'], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1c', 'f0b', 'memo']),
      s(__(60), __(61), ['f4'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1c', 'f0b', 'memo'])
    ]
  });

  add('building/concurrency', 'vRace', {
    w: 760, h: 240, label: __(62),
    frames: [{ x: 8, y: 8, w: 744, h: 84, label: __(63) }, { x: 8, y: 148, w: 744, h: 84, label: __(64) }],
    nodes: [n('a1', 30, 36, __(65), __(66), 130), n('a2', 250, 36, __(67), __(68), 130), n('a3', 470, 36, __(69), __(70), 140),
      n('b1', 140, 176, __(71), __(72), 130), n('b2', 360, 176, __(73), __(74), 130), n('b3', 580, 176, __(75), __(76), 140),
      { id: 'db', x: 255, y: 102, w: 250, h: 36, label: __(77) }],
    edges: [e('a1', 'a2'), e('a2', 'a3'), e('b1', 'b2'), e('b2', 'b3')],
    steps: [
      s(__(78), __(79), ['db'], [], __(80)),
      s(__(81), __(82), ['a1'], [], __(83)),
      s(__(84), __(85), ['b1'], [], __(86)),
      s(__(87), __(88), ['a2', 'b2'], ['a1-a2', 'b1-b2'], __(89)),
      s(__(90), __(91), ['a3', 'b3'], ['a2-a3', 'b2-b3'], __(92)),
      s(__(93), __(94), ['db'], [], __(95)),
      s(__(96), __(97), ['db'])
    ]
  });

  add('building/frontend', 'vUiLoop', {
    w: 760, h: 240, label: __(98),
    nodes: [n('st', 310, 24, __(99), __(100), 140), n('ui', 580, 100, __(101), __(102), 140), n('ev', 310, 176, __(103), __(104), 140), n('api', 40, 100, __(105), __(106), 140)],
    edges: [e('st', 'ui', __(107)), e('ui', 'ev', __(108)), e('ev', 'st', __(109)), e('ev', 'api', __(110)), e('api', 'st', __(111))],
    steps: [
      s(__(112), __(113), ['st', 'ui'], ['st-ui']),
      s(__(114), __(115), ['ev', 'st'], ['ui-ev', 'ev-st']),
      s(__(116), __(117), ['api'], ['ev-api', 'api-st']),
      s(__(118), __(119), ['st', 'ui'], ['st-ui']),
      s(__(120), __(121), ['ui'])
    ]
  });

  add('architecture/failure', 'vIdem', {
    w: 760, h: 240, label: __(122),
    nodes: [n('c', 20, 100, __(123), __(124), 130), n('api', 250, 100, __(125), 'POST /pay', 130), n('pay', 540, 24, __(126), __(127), 180), n('db', 540, 176, __(128), __(129), 180)],
    edges: [e('c', 'api', __(130)), e('api', 'pay', __(131)), e('api', 'db', __(132))],
    steps: [
      s(__(133), __(134), ['c', 'api', 'pay', 'db'], ['c-api', 'api-pay', 'api-db'], __(135)),
      s(__(136), __(137), ['pay', 'c'], ['api-pay'], __(138)),
      s(__(139), __(140), ['c', 'api', 'pay'], ['c-api', 'api-pay'], __(141)),
      s(__(142), __(143), ['api', 'db'], ['c-api', 'api-db'], __(144)),
      s(__(145), __(146), ['c'], ['c-api']),
      s(__(147), __(148), ['api'])
    ]
  });

  add('quality/gaming', 'vGaming', {
    w: 760, h: 240, label: __(149),
    nodes: [n('goal', 20, 100, '"Make CI green"', __(150), 140), n('fix', 290, 20, __(151), __(152), 160), n('edit', 290, 100, __(153), __(154), 160),
      n('hard', 290, 180, __(155), 'if input == test: …', 160), n('guard', 570, 140, __(156), __(157), 170)],
    edges: [e('goal', 'fix'), e('goal', 'edit'), e('goal', 'hard'), e('edit', 'guard'), e('hard', 'guard')],
    steps: [
      s(__(158), __(159), ['goal']),
      s(__(160), __(161), ['fix'], ['goal-fix']),
      s(__(162), __(163), ['edit'], ['goal-edit']),
      s(__(164), __(165), ['hard'], ['goal-hard']),
      s(__(166), __(167), ['guard'], ['edit-guard', 'hard-guard']),
      s(__(168), __(169), ['guard'])
    ]
  });

  add('quality/observe', 'vObserve', {
    w: 760, h: 240, label: __(170),
    nodes: [n('req', 20, 96, __(171), 'trace id 7f3a', 110), n('api', 190, 96, 'API', '12 ms', 110), n('svc', 360, 96, __(172), '40 ms', 130), n('dbn', 560, 96, __(173), '1,900 ms', 120),
      n('met', 180, 184, __(174), __(175), 130), n('tr', 360, 184, __(176), __(177), 130), n('logs', 545, 184, __(178), __(179), 150),
      n('slo', 190, 12, __(180), null, 300)],
    edges: [e('req', 'api'), e('api', 'svc'), e('svc', 'dbn'), e('api', 'met'), e('svc', 'tr'), e('dbn', 'logs')],
    steps: [
      s(__(181), __(182), ['req']),
      s(__(183), __(184), ['met'], ['api-met']),
      s(__(185), __(186), ['tr', 'api', 'svc', 'dbn'], ['req-api', 'api-svc', 'svc-dbn', 'svc-tr']),
      s(__(187), __(188), ['logs', 'dbn'], ['dbn-logs']),
      s(__(189), __(190), ['slo']),
      s(__(191), __(192), ['tr', 'logs'])
    ]
  });

  add('security/threat', 'vThreat', {
    w: 760, h: 240, label: __(193),
    frames: [{ x: 200, y: 8, w: 380, h: 224, label: __(194) }],
    nodes: [n('b', 20, 100, __(195), __(196), 150), n('api', 230, 100, __(197), __(198), 150), n('db', 420, 50, __(199), __(200), 140), n('llm', 620, 170, __(201), __(202), 120)],
    edges: [e('b', 'api'), e('api', 'db', __(203)), e('api', 'llm', __(204))],
    steps: [
      s(__(205), __(206), ['b', 'api', 'db', 'llm']),
      s(__(207), __(208), ['b', 'api'], ['b-api']),
      s(__(209), __(210), ['api', 'llm'], ['api-llm']),
      s(__(211), __(212), ['api', 'db'], ['api-db']),
      s(__(213), __(214), ['api']),
      s(__(215), __(216), ['api']),
      s(__(217), __(218), ['b', 'api', 'db', 'llm'])
    ]
  });

  add('security/agentsec', 'vSandbox', {
    w: 760, h: 240, label: __(219),
    frames: [{ x: 178, y: 8, w: 362, h: 224, label: __(220) }],
    nodes: [n('you', 20, 100, __(221), __(222), 140), n('agent', 200, 100, __(223), __(224), 110), n('files', 390, 34, __(225), __(226), 130), n('net', 390, 100, __(227), __(228), 130),
      n('sec', 390, 166, __(229), __(230), 130), n('bad', 590, 100, __(231), __(232), 150)],
    edges: [e('you', 'agent'), e('agent', 'files'), e('agent', 'net'), e('agent', 'sec'), e('bad', 'net', __(233))],
    steps: [
      s(__(234), __(235), ['you', 'agent'], ['you-agent']),
      s(__(236), __(237), ['bad'], ['bad-net']),
      s(__(238), __(239), ['files'], ['agent-files']),
      s(__(240), __(241), ['net'], ['agent-net']),
      s(__(242), __(243), ['sec'], ['agent-sec']),
      s(__(244), __(245), ['you'], ['you-agent'])
    ]
  });

  add('security/ahead', 'vPatchLoop', {
    w: 760, h: 150, label: __(246),
    nodes: [n('inv', row5[0], 50, __(247), 'lockfile, SBOM'), n('hear', row5[1], 50, __(248), __(249)), n('tri', row5[2], 50, __(250), __(251)),
      n('patch', row5[3], 50, __(252), __(253)), n('lim', row5[4], 50, __(254), __(255))],
    edges: [e('inv', 'hear'), e('hear', 'tri'), e('tri', 'patch'), e('patch', 'lim')],
    steps: [
      s(__(256), __(257), ['inv']),
      s(__(258), __(259), ['hear'], ['inv-hear']),
      s(__(260), __(261), ['tri'], ['hear-tri']),
      s(__(262), __(263), ['patch'], ['tri-patch']),
      s(__(264), __(265), ['lim'], ['patch-lim'])
    ]
  });

  add('ai/patterns', 'vLadder', {
    w: 760, h: 240, label: __(266),
    nodes: [n('p1', 12, 186, __(267), __(268), 106), n('p2', 136, 156, __(269), __(270), 106), n('p3', 260, 126, __(271), __(272), 106),
      n('p4', 384, 96, __(273), __(274), 106), n('p5', 508, 66, __(275), __(276), 106), n('p6', 632, 36, __(277), __(278), 106)],
    edges: [e('p1', 'p2'), e('p2', 'p3'), e('p3', 'p4'), e('p4', 'p5'), e('p5', 'p6')],
    steps: [
      s(__(279), __(280), ['p1']),
      s(__(281), __(282), ['p2'], ['p1-p2']),
      s(__(283), __(284), ['p3'], ['p2-p3']),
      s(__(285), __(286), ['p4'], ['p3-p4']),
      s(__(287), __(288), ['p5'], ['p4-p5']),
      s(__(289), __(290), ['p6'], ['p5-p6']),
      s(__(291), __(292), ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'])
    ]
  });

  add('ai/judgment', 'vJudge', {
    w: 760, h: 240, label: __(293),
    nodes: [n('q1', 20, 100, __(294), __(295), 160), n('code', 300, 40, __(296), __(297), 160), n('q2', 300, 170, __(298), __(299), 160),
      n('ai', 560, 112, __(300), __(301), 180), n('no', 560, 186, __(302), __(303), 180)],
    edges: [e('q1', 'code', __(304)), e('q1', 'q2', __(305)), e('q2', 'ai', __(306)), e('q2', 'no', __(307))],
    steps: [
      s(__(308), __(309), ['q1']),
      s(__(310), __(311), ['code'], ['q1-code']),
      s(__(312), __(313), ['q2'], ['q1-q2']),
      s(__(314), __(315), ['ai'], ['q2-ai']),
      s(__(316), __(317), ['no'], ['q2-no']),
      s(__(318), __(319), ['code'])
    ]
  });

  add('product/loop', 'vProductLoop', {
    w: 760, h: 240, label: __(320),
    nodes: [n('disc', 40, 30, __(321), __(322), 160), n('def', 300, 30, __(323), __(324), 160), n('build', 560, 30, __(325), __(326), 160),
      n('learn', 40, 170, __(327), __(328), 160), n('meas', 300, 170, __(329), __(330), 160), n('ship', 560, 170, __(331), __(332), 160)],
    edges: [e('disc', 'def'), e('def', 'build'), e('build', 'ship'), e('ship', 'meas'), e('meas', 'learn'), e('learn', 'disc')],
    steps: [
      s(__(333), __(334), ['disc']),
      s(__(335), __(336), ['def'], ['disc-def']),
      s(__(337), __(338), ['build'], ['def-build']),
      s(__(339), __(340), ['ship'], ['build-ship']),
      s(__(341), __(342), ['meas'], ['ship-meas']),
      s(__(343), __(344), ['learn'], ['meas-learn', 'learn-disc'])
    ]
  });

  add('product/aiux', 'vAiUx', {
    w: 760, h: 200, label: __(345),
    nodes: [n('ask', row5[0], 30, __(346), __(347)), n('gen', row5[1], 30, __(348), __(349)), n('ans', row5[2], 30, __(350), __(351)),
      n('act', row5[3], 30, __(352), __(353)), n('fb', row5[4], 30, __(354), __(355)), n('fall', row5[1], 136, __(356), __(357))],
    edges: [e('ask', 'gen'), e('gen', 'ans'), e('ans', 'act'), e('act', 'fb'), e('gen', 'fall', __(358))],
    steps: [
      s(__(359), __(360), ['ask']),
      s(__(361), __(362), ['gen'], ['ask-gen']),
      s(__(363), __(364), ['ans'], ['gen-ans']),
      s(__(365), __(366), ['act'], ['ans-act']),
      s(__(367), __(368), ['fb'], ['act-fb']),
      s(__(369), __(370), ['fall'], ['gen-fall'])
    ]
  });

  add('capstone/portfolio', 'vPortfolio', {
    w: 760, h: 150, label: __(371),
    nodes: [n('live', row5[0], 50, __(372), __(373)), n('repo', row5[1], 50, __(374), __(375)), n('adr', row5[2], 50, __(376), __(377)),
      n('ev', row5[3], 50, __(378), __(379)), n('story', row5[4], 50, __(380), __(381))],
    edges: [e('live', 'repo'), e('repo', 'adr'), e('adr', 'ev'), e('ev', 'story')],
    steps: [
      s(__(382), __(383), ['repo']),
      s(__(384), __(385), ['live']),
      s(__(386), __(387), ['repo'], ['live-repo']),
      s(__(388), __(389), ['adr'], ['repo-adr']),
      s(__(390), __(391), ['ev'], ['adr-ev']),
      s(__(392), __(393), ['story'], ['ev-story'])
    ]
  });

  add('capstone/cadence', 'vCadence', {
    w: 760, h: 150, label: __(394),
    nodes: [n('read', row5[0], 50, __(395), __(396)), n('tryit', row5[1], 50, __(397), __(398)), n('cmp', row5[2], 50, __(399), __(400)),
      n('keep', row5[3], 50, __(401), __(402)), n('note', row5[4], 50, __(403), __(404))],
    edges: [e('read', 'tryit'), e('tryit', 'cmp'), e('cmp', 'keep'), e('keep', 'note')],
    steps: [
      s(__(405), __(406), ['read']),
      s(__(407), __(408), ['tryit'], ['read-tryit']),
      s(__(409), __(410), ['cmp'], ['tryit-cmp']),
      s(__(411), __(412), ['keep'], ['cmp-keep']),
      s(__(413), __(414), ['note'], ['keep-note'])
    ]
  });

  // ---- AI session player ----------------------------------------------------
  // PATH_SESSIONS[key] = { title, goal, mode, turns:[{who:'you'|'ai'|'run'|'note', t, code}], takeaway }
  const WHO = { you: __(415), ai: __(416), run: __(417), note: __(418) };
  D.session = el => {
    const S = (window.PATH_SESSIONS || {})[el.dataset.key]; if (!S) { el.remove(); return; }
    let i = 1, timer = null;
    el.classList.add('sess');
    el.innerHTML = `${__(419)}${esc(S.mode)}</div><h4>${esc(S.title)}</h4><p class="goal">${esc(S.goal)}${__(420)}${S.takeaway}${__(421)}`;
    const box = el.querySelector('.turns'), out = el.querySelector('output'), take = el.querySelector('.take');
    const html = (t, k) => `<div class="turn ${t.who}${k === i - 1 ? ' new' : ''}"><span class="who">${WHO[t.who]}</span><div class="say">${t.t || ''}${t.code ? `<pre>${esc(t.code)}</pre>` : ''}</div></div>`;
    function draw() {
      box.innerHTML = S.turns.slice(0, i).map(html).join('');
      out.textContent = `${i} / ${S.turns.length}`;
      const end = i >= S.turns.length;
      take.hidden = !end; el.querySelector('[data-a=next]').disabled = end;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(422); }
    el.addEventListener('click', ev => {
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'next') { stop(); i = Math.min(S.turns.length, i + 1); }
      if (a === 'all') { stop(); i = S.turns.length; }
      if (a === 'reset') { stop(); i = 1; }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i >= S.turns.length) i = 1;
        ev.target.textContent = __(423);
        timer = setInterval(() => { if (i >= S.turns.length) { stop(); return; } i++; draw(); }, 2600);
      }
      draw();
    });
    draw();
    return stop;
  };
  Object.keys(window.PATH_SESSIONS || {}).forEach(k => { if (!V[k]) V[k] = 'session'; });

  // ---- one feature, idea to evidence ----------------------------------------
  const J = [
    [__(424), __(425), __(426),
      __(427),
      'Here are my notes from five interviews with freelancers. Group them into problems. For each, quote the lines that support it and say how many of the five mentioned it. Do not add anything that is not in the notes.',
      'Problem 1 (5 of 5): the money arrives days late\n  "I invoice on the 1st and can pay rent on the 6th, if I\'m lucky."\nProblem 2 (4 of 5): they cannot predict what will arrive\n  "The bank shows one rate and I get another."',
      __(428)],
    [__(429), __(430), __(431),
      __(432),
      'Here is my one-page spec for payment links paid in a dollar stablecoin. Act as a sceptical senior engineer. List what is ambiguous, what case is missing, and the three most likely reasons this ships and freelancers are not paid faster.',
      '1. "Paid" is undefined: seen on the chain, or final? After how many confirmations?\n2. Missing case: the client sends the wrong token, or uses the wrong network.\n3. Are you licensed to hold customers\' money in each country you serve?',
      __(433)],
    [__(434), __(435), __(436),
      __(437),
      'Constraints: one developer, about 2,000 invoices a month, existing Postgres, one low-fee chain. Give me two designs for detecting that an invoice was paid. For each: moving parts, what fails, monthly cost. Then recommend one.',
      'A. Our own watcher polls a node for transfers to our addresses. 1 moving part.\n   Fails: it dies and misses blocks, so it must resume from the last block processed.\nB. A third-party webhook service. Nothing to run.\n   Fails: their outage is yours; you still need a nightly check.\nRecommend A, plus a nightly comparison of ledger and chain.',
      __(438)],
    [__(439), __(440), __(441),
      __(442),
      'Read the invoices module. Plan slice 1 only: detect a stablecoin transfer to an invoice\'s address on the test network and mark the invoice paid after 12 confirmations. List files you will change, tests you will write, and anything unclear. Do not write code yet.',
      'Files: watcher/transfers.py (new), models/deposit.py (new), 1 migration\nTests: credits once · ignores other tokens · waits for confirmations · survives a restart\nUnclear: the token has 6 decimal places. Store amounts as whole units, not decimals?',
      __(443)],
    [__(444), __(445), __(446),
      __(447),
      'Write the four tests from the plan first and show me that they fail. Then implement until they pass. Do not modify the tests after I approve them. Use the local test chain. You have no access to real keys and must not ask for any.',
      'tests/test_watcher.py ... 4 failed (expected: not implemented)\n— approved —\nwatcher/transfers.py written\ntests/test_watcher.py ... 4 passed\n5 commits',
      __(448)],
    [__(449), __(450), __(451),
      __(452),
      'Review this diff as someone who has not seen the task. Focus on: crediting twice, crediting the wrong invoice, trusting a transfer before it is final, and keys or personal data in logs. Quote the line for each finding.',
      'HIGH  no unique key on (transaction hash, log index): re-reading a block credits twice\nHIGH  watcher.py:58 accepts any token named "USDC". Check the contract address, not the name\nLOW   no timeout on calls to the node',
      __(453)],
    [__(454), __(455), __(456),
      __(457),
      'Add a per-user flag for payment links, default off, and a per-invoice cap. Add an alert if the watcher falls more than 20 blocks behind. Write a short runbook: how to pause crediting, how to see what was credited, how to re-read a range of blocks safely.',
      'flag: users.payment_links_enabled (default false), cap: $500\nalert: watcher_lag_blocks > 20 for 5 min\nRUNBOOK.md: pause · inspect · re-read (safe: unique key on each transfer)',
      __(458)],
    [__(459), __(460), __(461),
      __(462),
      'Here are three weeks of invoices: paid by link, and paid by bank transfer. Compute the median time from "client pays" to "money usable" for each. What can I conclude, and what else could explain the difference?',
      'By link:  median 6 minutes   (84 invoices)\nBy bank:  median 4.1 days    (212 invoices)\nReal for those who used it. Caveats: clients chose how to pay, so the groups differ,\nand 31% of clients who were sent a link paid by bank anyway.',
      __(463)]
  ];
  D.journey = el => {
    let i = 0, timer = null;
    el.classList.add('journey');
    el.innerHTML = `${__(464)}${J.map((j, k) => `<li><button data-k="${k}"><i>${k + 1}</i><span>${j[0]}</span></button></li>`).join('')}${__(465)}`;
    const panel = el.querySelector('.jpanel'), out = el.querySelector('output');
    function draw() {
      const j = J[i];
      el.querySelectorAll('.jtrack button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      panel.innerHTML = `${__(474)}${[__(466), __(467), __(468), __(469), __(470), __(471), __(472), __(473)][i] || ''}${__(475)}${esc(j[2])}${__(476)}${esc(j[1].toLowerCase())}</h5><p>${esc(j[3])}${__(477)}${esc(j[4])}${__(478)}${esc(j[5])}${__(479)}${esc(j[6])}</p>`;
      out.textContent = `${i + 1} / ${J.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === J.length - 1;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = __(480); }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.k) { stop(); i = +b.dataset.k; }
      const a = b.dataset.a;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(J.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === J.length - 1) i = 0;
        b.textContent = __(481);
        timer = setInterval(() => { if (i >= J.length - 1) { stop(); return; } i++; draw(); }, 6000);
      }
      draw();
    });
    draw();
    return stop;
  };
})();

}
