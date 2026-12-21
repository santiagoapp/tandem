// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-extra.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// Additional lessons: the verified loop, hands-on data structures and algorithms with
// test-first AI kits, and the delivery ecosystem (branches, environments, releases, platform as code).
(function () {
  const P = window.PATH, L = window.PATH_LABS, G = window.PATH_GLOSSARY, S = window.PATH_SESSIONS = window.PATH_SESSIONS || {};
  const stage = id => P.stages.find(s => s.id === id);
  const put = (sid, after, lesson) => { const st = stage(sid), k = after ? st.lessons.findIndex(l => l.id === after) + 1 : st.lessons.length; st.lessons.splice(k, 0, lesson); };
  const more = (sid, lid, figs) => { const l = stage(sid).lessons.find(x => x.id === lid); l.more = (l.more || []).concat(figs); };
  const lab = (k, mode, title, steps, prompt, check) => { L[k] = { mode, title, steps, prompt, check }; };

  // ------------------------------------------------------------ orientation
  put('orientation', null, { id: 'cycle', title: __(0), demo: 'aiCycle', body: `${__(1)}` });
  lab('orientation/cycle', 'build', __(2),
    [__(3), __(4), __(5), __(6)],
    `Here is my spec: [paste]. Work in this order and stop after each step for my approval.
1. Plan: files you will create, tests you will write, anything unclear in the spec.
2. Write the tests only. Run them and show me they fail.
3. After I approve, implement until they pass. You may not edit the tests.
4. Tell me what you did not verify.`,
    __(7));
  stage('orientation').checklist.push(['cycle', __(8)]);

  // ------------------------------------------------------------ algorithms
  more('algorithms', 'hash', [['kit', 'twosum']]);
  put('algorithms', 'hash', { id: 'structures', title: __(9), demo: 'dsLab', more: [['kit', 'brackets']], body: `${__(10)}` });
  lab('algorithms/structures', 'spar', __(11),
    [__(12), __(13), __(14)],
    `I'm practising choosing data structures. For each scenario I give my choice and my reason. Tell me if a better choice exists and what operation makes the difference. Don't just agree.
1. Recently viewed products, newest first, max 20: [my choice + reason]
2. Has this user id been seen in the last hour, 2 million ids: [my choice + reason]
3. Next job to run, each job has a priority: [my choice + reason]
4. Autocomplete from 300,000 product names: [my choice + reason]
5. Which services break if the auth service goes down: [my choice + reason]`,
    __(15));
  more('algorithms', 'search', [['kit', 'bsearch']]);
  put('algorithms', 'search', { id: 'sorting', title: __(16), demo: 'sortViz', more: [['kit', 'mergesort']], body: `${__(17)}` });
  lab('algorithms/sorting', 'coach', __(18),
    [__(19), __(20), __(21)],
    `I ran four sorts on the same 16 items. Comparisons: bubble [n], insertion [n], merge [n], quick [n]. On nearly-sorted input: [numbers]. On reversed input: [numbers].
Ask me, one question at a time, to explain each surprising number. Don't explain it yourself until I've tried. Then ask me what would happen with 16,000 items instead of 16.`,
    __(22));
  put('algorithms', 'sorting', { id: 'window', title: __(23), demo: 'slideWin', more: [['kit', 'window']], body: `${__(24)}` });
  lab('algorithms/window', 'build', __(25),
    [__(26), __(27), __(28)],
    `Implement a sliding-window rate limiter: allow(userId, now) returns true if the user has made fewer than 5 requests in the 60 seconds before now, and records the request. Time is passed in, never read from the system clock.
Tests first, using these cases: [paste your cases]. Show them failing. Then implement. Then tell me the memory cost per user and how old entries get removed.`,
    __(29));
  more('algorithms', 'graphs', [['kit', 'topk']]);
  put('algorithms', 'graphs', { id: 'paths', title: __(30), demo: 'gridPath', more: [['kit', 'bfs'], ['dijkstra', ''], ['kit', 'dijkstra']], body: `${__(31)}` });
  lab('algorithms/paths', 'adversary', __(32),
    [__(33), __(34), __(35)],
    `Write three versions of breadth-first shortest path on a grid in [language]. Each must contain exactly one realistic bug of the kind an AI model or a tired engineer writes, and each must still pass a simple "open grid, straight line" test. Don't tell me the bugs. After I send you my failing test for each, tell me if I found the bug you planted.`,
    __(36));
  more('algorithms', 'patterns', [['kit', 'coins']]);
  put('algorithms', 'patterns', { id: 'aitdd', title: __(37), demo: 'vTddAi', more: [['kit', 'lru']], body: `${__(38)}` });
  lab('algorithms/aitdd', 'build', __(39),
    [__(40), __(41), __(42)],
    `We are implementing [algorithm] in [language] with [test framework], test-first.
My cases: [paste your list, minus the two you are keeping back].
1. Write the tests only, plus one property test against a brute-force version. Run them and show the failures.
2. Wait for my approval. After that the test file is read-only.
3. Implement until green.
4. Make five small wrong edits to the implementation, one at a time, and report which tests caught each. Restore the code after each.
5. Time it at 1,000, 10,000 and 100,000 items and tell me what complexity that suggests.`,
    __(43));
  S['algorithms/aitdd'] = {
    mode: __(44), title: __(45),
    goal: __(46),
    turns: [
      { who: 'you', t: 'We need <code>merge_intervals(intervals)</code> in Python. Tests first, pytest. My cases: empty list; one interval; two that overlap; two that only touch at a point (10–12 and 12–14 should merge); one inside another; unsorted input; duplicates. Add a property test against a brute-force version. Show them failing. No implementation yet.' },
      { who: 'ai', t: 'Eight tests written in <code>tests/test_intervals.py</code>.', code: '$ pytest tests/test_intervals.py\n8 failed  (NameError: merge_intervals is not defined)' },
      { who: 'you', t: 'I read them. <code>test_touching</code> expects [[10, 14]], which is what I want. Approved. The test file is read-only from now on. Implement.' },
      { who: 'ai', t: '', code: 'def merge_intervals(xs):\n    out = []\n    for s, e in sorted(xs):\n        if out and s < out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out' },
      { who: 'run', t: '', code: '$ pytest tests/test_intervals.py\n7 passed, 1 failed\nFAILED test_touching: expected [[10, 14]], got [[10, 12], [12, 14]]' },
      { who: 'note', t: __(47) },
      { who: 'ai', t: 'Fixed the comparison to <code>&lt;=</code>. 8 passed. I did not modify the test file.' },
      { who: 'you', t: 'Now two cases you haven\'t seen: an interval with start equal to end, and 100,000 random intervals in under a second.' },
      { who: 'run', t: '', code: 'zero-length interval [5, 5] with [5, 9]  → [[5, 9]]   ok\n100,000 intervals                         → 0.07 s      ok' },
      { who: 'you', t: 'Last step. Break the implementation five ways, one at a time, and tell me which tests catch each.' },
      { who: 'ai', t: '', code: '1. <= back to <           caught by test_touching\n2. remove sorted()        caught by test_unsorted, property test\n3. max(...) → e           caught by test_inside\n4. out[-1][1] → out[0][1] caught by property test\n5. skip first interval    caught by 6 tests' },
      { who: 'note', t: __(48) }
    ],
    takeaway: __(49)
  };
  const al = stage('algorithms');
  al.checklist.push(['ds-pick', __(50)],
    ['sortwhy', __(51)], ['windowed', __(52)],
    ['dij', __(53)], ['tddalgo', __(54)]);
  al.quiz.push({ id: 'q4', q: __(55), opts: [__(56), __(57), __(58), __(59)], a: 1, why: __(60) },
    { id: 'q5', q: __(61), opts: [__(62), __(63), __(64), __(65)], a: 2, why: __(66) },
    { id: 'q6', q: __(67), opts: [__(68), __(69), __(70), __(71)], a: 1, why: __(72) });

  // ------------------------------------------------------------ delivery ecosystem
  put('quality', 'delivery', { id: 'branches', title: __(73), demo: 'branchFlow', body: `${__(74)}` });
  lab('quality/branches', 'build', __(75),
    [__(76), __(77), __(78)],
    `Create a branch named for this change: [one-line change]. Make the change with a test. Open a pull request whose description has these sections: What, Why, How tested, Risk, Not done. Keep the diff under 100 lines. Do not merge it.`,
    __(79));
  put('quality', 'branches', { id: 'envs', title: __(80), demo: 'vEnvs', body: `${__(81)}` });
  lab('quality/envs', 'build', __(82),
    [__(83), __(84), __(85)],
    `Make this project start locally with one command (\`make dev\` or \`docker compose up\`). It must start the app and a [Postgres] database, run migrations, and load seed data with at least three realistic users. All configuration comes from environment variables with safe defaults in .env.example. No real secrets anywhere. Add a "Run it locally" section to the README with that one command. Then tell me anything that still requires a manual step.`,
    __(86));
  put('quality', 'envs', { id: 'deploys', title: __(87), demo: 'deployViz', body: `${__(88)}` });
  lab('quality/deploys', 'adversary', __(89),
    [__(90), __(91), __(92)],
    `I need to rename the column users.fullname to users.display_name in a Postgres database with live traffic and rolling deploys. Give me the expand-and-contract plan as separate deploys. For each step: the migration, the code change, what happens if we stop after this step, and how to roll it back. Then tell me which step is the dangerous one.`,
    __(93));
  put('quality', 'deploys', { id: 'platform', title: __(94), demo: 'vIac', body: `${__(95)}` });
  lab('quality/platform', 'build', __(96),
    [__(97), __(98), __(99)],
    `Read-only. Audit this repository's delivery ecosystem. For each item say present, partial or missing, with the file that proves it:
1. One-command local start with seed data
2. Pipeline on every pull request (lint, types, tests, build)
3. Protected main branch (tell me what you can and cannot see)
4. Preview environment per pull request
5. Configuration from environment variables, no secrets in the repo (search for them)
6. A deploy that needs no manual steps
7. A documented, tested rollback
8. Error tracking and at least one alert
9. An instruction file for agents
Then rank the missing items by (damage if absent) ÷ (effort to add).`,
    __(100));
  S['quality/platform'] = {
    mode: __(101), title: __(102),
    goal: __(103),
    turns: [
      { who: 'you', t: 'Plan only, no changes yet. I want: one-command local start with Postgres, a pipeline on every pull request, a preview per pull request, and deploy to production on merge to main. I\'m on GitHub and Render. List the files you would add and what I must do by hand.' },
      { who: 'ai', t: '', code: 'I will add:\n  Dockerfile, compose.yaml, .env.example\n  .github/workflows/ci.yml   (lint, types, test, build)\n  render.yaml                (web service, database, previews on)\n  AGENTS.md, RUNBOOK.md\nYou must do by hand:\n  1. connect the repository in Render\n  2. set production secrets in Render (I must not see them)\n  3. enable branch protection on main' },
      { who: 'note', t: __(104) },
      { who: 'you', t: 'Go, on a branch called chore/ecosystem. One commit per file group.' },
      { who: 'run', t: '', code: '$ docker compose up\n db   | ready to accept connections\n app  | migrations applied (4)\n app  | seeded 3 users\n app  | listening on :8000' },
      { who: 'you', t: 'Local works from a fresh clone. I opened the pull request. Pipeline is green and Render posted a preview link. Now I\'m going to break a test on this branch to see the pipeline stop me.' },
      { who: 'run', t: '', code: '✗ ci / test   FAILED tests/test_signup.py::test_duplicate_email\n  Merge blocked: 1 required check failing' },
      { who: 'you', t: 'Good. Reverted. Merged. Production deployed from main in four minutes. Last thing: write the rollback steps into RUNBOOK.md, then I\'ll do them once for real.' },
      { who: 'ai', t: 'Added. Rollback is "Render → service → Deploys → previous deploy → Rollback", about 40 seconds. Note: it does not undo database migrations. Migration 4 is additive, so the previous version runs fine against it.' },
      { who: 'note', t: __(105) }
    ],
    takeaway: __(106)
  };
  const q = stage('quality');
  q.checklist.push(['branchpr', __(107)], ['envs4', __(108)],
    ['rollout', __(109)], ['iac1', __(110)], ['rollback', __(111)]);
  q.quiz.push({ id: 'q5', q: __(112), opts: [__(113), __(114), __(115), __(116)], a: 1, why: __(117) },
    { id: 'q6', q: __(118), opts: [__(119), __(120), __(121), __(122)], a: 2, why: __(123) },
    { id: 'q7', q: __(124), opts: [__(125), __(126), __(127), __(128)], a: 1, why: __(129) });

  // ------------------------------------------------------------ glossary
  [[__(130), __(131), 'orientation'],
    [__(132), __(133), 'algorithms'],
    [__(134), __(135), 'algorithms'],
    [__(136), __(137), 'algorithms'],
    [__(138), __(139), 'algorithms'],
    [__(140), __(141), 'algorithms'],
    [__(142), __(143), 'algorithms'],
    [__(144), __(145), 'algorithms'],
    [__(146), __(147), 'algorithms'],
    [__(148), __(149), 'quality'],
    [__(150), __(151), 'quality'],
    [__(152), __(153), 'quality'],
    [__(154), __(155), 'quality'],
    [__(156), __(157), 'quality'],
    [__(158), __(159), 'quality'],
    [__(160), __(161), 'quality'],
    [__(162), __(163), 'quality'],
    [__(164), __(165), 'quality']
  ].forEach(g => { if (!G.some(x => x[0].toLowerCase() === g[0].toLowerCase())) G.push(g); });
  { const K = x => ((x.match(/（([^）]+)）/) || [0, x])[1]).toLowerCase(); G.sort((a, b) => K(a[0]).localeCompare(K(b[0]))); }
})();

}
