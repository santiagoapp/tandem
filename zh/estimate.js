// Estimating a project under the cycle: time, cost and assets from a count of slices by risk tier.
// All per-stage figures are planning assumptions, stated on the page, and meant to be replaced by a team's own measurements.
(function () {
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STG = ['规格', '计划', '契约', '构建', '关卡', 'AI 评审', '人工评审', '发布', '观测', '决策'];
  const ROLE = { O: '结果负责人', B: '构建者', V: '验证者', S: '管家' };

  // Per tier, per stage: minutes of machine time, minutes of attention by role, minutes waiting for a person (working hours).
  // [machine, {role: minutes}, wait]
  const T = [
    { name: '0 级', label: '例行', eg: '一页内部文档', model: 1, dec: 0,
      st: [[1, { B: 5 }, 0], [0, {}, 0], [0, {}, 0], [5, {}, 0], [5, {}, 0], [0, {}, 0], [0, { V: 2 }, 0], [2, {}, 0], [0, {}, 0], [0, {}, 0]] },
    { name: '1 级', label: '普通', eg: '发票列表上的一个新筛选条件', model: 8, dec: 0.5,
      st: [[2, { O: 10, B: 25 }, 0], [3, { B: 5 }, 0], [5, { V: 15 }, 20], [20, {}, 0], [8, {}, 0], [5, { V: 10 }, 0], [0, { V: 20 }, 120], [15, { B: 5 }, 0], [0, {}, 0], [0, { O: 5, B: 5 }, 0]] },
    { name: '2 级', label: '敏感', eg: '提高已验证企业的每日提现限额', model: 30, dec: 1.5,
      st: [[3, { O: 20, B: 60, V: 10 }, 0], [5, { B: 10, S: 5 }, 30], [8, { V: 45 }, 60], [40, {}, 0], [12, {}, 0], [10, { V: 20, B: 5 }, 0], [0, { V: 90 }, 240], [180, { B: 10, S: 5 }, 0], [0, {}, 0], [0, { O: 10, B: 10 }, 0]] },
    { name: '3 级', label: '不可逆', eg: '区块链上付款合约的一个新版本', model: 120, dec: 3,
      st: [[5, { O: 60, B: 150, V: 30 }, 0], [10, { B: 30, S: 30 }, 120], [15, { V: 120 }, 240], [90, {}, 0], [20, {}, 0], [20, { V: 45, B: 15 }, 0], [0, { V: 240, B: 240 }, 480], [240, { B: 60, S: 60 }, 480], [0, {}, 0], [0, { O: 30, B: 30 }, 0]] }
  ];
  // Why each stage costs what it does. Shown on the page so a manager can disagree with a specific line.
  const WHY = [
    ['规格', '由人来写；代理只攻击草稿。真实构建实验发现，正是这个阶段决定结果，所以这里不是省时间的地方。', '假设。没有找到关于为代理写规格所花时间的已发表测量。这是最不确定的一行。'],
    ['计划', '协调代理阅读代码并切分工作。人阅读一份两分钟的计划。敏感工作要等管家查看新的访问权限或依赖。', '假设'],
    ['契约', '代理几分钟内起草测试。人必须逐条阅读，因为测试就是“完成”的定义。等待的是这个人有空。', '假设'],
    ['构建', '一到三个任务包，每个的大小约相当于熟练人员一小时的工作，代理几分钟就能完成。共享文件时一个接一个地运行。', '实测：一个编码代理在 issue 大小的任务上用时中位数为 13 分钟，较慢的四分之一处为 18 分钟（AIDev，2025）'],
    ['关卡', '在一台干净的机器上完整运行一次流水线，敏感工作再加安全扫描。', '实测：一次流水线运行的中位数约为 2 分钟，一项已发布的变更约需 5 次运行（CircleCI，2026）'],
    ['AI 评审', '第二个模型的冷评审需要几分钟。人阅读发现的问题并逐一答复。', '假设'],
    ['人工评审', '人认真阅读时每小时最多约 400 行改动，一小时后注意力下降。敏感任务包上限为 200 行，这样一次坐下来就能读完。等待的是评审者的队列，它通常是最大的单个数字。', '阅读速度：SmartBear 和 Cisco，2006，从未被重复验证。等待：实测，见下面的比较'],
    ['发布', '分阶段：预览、一小部分流量，然后所有人，各步之间留出观察时间。不可逆的工作再加一次演练。', '假设。大公司公布的浸泡期从几小时到几天；小产品可以更快'],
    ['观测', '持续且自动。它的成本体现在每周的固定开销和工具那一行，而不是按变更计。', '设计如此'],
    ['决策', '简短地看一下指标和发现的问题。', '假设']
  ];
  const BENCH = [
    ['等待评审者', '普通切片 2 小时，敏感切片 4 小时', '一个典型的 pull request 在一小时内被接手。代理编写的要等得久得多：较慢的四分之一处为 17.6 小时，而无辅助的工作为 3.4 小时。', 'LinearB，2026，810 万个 pull request'],
    ['第二轮', '20% 的切片', '在中位数团队，8% 到 16% 的变更失败或需要返工。代理编写的 pull request 只有三分之一到五分之四最终被合并。', 'DORA，2025；LinearB，2026；AIDev，2025'],
    ['代理构建时间', '普通切片 20 分钟', '每个 issue 大小的任务中位数为 13 分钟。', 'AIDev，2025'],
    ['评审阅读速度', '一次最多 400 行改动', '每次评审 200 到 400 行、每次不超过一小时，能发现大多数缺陷。', 'SmartBear 和 Cisco，2006'],
    ['从开始到完成', '普通切片约 5 个工作小时', '四分之一的团队在一天之内发布一项变更。中位数在一天到一周之间。', 'DORA，2025'],
    ['模型支出', '普通切片 $8，敏感 $30，不可逆 $120', '使用一个代理时，每位开发者每个活跃日约 $13。多代理配置使用的 token 大约是单个代理的 2 到 7 倍。', 'Anthropic 文档，2025 和 2026'],
    ['一个人时', '$60', '全成本：美国约 $93，西欧 $45 到 $75，拉丁美洲 $40 到 $60。', '根据各国工资统计推算，2025'],
    ['工具', '每月 $1,200', '精简的五人团队每月 $215 到 $295，大量使用代理时 $800 到 $1,600。', '标价，2026 年 12 月'],
    ['一次外部审计', '$40,000 和 15 个工作日', '一次典型的智能合约审计为 $25,000 到 $100,000，2 到 12 周。', '审计公司公布的指南，2026'],
    ['写一份规格的时间', '普通 35 分钟，敏感 90 分钟', '没有找到任何数据。', '']
  ];
  const sum = (t, f) => t.st.reduce((a, s) => a + f(s), 0);
  const att = s => Object.values(s[1]).reduce((a, b) => a + b, 0);
  const per = t => ({ m: sum(t, s => s[0]), a: sum(t, att), w: sum(t, s => s[2]), role: Object.fromEntries(Object.keys(ROLE).map(r => [r, sum(t, s => s[1][r] || 0)])) });
  const dur = m => m >= 2880 ? (Math.round(m / 480 * 2) / 2) + ' 个工作日' : m >= 90 ? (Math.round(m / 30) / 2) + ' h' : Math.round(m) + ' min';
  const money = v => '$' + (v >= 10000 ? Math.round(v / 1000) + 'k' : Math.round(v).toLocaleString('en-US'));

  // ---- one turn of the cycle, by tier
  D.cycleTime = el => {
    let k = 2;
    el.innerHTML = `<div class="hd">周期转一圈，时间花在哪里</div>
      <p class="goal">每项变更上都有三只钟在走：机器在工作、人的注意力，以及等待人的时间。选择一个等级，逐阶段比较它们。</p>
      <div class="ctl wrap">${T.map((t, j) => `<button class="btn" data-k="${j}">${t.name} · ${t.label}</button>`).join('')}</div>
      <p class="legend"><span><i class="lg t1"></i>机器在工作</span><span><i class="lg t2"></i>人的注意力</span><span><i class="lg t3"></i>等待人</span></p>
      <div class="ctime" role="table" aria-label="每个阶段的分钟数"></div><div class="cap" aria-live="polite"></div>`;
    const rows = el.querySelector('.ctime'), cap = el.querySelector('.cap');
    function draw() { const t = T[k], p = per(t), max = Math.max(...t.st.map(s => s[0] + att(s) + s[2]), 1);
      rows.innerHTML = t.st.map((s, j) => { const r = [s[0], att(s), s[2]], who = Object.keys(s[1]).map(x => ROLE[x]).join('、');
        return `<div class="r" role="row"><b>${j + 1} ${STG[j]}</b><span class="tr">${r.map((v, q) => v ? `<i class="t${q + 1}" style="width:${Math.max(1.2, v / max * 100).toFixed(1)}%"></i>` : '').join('')}</span><span class="n"${who ? ` title="${esc(who)}"` : ''}>${j === 8 ? '持续' : r[0] + r[1] + r[2] ? r.map((v, q) => v ? `<em class="t${q + 1}">${dur(v)}</em>` : '').join('') : '不需要'}</span></div>`; }).join('');
      const work = p.m + p.a, all = work + p.w;
      cap.innerHTML = `<b>${esc(t.eg)}</b>机器：<strong>${dur(p.m)}</strong>。人的注意力：<strong>${dur(p.a)}</strong>。等待人：<strong>${dur(p.w)}</strong>。人占工作量的 ${Math.round(p.a / work * 100)}%，人加上等待占经过时间的 ${Math.round((p.a + p.w) / all * 100)}%。
        <span class="evi">按帽子：${Object.keys(ROLE).filter(r => p.role[r]).map(r => `${ROLE[r]} ${dur(p.role[r])}`).join(' · ')}。让代理快一倍只能节省 ${dur(p.m / 2)}，而总共是 ${dur(all)}。这些是规划假设，不是测量结果。<a href="#estimate/s5">查看每个阶段的依据。</a></span>`;
      el.querySelectorAll('[data-k]').forEach((b, j) => { b.classList.toggle('primary', j === k); b.setAttribute('aria-pressed', j === k); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; k = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the estimator
  const PRESETS = [
    ['一项功能', '支付链接：一个两周的赌注', { n0: 4, n1: 9, n2: 4, n3: 0, fresh: false }],
    ['首次发布', '新型银行，直到拥有第一批真实客户', { n0: 25, n1: 60, n2: 30, n3: 2, fresh: true }],
    ['一个内容站点', '帮助页面和一个营销站点', { n0: 12, n1: 14, n2: 1, n3: 0, fresh: true }]
  ];
  // Everything a manager can change. [key, label, min, max, step, default, unit]
  const IN = [
    ['n0', '0 级切片：内部文档', 0, 60, 1, 4, ''], ['n1', '1 级切片：普通功能和修复', 0, 120, 1, 9, ''], ['n2', '2 级切片：登录、资金、个人数据', 0, 60, 1, 4, ''], ['n3', '3 级切片：无法撤销', 0, 8, 1, 0, ''],
    ['people', '小组人数', 1, 5, 1, 3, ''], ['focus', '每人每天的专注小时数', 2, 7, 0.5, 5, ' h'], ['rate', '一个人时的成本', 20, 200, 5, 60, '$'],
    ['rework', '需要第二轮的切片', 0, 70, 5, 20, '%'], ['waitx', '人让工作等待多久', 25, 800, 25, 100, '%'], ['modelx', '模型支出相对默认值', 25, 400, 25, 100, '%'],
    ['tools', '每月工具费用：流水线、托管、监控、代理席位', 0, 5000, 100, 1200, '$'], ['audit', '每个 3 级切片的外部审计费用', 0, 150000, 5000, 40000, '$'], ['auditd', '一次外部审计所需的工作日', 0, 60, 1, 15, '']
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
    const grp = [['工作', IN.slice(0, 4)], ['小组', IN.slice(4, 7)], ['进展情况', IN.slice(7, 10)], ['其他成本', IN.slice(10)]];
    el.innerHTML = `<div class="hd">估算一个项目</div>
      <p class="goal">把工作按风险等级数成切片，描述小组，然后读出时间、成本和你需要的东西。一个切片是一项到达用户的、可检查的变更。从一个示例开始，然后修改任何数字。</p>
      <div class="ctl wrap">${PRESETS.map((p, k) => `<button class="btn" data-p="${k}" title="${esc(p[1])}">${esc(p[0])}</button>`).join('')}<label><input type="checkbox" data-fresh> 新产品：还没有流水线和环境</label></div>
      ${grp.map(g => `<h4 class="esth">${g[0]}</h4><div class="sliders">${g[1].map(x => `<label for="es-${x[0]}">${x[1]}<output></output><input type="range" id="es-${x[0]}" data-f="${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>`).join('')}
      <div class="estout" aria-live="polite"></div>`;
    const out = el.querySelector('.estout');
    function draw() {
      IN.forEach(x => { const i = el.querySelector('#es-' + x[0]); i.value = v[x[0]]; i.previousElementSibling.textContent = x[6] === '$' ? '$' + v[x[0]].toLocaleString('en-US') : v[x[0]] + x[6]; });
      el.querySelector('[data-fresh]').checked = v.fresh;
      const r = calc(v), lo = calc(v, { rw: 0.5, wx: 0.5 }), hi = calc(v, { rw: 2, wx: 2 });
      const wk = x => x.weeks < 1 ? Math.max(1, Math.round(x.days)) + ' 天' : (Math.round(x.weeks * 2) / 2) + ' 周';
      const warn = [];
      if (v.people === 1 && (v.n2 || v.n3)) warn.push('一个人无法发布涉及他人数据的 2 级，也无法发布任何 3 级：两者都需要第二个人，模型不算。增加一个人，或者去掉这些切片。');
      if (v.people === 2 && v.n3) warn.push('3 级需要两个人和一位外部评审者。小组只有两人时，每个这样的切片都会把两人都占住。');
      if (r.role.V / r.attn > 0.45 && v.people > 1) warn.push('将近一半的注意力是验证者的。如果这顶帽子由一个人戴，他就是瓶颈：先规划评审工时。');
      if (!r.slices) warn.push('至少添加一个切片。');
      const sens = [['代理快一倍', calc(v, { mx: 0.5 })], ['人答复快一倍', calc(v, { wx: 0.5 })], ['返工减半', calc(v, { rw: 0.5 })], ['多一个人', calc(v, { plus: 1 })]].map(s => [s[0], r.days - s[1].days, r.total - s[1].total]);
      const smax = Math.max(...sens.map(s => Math.abs(s[1])), 0.1), bets = Math.ceil(r.weeks / 4), c = r.cost;
      const roleRows = Object.keys(ROLE).map(k => [ROLE[k], r.role[k] / 60]).filter(x => x[1] > 0.05);
      out.innerHTML = `<div class="stats est"><div><b>${wk(r)}</b><small>经过时间，可能值。顺利的话 ${wk(lo)}，不顺利的话 ${wk(hi)}</small></div><div><b>${money(r.total)}</b><small>可能值。${money(lo.total)} 到 ${money(hi.total)}</small></div><div><b>${Math.round(r.hours)} h</b><small>人的注意力，另有 ${Math.round(r.mach / 60)} h 机器时间</small></div><div><b>${bets}</b><small>个四周赌注${bets > 1 ? '' : ''}，含缓冲期</small></div></div>
        ${warn.map(w => `<p class="verdict warn">${esc(w)}</p>`).join('')}
        <div class="cap"><b>限制因素：${r.bound === 'people' ? '人的注意力' : '等待'}</b>${r.bound === 'people' ? `小组每天大约能给切片 ${Math.round((r.ppl * Math.max(0.5, v.focus - OVERHEAD / 5) * 60 - WATCH * 12) / 60)} 小时，而这些工作需要 ${Math.round(r.attn / 60)} 小时。是代理等人，从来不是反过来。` : `工时足够，但切片在队列里等着。每人两个进行中的切片时，等待决定了节奏。`} 机器占工作时间的 ${Math.round(r.mach / (r.mach + r.attn) * 100)}%，占成本的 ${Math.round(c.model / r.total * 100)}%。</div>
        <div class="estgrid"><div><h5>钱花在哪里</h5><div class="tablewrap"><table class="plan"><tr><td>人，${Math.round(r.hours)} h，每小时 $${v.rate}</td><td class="num">${money(c.people)}</td></tr><tr><td>模型，${r.slices} 个切片</td><td class="num">${money(c.model)}</td></tr><tr><td>工具，${(r.weeks / 4.35).toFixed(1)} 个月</td><td class="num">${money(c.tools)}</td></tr>${v.n3 ? `<tr><td>外部审计，${v.n3} 次</td><td class="num">${money(c.audit)}</td></tr>` : ''}<tr><td><b>合计</b></td><td class="num"><b>${money(r.total)}</b></td></tr><tr><td>每个切片</td><td class="num">${r.slices ? money(r.total / r.slices) : ''}</td></tr><tr><td class="src">如果小组在整个期间不做别的事，其薪资为</td><td class="num src">${money(r.pod)}</td></tr></table></div></div>
          <div><h5>谁的工时</h5><div class="tablewrap"><table class="plan">${roleRows.map(x => `<tr><td>${x[0]}</td><td class="num">${Math.round(x[1])} h</td></tr>`).join('')}<tr><td>节奏与值守</td><td class="num">${Math.round(r.hours - r.attn / 60)} h</td></tr></table></div></div></div>
        <h5 class="esth">什么能缩短它</h5><div class="ctime">${sens.map(s => `<div class="r"><b>${esc(s[0])}</b><span class="tr"><i class="t2" style="width:${Math.max(0, s[1] / smax * 100).toFixed(1)}%"></i></span><span class="n">${s[1] > 0.2 ? '节省 ' + (Math.round(s[1] * 2) / 2) + ' 天' : '几乎没有'}${s[2] < -1 ? '，多花 ' + money(-s[2]) + '' : s[2] > 1 ? '，少花 ' + money(s[2]) + '' : ''}</span></div>`).join('')}</div>
        <h5 class="esth">你需要具备什么</h5><ul class="plain assets">${assets(v, r).map(a => `<li><strong>${a[0]}：</strong>${a[1]}</li>`).join('')}</ul>`;
    }
    const assets = (v, r) => [
      ['人', `${v.people} 人，承担四顶帽子：结果负责人、构建者、验证者、管家。${v.n2 || v.n3 ? '敏感切片的构建者和验证者是不同的人。' : ''}`],
      ['代理', `一个协调代理、一个侦察代理、一个测试起草代理、最多同时 ${v.people * 2} 个构建代理（每人两个进行中的切片），以及一个与构建代理使用不同模型的评审代理。`],
      ['两家模型提供商', '一家用于构建，一家用于冷评审，各自都已获准处理它将看到的数据。'],
      ['一条流水线', `在一台干净的机器上运行测试、类型检查、扫描，以及防止测试被削弱的守卫。${v.fresh ? '尚未搭建：已计入管家约一个工作周的时间。' : ''}`],
      ['环境', '每项变更一份副本、一份预发布副本，以及带分阶段发布和回滚的生产环境。'],
      ['文书', '一份赌注、每个切片一份规格、运行台账、问题台账和登记册。']
    ].concat(v.n2 || v.n3 ? [['用于敏感工作', '从外部运行的滥用场景测试、威胁说明，以及先向 5% 发布的功能开关。']] : [])
      .concat(v.n3 ? [['用于不可逆的工作', `一个演练环境、一个上限和一个暂停开关，以及为 ${v.n3} 个切片${v.n3 > 1 ? '' : ''}请的一位外部审计方。一开始就预约：一次审计大约需要 ${v.auditd} 个工作日，与其他工作并行。`]] : []);
    el.addEventListener('input', ev => { const t = ev.target; if (t.dataset.f) v[t.dataset.f] = +t.value; if (t.hasAttribute('data-fresh')) v.fresh = t.checked; draw(); });
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-p]'); if (!b) return; Object.assign(v, PRESETS[+b.dataset.p][2]); draw(); });
    draw();
  };

  window.PATH_EST = { T, calc, per,
    html() {
      const row = (t) => { const p = per(t); return `<tr><td><b>${t.name}</b> · ${t.label}<br><span class="src">${esc(t.eg)}</span></td><td class="num">${dur(p.m)}</td><td class="num">${dur(p.a)}</td><td class="num">${dur(p.w)}</td><td class="num">${dur(p.m + p.a + p.w)}</td><td class="num">$${t.model}</td></tr>`; };
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">估算一个项目</span><span class="pill">本标准第 2 部分</span><span class="pill">2.2 版新增</span><span class="pill">规划假设，不是测量结果</span></div>
        <h1>多久、多少钱，以及你需要什么</h1><p class="lede">代理让构建变快了，所以项目的大小不再由它需要多少代码来衡量，而是由人必须作出多少决定和评审，以及这些变更的风险有多高来衡量。本页把变更的数量换算成时间、成本和一份必须具备的东西的清单。</p></header>
      <section class="block"><h2><small>单位</small>数切片，而不是代码行或故事点</h2>
        <div class="prose" style="max-width:760px"><p><strong>切片</strong>是一项到达用户的、可检查的变更：一份规格、一组获批的测试、一到三个代理工作的任务包。要数出切片，把产品必须做的事列成有人可以检查的陈述，每条各给一个切片，除非其中两条明显是同一项变更。然后按它们触及什么来分类。</p></div>
        <div class="tablewrap"><table class="plan"><tr><th>一个切片</th><th>机器</th><th>人的注意力</th><th>等待</th><th>从开始到完成</th><th>模型支出</th></tr>${T.map(row).join('')}</table></div>
        <p class="src" style="max-width:760px">“从开始到完成”按工作小时计，每天八小时。“等待”是一项变更停在那里、直到有人有空作决定或评审的时间。3 级的外部审计在估算器中单独加入，并与其他工作并行。</p></section>
      <section class="block"><h2><small>估算器</small>从切片数到一份计划</h2><figure class="demo" data-demo="estimate"></figure></section>
      <section class="block"><h2><small>一圈</small>时间花在哪里，逐阶段看</h2><figure class="demo" data-demo="cycleTime"></figure></section>
      <section class="block" style="max-width:760px"><h2><small>如何解读</small>这些数字说明的五件事</h2>
        <div class="prose"><ul><li><strong>人决定节奏。</strong>在每个示例中，机器只占工作时间的一小部分和成本的百分之几。更快的模型几乎什么也改变不了。</li>
        <li><strong>风险决定价格。</strong>一个敏感切片需要的注意力约为普通切片的四倍，不可逆切片又约为敏感切片的三倍。通过设计把一项变更降一个等级，例如让它可逆，是能得到的最大节省。</li>
        <li><strong>验证者是稀缺的帽子。</strong>阅读测试和按等级评审大约占全部注意力的一半。按评审工时规划项目，而不是按构建工时。</li>
        <li><strong>等待既免费又昂贵。</strong>它不花薪资，却占掉日历的大部分。快速答复决策请求和评审，比增加一个人更能缩短项目。</li>
        <li><strong>日期固定，范围不固定。</strong>在这套方法下，赌注的长度是固定的。用估算来决定能放进多少切片，放不下时削减切片，绝不削减检验。</li></ul></div></section>
      <section class="block"><h2><small>依据</small>逐阶段的假设</h2>
        <p style="max-width:760px">上面的每个数字都来自这张表和图中每个阶段的分钟数。不同意哪一行，你就知道该改哪个数字。</p>
        <div class="tablewrap"><table class="plan"><tr><th>阶段</th><th>为什么需要这么多时间</th><th>依据</th></tr>${WHY.map(w => `<tr><td><b>${w[0]}</b></td><td>${esc(w[1])}</td><td class="src">${esc(w[2])}</td></tr>`).join('')}</table></div>
        <div class="tablewrap"><table class="plan"><tr><th>另外计入</th><th>取值</th><th>原因</th></tr>
          <tr><td><b>返工</b></td><td>第二轮重复一个切片一半的工作</td><td>构建、关卡和两次评审重新运行；规格和测试大多保持不变。</td></tr>
          <tr><td><b>决策请求</b></td><td>1 级到 3 级每个切片分别为 0.5、1.5 和 3 个；答复需五分钟，等待一小时</td><td>协调代理停下来询问。一个切片上超过三个，就把它退回规格阶段。</td></tr>
          <tr><td><b>节奏</b></td><td>每人每周 ${OVERHEAD} 小时</td><td>书面同步、每周的演示和指标、每个赌注对方法的评审。</td></tr>
          <tr><td><b>值守</b></td><td>管家每周 ${WATCH} 小时</td><td>登记册、访问权限、补丁和演练不会因为项目在进行而停下。</td></tr>
          <tr><td><b>缓冲期</b></td><td>每个赌注的五分之一</td><td>方法预留了它，所以日历时间比工作长四分之一。</td></tr>
          <tr><td><b>进行中</b></td><td>每人两个切片</td><td>方法规定的上限。它限制了有多少等待可以重叠。</td></tr>
          <tr><td><b>新产品</b></td><td>${SETUP} 小时的搭建</td><td>第一个切片之前的流水线、环境、规则文件和登记册。</td></tr>
          <tr><td><b>区间</b></td><td>一半和两倍</td><td>“顺利”时返工和等待都减半；“不顺利”时两者都翻倍。</td></tr></table></div></section>
      <section class="block"><h2><small>核对</small>默认值与已发表的测量结果对照</h2>
        <p style="max-width:760px">凡有测量结果的地方，这里把它列在默认值旁边。关于代理编写的变更，大多数测量描述的是 2025 年的工具。有两个默认值有意好于一般团队能达到的水平，因为方法要求如此：如果你的团队还没有做到，就移动滑块。</p>
        <div class="tablewrap"><table class="plan"><tr><th>指标</th><th>这里的默认值</th><th>测量到了什么</th><th>来源</th></tr>${BENCH.map(b => `<tr><td><b>${esc(b[0])}</b></td><td>${esc(b[1])}</td><td>${esc(b[2])}</td><td class="src">${esc(b[3])}</td></tr>`).join('')}</table></div></section>
      <section class="block" style="max-width:760px"><h2><small>如实说明局限</small>它不能告诉你什么</h2>
        <div class="prose"><ul><li><strong>这里没有任何数字是在使用这套方法的团队身上测量的。</strong>这些分钟数是规划假设，在有已发表研究的地方与之做了核对。把头两个赌注当作校准：给每个阶段计时，然后用你自己的数字替换这些数字。</li>
        <li><strong>不包括探索。</strong>弄清什么值得构建、与用户交谈、塑形一个赌注，都发生在第一个切片之前。</li>
        <li><strong>切片并不相等。</strong>这个估算对三十个切片是好的，对三个则很差。</li>
        <li><strong>它不涵盖已经在运行的东西。</strong>事故、支持和迁移会把人从计划中拉走。</li></ul></div></section>
      <nav class="pager"><a href="#method">← Tandem，方法</a><a href="#agents">工作中的代理 →</a></nav></div>`;
    }
  };
})();
