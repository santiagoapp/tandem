// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-content.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// All teaching content. Ids of stages, checklist items and quiz questions are storage keys:
// keep them stable when editing, or saved progress will no longer match.
(function () {
  const bars = rows => `<div class="bigo">${rows.map(r => `<div class="r"><b style="font-family:var(--body);font-size:13.5px">${r[0]}</b><div class="tr"><i style="width:${r[1]}%;${r[2] ? 'background:var(--bad)' : ''}"></i></div><span>${r[1]}${__(0)}${r[3]}</span></div>`).join('')}</div>`;

  const overview = {
    facts: [
      ['≈65%', __(1), __(2)],
      ['19%', __(3), __(4)],
      ['+15.8%', __(5), 'US Bureau of Labor Statistics'],
      ['50 vs 67', __(6), __(7)],
      [__(8), __(9), __(10)]
    ],
    marketNote: `${__(11)}`,
    skills: [
      [__(12), __(13)],
      [__(14), __(15)],
      [__(16), __(17)],
      [__(18), __(19)],
      [__(20), __(21)],
      [__(22), __(23)]
    ],
    rules: [
      [__(24), __(25)],
      [__(26), __(27)],
      [__(28), __(29)],
      [__(30), __(31)],
      [__(32), __(33)],
      [__(34), __(35)]
    ],
    patterns: `${__(42)}${bars([
      [__(36), 86, 0, 2], [__(37), 68, 0, 3], [__(38), 65, 0, 7],
      [__(39), 39, 1, 4], [__(40), 35, 1, 4], [__(41), 24, 1, 4]])}${__(43)}`,
    modes: [
      ['coach', __(44), __(45), __(46)],
      ['spar', __(47), __(48), __(49)],
      ['build', __(50), __(51), __(52)],
      ['adversary', __(53), __(54), __(55)]
    ],
    start: [
      [__(56), __(57)],
      [__(58), __(59)],
      [__(60), __(61)]
    ],
    shift: [
      [__(62), __(63), __(64)],
      [__(65), __(66), __(67)],
      [__(68), __(69), __(70)],
      [__(71), __(72), __(73)],
      [__(74), __(75), __(76)],
      [__(77), __(78), __(79)],
      [__(80), __(81), __(82)],
      [__(83), __(84), __(85)],
      [__(86), __(87), __(88)],
      [__(89), __(90), __(91)],
      [__(92), __(93), __(94)],
      [__(95), __(96), __(97)]
    ],
    limits: `${__(98)}`
  };

  const stages = [
    // ------------------------------------------------------------------ S0
    {
      id: 'orientation', line: 'start', lineName: __(99), title: __(100), short: __(101),
      tagline: __(102),
      time: __(103), ai: __(104),
      why: `${__(105)}`,
      lessons: [
        { id: 'illusion', title: __(106), demo: 'spacing', body: `${__(107)}` },
        { id: 'ai-learning', title: __(108), body: `${__(109)}${overview.patterns}${__(110)}` },
        { id: 'protocol', title: __(111), demo: 'modePicker', body: `${__(112)}` },
        { id: 'tools', title: __(113), body: `${__(114)}` }
      ],
      aiDo: [__(115), __(116), __(117)],
      aiDont: [__(118), __(119), __(120)],
      project: { title: __(121), brief: __(122), items: [__(123), __(124), __(125), __(126), __(127), __(128)] },
      exit: __(129),
      checklist: [['schedule', __(130)], ['deck', __(131)], ['tutor', __(132)], ['wronglog', __(133)], ['shell', __(134)], ['agent0', __(135)], ['git0', __(136)]],
      quiz: [
        { id: 'q1', q: __(137), opts: [__(138), __(139), __(140), __(141)], a: 1, why: __(142) },
        { id: 'q2', q: __(143), opts: [__(144), __(145), __(146), __(147)], a: 2, why: __(148) },
        { id: 'q3', q: __(149), opts: [__(150), __(151), __(152), __(153)], a: 1, why: __(154) }
      ],
      resources: [
        ['The Missing Semester of Your CS Education', 'MIT', 'https://missing.csail.mit.edu/', __(155), __(156)],
        ['How AI assistance impacts the formation of coding skills', 'Anthropic', 'https://www.anthropic.com/research/AI-assistance-coding-skills', __(157), __(158)],
        ['Which study strategies make the grade?', 'Association for Psychological Science', 'https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html', __(159), __(160)],
        ['Earning judgment', 'Addy Osmani', 'https://addyosmani.com/blog/earning-judgment/', __(161), __(162)]
      ]
    },
    // ------------------------------------------------------------------ S1
    {
      id: 'foundations', line: 'core', lineName: __(163), title: __(164), short: __(165),
      tagline: __(166),
      time: __(167), ai: __(168),
      why: `${__(169)}`,
      lessons: [
        { id: 'language', title: __(170), body: `${__(171)}` },
        { id: 'reading', title: __(172), body: `${__(173)}` },
        { id: 'memory', title: __(174), demo: 'callstack', body: `${__(175)}` },
        { id: 'debugging', title: __(176), demo: 'bisect', body: `${__(177)}` },
        { id: 'git', title: __(178), demo: 'gitGraph', body: `${__(179)}` },
        { id: 'tests1', title: __(180), body: `${__(181)}` }
      ],
      aiDo: [__(182), __(183), __(184)],
      aiDont: [__(185), __(186), __(187)],
      project: { title: __(188), brief: __(189), items: [__(190), __(191), __(192), __(193), __(194)] },
      exit: __(195),
      checklist: [['predict', __(196)], ['trace', __(197)], ['read', __(198)], ['alias', __(199)], ['debugger', __(200)], ['bisect', __(201)], ['tests', __(202)], ['cli', __(203)]],
      quiz: [
        { id: 'q1', q: __(204), opts: [__(205), __(206), __(207), __(208)], a: 1, why: __(209) },
        { id: 'q2', q: __(210), opts: [__(211), __(212), __(213), __(214)], a: 1, why: __(215) },
        { id: 'q4', q: __(216), opts: [__(217), __(218), __(219), __(220)], a: 1, why: __(221) },
        { id: 'q3', q: __(222), opts: [__(223), __(224), __(225), __(226)], a: 2, why: __(227) }
      ],
      resources: [
        ['CS50x', 'Harvard', 'https://cs50.harvard.edu/x/', __(228), __(229)],
        ['Teach Yourself Computer Science', __(230), 'https://teachyourselfcs.com/', __(231), __(232)],
        ['Open Source Society University', 'OSSU', 'https://github.com/ossu/computer-science', __(233), __(234)],
        ['Computer Systems: A Programmer\'s Perspective', __(235), 'https://csapp.cs.cmu.edu/', __(236), __(237)],
        ['Python Tutor', 'Philip Guo', 'https://pythontutor.com/', __(238), __(239)]
      ]
    },
    // ------------------------------------------------------------------ S2
    {
      id: 'algorithms', line: 'core', lineName: __(240), title: __(241), short: __(242),
      tagline: __(243),
      time: __(244), ai: __(245),
      why: `${__(246)}`,
      lessons: [
        { id: 'bigo', title: __(247), demo: 'bigO', body: `${__(248)}` },
        { id: 'hash', title: __(249), demo: 'hashing', body: `${__(250)}` },
        { id: 'search', title: __(251), demo: 'searchRace', body: `${__(252)}` },
        { id: 'graphs', title: __(253), demo: 'graphWalk', body: `${__(254)}` },
        { id: 'patterns', title: __(255), body: `${__(256)}` }
      ],
      aiDo: [__(257), __(258), __(259)],
      aiDont: [__(260), __(261), __(262)],
      project: { title: __(263), brief: __(264), items: [__(265), __(266), __(267), __(268), __(269)] },
      exit: __(270),
      checklist: [['readbigo', __(271)], ['n2', __(272)], ['choose', __(273)], ['bs', __(274)], ['bfsdfs', __(275)], ['memo', __(276)], ['lib', __(277)], ['hundred', __(278)]],
      quiz: [
        { id: 'q1', q: __(279), opts: [__(280), __(281), __(282), __(283)], a: 1, why: __(284) },
        { id: 'q2', q: __(285), opts: [__(286), __(287), __(288), __(289)], a: 1, why: __(290) },
        { id: 'q3', q: __(291), opts: [__(292), __(293), __(294), __(295)], a: 1, why: __(296) }
      ],
      resources: [
        ['Big O', 'Sam Rose', 'https://samwho.dev/big-o', __(297), __(298)],
        ['The Algorithm Design Manual', 'Steven Skiena', 'https://www.algorist.com/', __(299), __(300)],
        ['Data structure visualizations', 'David Galles, USF', 'https://www.cs.usfca.edu/~galles/visualization/java/visualization.html', __(301), __(302)],
        ['B-trees and database indexes', 'PlanetScale', 'https://planetscale.com/blog/btrees-and-database-indexes', __(303), __(304)],
        ['NeetCode roadmap', 'NeetCode', 'https://neetcode.io/roadmap', __(305), __(306)]
      ]
    },
    // ------------------------------------------------------------------ S3
    {
      id: 'building', line: 'build', lineName: __(307), title: __(308), short: __(309),
      tagline: __(310),
      time: __(311), ai: __(312),
      why: `${__(313)}`,
      lessons: [
        { id: 'web', title: __(314), demo: 'requestTrip', body: `${__(315)}` },
        { id: 'api', title: __(316), body: `${__(317)}` },
        { id: 'data', title: __(318), demo: 'indexScan', body: `${__(319)}` },
        { id: 'concurrency', title: __(320), body: `${__(321)}` },
        { id: 'ship', title: __(322), body: `${__(323)}` },
        { id: 'frontend', title: __(324), body: `${__(325)}` },
        { id: 'slices', title: __(326), demo: 'specLoop', body: `${__(327)}` },
        { id: 'user1', title: __(328), body: `${__(329)}` }
      ],
      aiDo: [__(330), __(331), __(332)],
      aiDont: [__(333), __(334), __(335)],
      project: { title: __(336), brief: __(337), items: [__(338), __(339), __(340), __(341), __(342), __(343)] },
      exit: __(344),
      checklist: [['trip', __(345)], ['status', __(346)], ['auth', __(347)], ['schema', __(348)], ['txn', __(349)], ['index', __(350)], ['ci', __(351)], ['slice', __(352)], ['ui5', __(353)], ['race', __(354)], ['deployed', __(355)], ['interview', __(356)], ['a11y', __(357)]],
      quiz: [
        { id: 'q1', q: __(358), opts: [__(359), __(360), __(361), __(362)], a: 1, why: __(363) },
        { id: 'q2', q: __(364), opts: [__(365), __(366), __(367), __(368)], a: 1, why: __(369) },
        { id: 'q4', q: __(370), opts: [__(371), __(372), __(373), __(374)], a: 1, why: __(375) },
        { id: 'q5', q: __(376), opts: [__(377), __(378), __(379), __(380)], a: 1, why: __(381) },
        { id: 'q6', q: __(382), opts: [__(383), __(384), __(385), __(386)], a: 1, why: __(387) },
        { id: 'q3', q: __(388), opts: [__(389), __(390), __(391), __(392)], a: 2, why: __(393) }
      ],
      resources: [
        ['Designing Data-Intensive Applications, 2nd edition', __(394), 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', __(395), __(396)],
        ['Use The Index, Luke', 'Markus Winand', 'https://use-the-index-luke.com/', __(397), __(398)],
        ['MDN: HTTP', 'Mozilla', 'https://developer.mozilla.org/en-US/docs/Web/HTTP', __(399), __(400)],
        ['The Mom Test', 'Rob Fitzpatrick', 'https://www.momtestbook.com/', __(401), __(402)],
        ['10 usability heuristics', 'Nielsen Norman Group', 'https://www.nngroup.com/articles/ten-usability-heuristics/', __(403), __(404)],
        ['Web Vitals', 'web.dev', 'https://web.dev/articles/vitals', __(405), __(406)]
      ]
    },
    // ------------------------------------------------------------------ S4
    {
      id: 'architecture', line: 'build', lineName: __(407), title: __(408), short: __(409),
      tagline: __(410),
      time: __(411), ai: __(412),
      why: `${__(413)}`,
      lessons: [
        { id: 'modules', title: __(414), body: `${__(415)}` },
        { id: 'styles', title: __(416), demo: 'archStyles', body: `${__(417)}` },
        { id: 'scale', title: __(418), demo: 'scaleUp', body: `${__(419)}` },
        { id: 'failure', title: __(420), body: `${__(421)}` },
        { id: 'agentready', title: __(422), demo: 'parallel', body: `${__(423)}` },
        { id: 'adr', title: __(424), body: `${__(425)}` }
      ],
      aiDo: [__(426), __(427), __(428)],
      aiDont: [__(429), __(430), __(431)],
      project: { title: __(432), brief: __(433), items: [__(434), __(435), __(436), __(437), __(438)] },
      exit: __(439),
      checklist: [['deep', __(440)], ['mm', __(441)], ['hex', __(442)], ['bottleneck', __(443)], ['stale', __(444)], ['retry', __(445)], ['idem', __(446)], ['adr', __(447)], ['onecmd', __(448)], ['paper', __(449)]],
      quiz: [
        { id: 'q1', q: __(450), opts: [__(451), __(452), __(453), __(454)], a: 1, why: __(455) },
        { id: 'q2', q: __(456), opts: [__(457), __(458), __(459), __(460)], a: 1, why: __(461) },
        { id: 'q4', q: __(462), opts: [__(463), __(464), __(465), __(466)], a: 1, why: __(467) },
        { id: 'q3', q: __(468), opts: [__(469), __(470), __(471), __(472)], a: 1, why: __(473) }
      ],
      resources: [
        ['A Philosophy of Software Design', 'John Ousterhout', 'https://web.stanford.edu/~ouster/cgi-bin/aposd.php', __(474), __(475)],
        ['A Philosophy of Software Design vs Clean Code', __(476), 'https://github.com/johnousterhout/aposd-vs-clean-code', __(477), __(478)],
        ['MonolithFirst', 'Martin Fowler', 'https://martinfowler.com/bliki/MonolithFirst.html', __(479), __(480)],
        ['Deconstructing the monolith', 'Shopify Engineering', 'https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity', __(481), __(482)],
        ['Designing Data-Intensive Applications, 2nd edition', __(483), 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', __(484), __(485)],
        ['The System Design Primer', 'Donne Martin', 'https://github.com/donnemartin/system-design-primer', __(486), __(487)],
        ['Timeouts, retries and backoff with jitter', 'AWS Builders\' Library', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/', __(488), __(489)],
        ['The C4 model', 'Simon Brown', 'https://c4model.com/', __(490), __(491)]
      ]
    },
    // ------------------------------------------------------------------ S5
    {
      id: 'quality', line: 'build', lineName: __(492), title: __(493), short: __(494),
      tagline: __(495),
      time: __(496), ai: __(497),
      why: `${__(498)}`,
      lessons: [
        { id: 'testing', title: __(499), body: `${__(500)}` },
        { id: 'delivery', title: __(501), demo: 'pipeline', body: `${__(502)}` },
        { id: 'review', title: __(503), body: `${__(504)}` },
        { id: 'gaming', title: __(505), body: `${__(506)}` },
        { id: 'agentsci', title: __(507), demo: 'riskTier', body: `${__(508)}` },
        { id: 'security', title: __(509), body: `${__(510)}` },
        { id: 'observe', title: __(511), body: `${__(512)}` }
      ],
      aiDo: [__(513), __(514), __(515)],
      aiDont: [__(516), __(517), __(518)],
      project: { title: __(519), brief: __(520), items: [__(521), __(522), __(523), __(524), __(525), __(526)] },
      exit: __(527),
      checklist: [['pyramid', __(528)], ['mutation', __(529)], ['dora', __(530)], ['small', __(531)], ['tier', __(532)], ['aireview', __(533)], ['gamed', __(534)], ['dep', __(535)], ['owasp', __(536)], ['slo', __(537)], ['pm', __(538)]],
      quiz: [
        { id: 'q1', q: __(539), opts: [__(540), __(541), __(542), __(543)], a: 1, why: __(544) },
        { id: 'q2', q: __(545), opts: [__(546), __(547), __(548), __(549)], a: 1, why: __(550) },
        { id: 'q4', q: __(551), opts: [__(552), __(553), __(554), __(555)], a: 1, why: __(556) },
        { id: 'q3', q: __(557), opts: [__(558), __(559), __(560), __(561)], a: 1, why: __(562) }
      ],
      resources: [
        ['DORA metrics guide', 'DORA', 'https://dora.dev/guides/dora-metrics/', __(563), __(564)],
        ['State of AI-assisted Software Development 2025', 'DORA', 'https://dora.dev/dora-report-2025/', __(565), __(566)],
        ['The Practical Test Pyramid', 'Ham Vocke, martinfowler.com', 'https://martinfowler.com/articles/practical-test-pyramid.html', __(567), __(568)],
        ['How to do a code review', 'Google Engineering Practices', 'https://google.github.io/eng-practices/review/', __(569), __(570)],
        ['OWASP Top 10:2025', 'OWASP', 'https://top10.owasp.org/2025/0x00_2025-Introduction', __(571), __(572)],
        ['Site Reliability Engineering', 'Google', 'https://sre.google/sre-book/service-level-objectives/', __(573), __(574)],
        ['Technology Radar: techniques', 'Thoughtworks', 'https://www.thoughtworks.com/en-us/radar/techniques', __(575), __(576)]
      ]
    },
    // ------------------------------------------------------------------ SEC
    {
      id: 'security', line: 'sec', lineName: __(577), title: __(578), short: __(579),
      tagline: __(580),
      time: __(581), ai: __(582),
      why: `${__(583)}`,
      lessons: [
        { id: 'breach', title: __(584), demo: 'layers', body: `${__(585)}` },
        { id: 'threat', title: __(586), body: `${__(587)}` },
        { id: 'identity', title: __(588), demo: 'idor', body: `${__(589)}` },
        { id: 'input', title: __(590), demo: 'sqli', body: `${__(591)}` },
        { id: 'supply', title: __(592), demo: 'supplyChain', body: `${__(593)}` },
        { id: 'aicode', title: __(594), body: `${__(595)}` },
        { id: 'agentsec', title: __(596), body: `${__(597)}` },
        { id: 'ahead', title: __(598), body: `${__(599)}` }
      ],
      aiDo: [__(600), __(601), __(602)],
      aiDont: [__(603), __(604), __(605)],
      project: { title: __(606), brief: __(607), items: [__(608), __(609), __(610), __(611), __(612), __(613)] },
      exit: __(614),
      checklist: [['principles', __(615)], ['tm', __(616)], ['authn', __(617)], ['authz', __(618)], ['inj', __(619)], ['ssrf', __(620)], ['deps', __(621)], ['verify', __(622)], ['sandbox', __(623)], ['ir', __(624)], ['labs', __(625)]],
      quiz: [
        { id: 'q1', q: __(626), opts: [__(627), __(628), __(629), __(630)], a: 1, why: __(631) },
        { id: 'q2', q: __(632), opts: [__(633), __(634), __(635), __(636)], a: 1, why: __(637) },
        { id: 'q3', q: __(638), opts: [__(639), __(640), __(641), __(642)], a: 1, why: __(643) },
        { id: 'q5', q: __(644), opts: [__(645), __(646), __(647), __(648)], a: 1, why: __(649) },
        { id: 'q4', q: __(650), opts: [__(651), __(652), __(653), __(654)], a: 1, why: __(655) }
      ],
      resources: [
        ['Web Security Academy', 'PortSwigger', 'https://portswigger.net/web-security', __(656), __(657)],
        ['OWASP Juice Shop', 'OWASP', 'https://owasp.org/www-project-juice-shop/', __(658), __(659)],
        ['OWASP Top 10:2025', 'OWASP', 'https://top10.owasp.org/2025/0x00_2025-Introduction', __(660), __(661)],
        ['OWASP Cheat Sheet Series', 'OWASP', 'https://cheatsheetseries.owasp.org/', __(662), __(663)],
        ['Application Security Verification Standard', 'OWASP', 'https://owasp.org/www-project-application-security-verification-standard/', __(664), __(665)],
        ['Secure by Design', 'CISA', 'https://www.cisa.gov/securebydesign', __(666), __(667)],
        ['Known Exploited Vulnerabilities Catalog', 'CISA', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', __(668), __(669)],
        ['Threat Modeling Manifesto', __(670), 'https://www.threatmodelingmanifesto.org/', __(671), __(672)],
        ['OWASP Top 10 for LLM applications', 'OWASP GenAI Security Project', 'https://genai.owasp.org/top-10-for-llm-applications-2026/', __(673), __(674)],
        ['SLSA', 'Open Source Security Foundation', 'https://slsa.dev/', __(675), __(676)]
      ]
    },
    // ------------------------------------------------------------------ S6
    {
      id: 'ai', line: 'ai', lineName: __(677), title: __(678), short: __(679),
      tagline: __(680),
      time: __(681), ai: __(682),
      why: `${__(683)}`,
      lessons: [
        { id: 'llm', title: __(684), demo: 'tokens', body: `${__(685)}` },
        { id: 'agentic', title: __(686), demo: 'agentLoop', body: `${__(687)}` },
        { id: 'context', title: __(688), demo: 'contextBudget', body: `${__(689)}` },
        { id: 'patterns', title: __(690), body: `${__(691)}` },
        { id: 'cost', title: __(692), demo: 'routing', body: `${__(693)}` },
        { id: 'rag', title: __(694), demo: 'ragFlow', body: `${__(695)}` },
        { id: 'evals', title: __(696), demo: 'evalLab', body: `${__(697)}` },
        { id: 'aisec', title: __(698), demo: 'trifecta', body: `${__(699)}` },
        { id: 'judgment', title: __(700), body: `${__(701)}` }
      ],
      aiDo: [__(702), __(703), __(704)],
      aiDont: [__(705), __(706), __(707)],
      project: { title: __(708), brief: __(709), items: [__(710), __(711), __(712), __(713), __(714), __(715)] },
      exit: __(716),
      checklist: [['model', __(717)], ['three', __(718)], ['agentsmd', __(719)], ['plan', __(720)], ['ctx', __(721)], ['route', __(722)], ['wf', __(723)], ['tool', __(724)], ['rag', __(725)], ['evals', __(726)], ['trifecta', __(727)], ['cost', __(728)]],
      quiz: [
        { id: 'q1', q: __(729), opts: [__(730), __(731), __(732), __(733)], a: 1, why: __(734) },
        { id: 'q2', q: __(735), opts: [__(736), __(737), __(738), __(739)], a: 2, why: __(740) },
        { id: 'q3', q: __(741), opts: [__(742), __(743), __(744), __(745)], a: 1, why: __(746) },
        { id: 'q5', q: __(747), opts: [__(748), __(749), __(750), __(751)], a: 1, why: __(752) },
        { id: 'q6', q: __(753), opts: [__(754), __(755), __(756), __(757)], a: 1, why: __(758) },
        { id: 'q4', q: __(759), opts: [__(760), __(761), __(762), __(763)], a: 1, why: __(764) }
      ],
      resources: [
        ['Building effective agents', 'Anthropic', 'https://www.anthropic.com/engineering/building-effective-agents', __(765), __(766)],
        ['Effective context engineering for AI agents', 'Anthropic', 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', __(767), __(768)],
        ['Claude Code best practices', 'Anthropic', 'https://code.claude.com/docs/en/best-practices', __(769), __(770)],
        ['Agentic engineering patterns', 'Simon Willison', 'https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/', __(771), __(772)],
        ['LLM evals FAQ', __(773), 'https://hamel.dev/blog/posts/evals-faq/', __(774), __(775)],
        ['The lethal trifecta', 'Simon Willison', 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/', __(776), __(777)],
        ['OWASP Top 10 for LLM applications', 'OWASP GenAI Security Project', 'https://genai.owasp.org/top-10-for-llm-applications-2026/', __(778), __(779)],
        ['Neural networks', '3Blue1Brown', 'https://www.3blue1brown.com/topics/neural-networks', __(780), __(781)],
        ['AI Engineering', 'Chip Huyen', 'https://huyenchip.com/books/', __(782), __(783)],
        ['AGENTS.md', __(784), 'https://agents.md/', __(785), __(786)]
      ]
    },
    // ------------------------------------------------------------------ S7
    {
      id: 'product', line: 'product', lineName: __(787), title: __(788), short: __(789),
      tagline: __(790),
      time: __(791), ai: __(792),
      why: `${__(793)}`,
      lessons: [
        { id: 'loop', title: __(794), body: `${__(795)}` },
        { id: 'discovery', title: __(796), body: `${__(797)}` },
        { id: 'define', title: __(798), demo: 'rice', body: `${__(799)}` },
        { id: 'aiux', title: __(800), body: `${__(801)}` },
        { id: 'measure', title: __(802), demo: 'retention', body: `${__(803)}` },
        { id: 'business', title: __(804), demo: 'unitEcon', body: `${__(805)}` },
        { id: 'communicate', title: __(806), body: `${__(807)}` }
      ],
      aiDo: [__(808), __(809), __(810)],
      aiDont: [__(811), __(812), __(813)],
      project: { title: __(814), brief: __(815), items: [__(816), __(817), __(818), __(819), __(820), __(821)] },
      exit: __(822),
      checklist: [['why', __(823)], ['interviews', __(824)], ['risks', __(825)], ['ost', __(826)], ['spec', __(827)], ['metric', __(828)], ['aiux', __(829)], ['cohort', __(830)], ['margin', __(831)], ['doc', __(832)]],
      quiz: [
        { id: 'q1', q: __(833), opts: [__(834), __(835), __(836), __(837)], a: 1, why: __(838) },
        { id: 'q2', q: __(839), opts: [__(840), __(841), __(842), __(843)], a: 1, why: __(844) },
        { id: 'q4', q: __(845), opts: [__(846), __(847), __(848), __(849)], a: 1, why: __(850) },
        { id: 'q3', q: __(851), opts: [__(852), __(853), __(854), __(855)], a: 0, why: __(856) }
      ],
      resources: [
        ['The product-minded software engineer', 'Gergely Orosz', 'https://blog.pragmaticengineer.com/the-product-minded-engineer/', __(857), __(858)],
        ['The four big risks', 'Marty Cagan, SVPG', 'https://www.svpg.com/four-big-risks/', __(859), __(860)],
        ['Opportunity solution trees', 'Teresa Torres', 'https://www.producttalk.org/opportunity-solution-trees/', __(861), __(862)],
        ['The Mom Test', 'Rob Fitzpatrick', 'https://www.momtestbook.com/', __(863), __(864)],
        ['Shape Up', 'Ryan Singer, Basecamp', 'https://basecamp.com/shapeup', __(865), __(866)],
        ['16 startup metrics', 'a16z', 'https://a16z.com/16-startup-metrics/', __(867), __(868)],
        ['WCAG overview', 'W3C', 'https://www.w3.org/WAI/standards-guidelines/wcag/', __(869), __(870)]
      ]
    },
    // ------------------------------------------------------------------ S8
    {
      id: 'capstone', line: 'cap', lineName: __(871), title: __(872), short: __(873),
      tagline: __(874),
      time: __(875), ai: __(876),
      why: `${__(877)}`,
      lessons: [
        { id: 'stem', title: __(878), demo: 'tshape', body: `${__(879)}` },
        { id: 'onboard', title: __(880), body: `${__(881)}` },
        { id: 'portfolio', title: __(882), body: `${__(883)}` },
        { id: 'interviews', title: __(884), body: `${__(885)}` },
        { id: 'cadence', title: __(886), body: `${__(887)}` }
      ],
      aiDo: [__(888), __(889), __(890)],
      aiDont: [__(891), __(892), __(893)],
      project: { title: __(894), brief: __(895), items: [__(896), __(897), __(898), __(899), __(900)] },
      exit: __(901),
      checklist: [['stem', __(902)], ['shipped', __(903)], ['depth', __(904)], ['oss', __(905)], ['onboard', __(906)], ['writing', __(907)], ['policy', __(908)], ['live', __(909)], ['weekly', __(910)]],
      quiz: [
        { id: 'q1', q: __(911), opts: [__(912), __(913), __(914), __(915)], a: 1, why: __(916) },
        { id: 'q4', q: __(917), opts: [__(918), __(919), __(920), __(921)], a: 1, why: __(922) },
        { id: 'q3', q: __(923), opts: [__(924), __(925), __(926), __(927)], a: 1, why: __(928) },
        { id: 'q2', q: __(929), opts: [__(930), __(931), __(932), __(933)], a: 1, why: __(934) }
      ],
      resources: [
        ['Learn in public', 'swyx', 'https://swyx.io/learn-in-public', __(935), __(936)],
        ['When AI writes almost all code, what happens to software engineering?', 'The Pragmatic Engineer', 'https://newsletter.pragmaticengineer.com/p/when-ai-writes-almost-all-code-what', __(937), __(938)],
        ['Crafting Interpreters', 'Robert Nystrom', 'https://craftinginterpreters.com/', __(939), __(940)],
        ['State of talent report 2026', 'SignalFire', 'https://www.signalfire.com/blog/signalfire-state-of-talent-report-2026', __(941), __(942)],
        ['Canaries in the coal mine, 2026 update', 'Stanford Digital Economy Lab', 'https://digitaleconomy.stanford.edu/news/canariesaug26/', __(943), __(944)]
      ]
    }
  ];

  window.PATH = { overview, stages };
})();

}
