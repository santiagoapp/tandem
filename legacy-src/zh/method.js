// The standard's two normative parts: the cycle (DevSecOps with AI, drawn as a cycle) and
// Tandem, the working method for people, teams and their agents. Version 2.1: revised after field tests,
// then after an adversarial review (agents.js holds the part about how agents are organised).
(function () {
  // The one place the version is set. Every page reads it from here.
  const VERSION = '2.2', VDATE = '2026 年 12 月';
  // [version, what it was, how it was checked]
  const HISTORY = [
    ['1.0', '周期、十三条规则、四个角色和四个风险等级。', '在纸面上对照 46 个真实案例、六个项目和九种环境做了检验，并做了一次真实的构建实验。结果很差。'],
    ['2.0', '根据这些检验重写：对已在运行的东西的值守、重建的等级、十九条规则、六种适用场景、小组之上的一层。', '由一位唯一任务就是攻击它的批评者评审过。未在真实案例上检验。'],
    ['2.1', '代理如何组织：每个阶段的反馈、任务大小规则、协调代理、把决策交给人的触发条件。二十五条规则。', '对照已发表的实践做了核对。未经检验。'],
    ['2.2', '时间与成本：一项变更的时间花在哪里、按等级划分的当天和两天目标、把“等待人”作为跟踪的指标，以及一个项目估算器。', '默认值与已发表的测量数据做了比较。未经检验。']
  ];
  window.TANDEM = { version: VERSION, date: VDATE, HISTORY };
  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- the cycle: [name, lane (0 you, 1 agent, 2 automation), human?, title, what happens, security at this stage, AI's part, evidence]
  const CY = [
    ['规格', 0, 'required', '由人写明想要什么', '为谁而做、哪个指标应当变动、用可检查的陈述写明“完成”是什么样、哪些不在范围内，以及风险等级。没有模型能提供这些，因为这是关于你想要什么的决定。', '威胁说明：触及哪些数据、谁可能滥用它、什么绝不能发生。风险等级在这里确定。它的下限由变更触及的内容决定，作者可以调高，但绝不能调低。', '攻击草稿：哪里有歧义、漏了哪种情况、它怎样可能发布了却仍然失败。', '仓库中的一份简短规格'],
    ['计划', 1, '', '规划工作并切成合适的大小', '协调代理阅读代码，列出不清楚的地方，把工作切成任务包，每个小到一个代理就能完成。未决的决策在任何构建开始之前交给人。此时还没有改动任何东西。', '在新的依赖、新的数据流和新的权限出现之前，先审读计划中是否有它们。', '撰写计划并确定任务包的大小。由人修改。', '一份两分钟能读完的计划，记在运行台账中'],
    ['契约', 0, 'required', '由人批准测试', '由一个不参与构建的代理根据规格起草测试，并展示它们失败。由人检查这些测试是否表达了所要求的内容。从这里开始，测试对代理只读：它们就是契约。', '滥用场景变成测试：别的用户的记录、重复的请求、负数金额、伪造的 token。', '起草测试，并提出人可能漏掉的边界情况。', '失败的测试，已提交并锁定'],
    ['构建', 1, '', '代理实现', '每个任务包交给一个代理，它在预算之内循环编写代码、运行测试，直到测试通过。它可以在这里独自工作，因为通过与失败没有歧义。它交回的是一项声明，协调代理会重新运行证据。', '代理在沙箱中工作，只有任务所需的最小权限：没有生产数据，没有机密，没有密钥。', '执行这项工作。', '小的 commit，测试在本地通过'],
    ['关卡', 2, '', '流水线把一切重新检查一遍', '在一台干净的机器上：测试、类型检查和 lint，以及一个在测试被删除或削弱时会失败的守卫。不采信任何人的说法，包括代理的。', '静态分析、依赖和机密扫描、一份所有已发布组件的清单。每个关卡都已被证明能拦住一个已知有问题的案例，流水线本身像生产环境一样受到保护。', '无。这个阶段有意不使用模型。', '一次与该 commit 关联的、通过的流水线运行'],
    ['AI 评审', 1, '', '第二个模型对 diff 做冷评审（cold review）', '一个从未见过该任务的全新会话，专门寻找 bug、取巧之处，以及第一个代理想当然的任何东西。', '由另一个模型在干净的上下文中做专门的安全检查：缺失的归属检查、注入、日志中的机密、不安全的默认值。每个发现的问题都要么修复，要么答复。', '评审。它不得是编写该代码的那个会话。', 'pull request 上的评审意见'],
    ['人工评审', 0, 'by risk', '由人评审可能造成伤害的部分', '登录、资金、个人数据以及任何无法撤销的东西，逐行评审。其余部分略读。风险等级决定由谁评审、评审多深。', '人工安全评审。对最高等级，需要第二个人，并在适用时进行外部审计。', '总结 diff 并指出有风险的代码行。判断仍由人作出。', 'pull request 上的一个具名批准'],
    ['发布', 2, '', '分阶段发布', '先为变更提供预览，再放给一小部分真实流量，然后是所有人；错误上升时自动回滚。', '签名的构建、在部署时注入的机密，以及一项确认正在运行的就是评审过的内容的检查。对任何不可逆的东西：一次演练、一个上限和一个暂停开关。', '起草功能开关、告警和运行手册。', '一条部署记录和一条退路'],
    ['观测', 2, '', '生产环境说真话', '对照目标监视错误率、延迟和产品指标。对 AI 功能，在真实流量上运行评估（evals）。', '对异常访问的告警，每条都有具名的人负责。没有人能修改的审计日志。对资金和数据的常设上限，并留意正在运行的组件中新公布的漏洞。', '总结事故并起草初步诊断。由人确认。', '仪表盘、告警和日志'],
    ['决策', 0, 'required', '由人决定接下来做什么', '保留、修改或移除。每个发现的问题都连同本应最早拦住它的阶段一起归档，并在那个阶段变成一条测试、一个关卡或一条规则，于是周期每转一圈都比上一圈更严格。', '可信的警告在一天之内得到决定。事故以不追责的方式复盘，每一起都以一条测试、一条规则或一项被收回的权限告终，并且告知所有受到伤害的人。', '提出新的测试或规则。由人接受。', '一项决定，以及新增的一条规则']
  ];
  const LANE = ['人', 'AI 代理', '自动化'];

  D.aiCycle = el => {
    let i = 0, turn = 1, timer = null; const CX = 380, CYc = 218, R = 172, BW = 104, BH = 34, N = CY.length;
    const ang = k => (-90 + k * 360 / N) * Math.PI / 180, pt = (a, r) => [CX + (r || R) * Math.cos(a), CYc + (r || R) * Math.sin(a)];
    const gap = a => { const tx = Math.abs(Math.sin(a)), ty = Math.abs(Math.cos(a)); return (Math.min(tx > .01 ? (BW / 2) / tx : 1e9, ty > .01 ? (BH / 2) / ty : 1e9) + 5) / R; };
    el.innerHTML = `<div class="hd">周期：融入了 AI 的 DevSecOps</div>
      <p class="goal">开发、安全和运维是一个周期，而不是三个部门。每个阶段都有一项安全职责，每个阶段都留下供下一阶段检查的证据，最后一个阶段又反过来供给第一个阶段。选择一个阶段，或者让它转一圈。</p>
      <div class="scroll"><svg class="dg ring" viewBox="0 0 760 436" role="group" aria-label="十个阶段排成一圈：规格、计划、契约、构建、关卡、AI 评审、人工评审、发布、观测、决策，然后回到规格"></svg></div>
      <p class="legend"><span><i class="lg hum"></i>必须由人完成</span><span><i class="lg ai"></i>由 AI 代理完成</span><span><i class="lg auto"></i>由自动化完成</span></p>
      <div class="cap cyc" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一阶段</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      let o = `<defs><marker id="rga" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      o += `<circle class="frame" cx="${CX}" cy="${CYc}" r="112"/>`;
      for (let k = 0; k < N; k++) { const a1 = ang(k) + gap(ang(k)), a2 = ang(k + 1) - gap(ang(k + 1)), p1 = pt(a1), p2 = pt(a2);
        o += `<path class="edge${k === i ? ' on' : ''}" d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} A ${R} ${R} 0 0 1 ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" marker-end="url(#rga)"/>`; }
      CY.forEach((s, k) => { const [x, y] = pt(ang(k));
        o += `<g class="nd" data-k="${k}" tabindex="0" role="button" aria-pressed="${k === i}" aria-label="第 ${k + 1} 阶段：${esc(s[0])}"><rect class="box${k === i ? ' on' : ''}${s[1] === 0 ? ' hum' : s[1] === 2 ? ' auto' : ''}" x="${(x - BW / 2).toFixed(1)}" y="${(y - BH / 2).toFixed(1)}" width="${BW}" height="${BH}" rx="9"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}">${k + 1} ${esc(s[0])}</text></g>`; });
      o += `<text text-anchor="middle" x="${CX}" y="${CYc - 30}" class="ctr">Dev · Sec · Ops</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc - 8}">每个阶段都有安全</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc + 12}">每个阶段都留证据</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc + 40}">第 ${turn} 圈：每转一圈增加</text><text text-anchor="middle" class="sub" x="${CX}" y="${CYc + 56}">一条测试或规则</text>`;
      svg.innerHTML = o; const s = CY[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(s[3])}</b>${esc(s[4])}
        <dl class="cyd"><dt>由谁</dt><dd>${LANE[s[1]]}${s[2] === 'required' ? '。不可委托。' : s[2] ? '，深度由风险等级决定。' : '。'}</dd><dt>这里的安全</dt><dd>${esc(s[5])}</dd><dt>AI 的职责</dt><dd>${esc(s[6])}</dd><dt>留下的证据</dt><dd>${esc(s[7])}</dd></dl>`;
      out.textContent = `第 ${i + 1} 阶段，共 ${N} 个 · 第 ${turn} 圈`;
    }
    const step = d => { i += d; if (i >= N) { i = 0; turn++; } if (i < 0) { i = N - 1; turn = Math.max(1, turn - 1); } };
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (n) { stop(); i = +n.dataset.k; draw(); return; }
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); step(-1); } if (a === 'next') { stop(); step(1); }
      if (a === 'play') { if (timer) { stop(); return; } ev.target.textContent = '暂停'; timer = setInterval(() => { step(1); draw(); }, 3800); }
      draw(); });
    svg.addEventListener('keydown', ev => { const n = ev.target.closest && ev.target.closest('.nd'); if (!n || (ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); stop(); i = +n.dataset.k; draw(); const f = svg.querySelector(`.nd[data-k="${i}"]`); if (f && f.focus) f.focus(); });
    draw(); return stop;
  };

  // ---- three loops at three speeds
  const RINGS = [
    ['代理循环', '几分钟', 54, ['编辑', '运行测试', '阅读失败信息'], '代理编辑、运行测试、阅读失败原因然后重试，每小时几十次。没有人盯着每一轮。它之所以安全，是因为测试先由人批准，代理无法更改测试，而且它处理的任务包有预算。', '驱动者：代理，在一个任务包之内。停止条件：契约通过、预算用尽、两次尝试失败，或任何需要人介入的触发条件。', '产出：在本地通过的小 commit。'],
    ['周期', '几小时到两天', 106, ['规格', '计划', '契约', '构建', '关卡', 'AI 评审', '人工评审', '发布', '观测', '决策'], '一项功能的一个切片走完整个周期，到达真实用户。其中代理需要的时间不到一小时。其余是人在做决定和评审，所以普通切片当天落地，敏感切片在两天之内落地。main 始终可发布，错误始终很小。', '驱动者：构建者，与验证者一起。停止条件：某个关卡失败，或评审发现问题。', '产出：一项进入生产环境的变更，附带它的证据链。'],
    ['赌注', '2 周或 4 周', 158, ['发现', '塑形', '下注', '按切片构建', '度量', '保留、修改或停止'], '团队为一个结果投入固定的时间，这个结果附带一个指标。如果时间不够，削减的是范围，绝不是日期，也绝不是检验。结束时由指标决定：保留、修改或停止。', '驱动者：结果负责人。停止条件：投入上限（appetite）用完，或达到终止条件。', '产出：一个经过度量的结果和一项决定。']
  ];
  D.threeLoops = el => {
    let i = 1; const CX = 380, CYc = 190;
    el.innerHTML = `<div class="hd">三个循环，三种速度</div>
      <p class="goal">这套方法由三个循环组成，一个套一个。最里面的以分钟为单位转动，属于代理。最外面的以周为单位转动，属于人。在代理出现之前写成的方法，大多只描述了中间那一个。</p>
      <div class="scroll"><svg class="dg ring" viewBox="0 0 760 380" role="group" aria-label="三个同心的循环：以分钟计的代理循环、以天计的周期、以周计的赌注"></svg></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl">${RINGS.map((r, k) => `<button class="btn" data-k="${k}">${esc(r[0])} · ${esc(r[1])}</button>`).join('')}</div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() { let o = '';
      RINGS.forEach((r, k) => { o += `<circle class="lp${k === i ? ' on' : ''}" data-k="${k}" cx="${CX}" cy="${CYc}" r="${r[2]}"/>`; });
      const r = RINGS[i], n = r[3].length;
      r[3].forEach((t, k) => { const a = (-90 + k * 360 / n) * Math.PI / 180, x = CX + r[2] * Math.cos(a), y = CYc + r[2] * Math.sin(a);
        o += `<circle class="lpd" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text class="sub halo" text-anchor="${Math.abs(Math.cos(a)) < .3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'}" x="${(x + (Math.abs(Math.cos(a)) < .3 ? 0 : Math.cos(a) > 0 ? 10 : -10)).toFixed(1)}" y="${(y + (Math.abs(Math.cos(a)) < .3 ? (Math.sin(a) < 0 ? -11 : 19) : 4)).toFixed(1)}">${esc(t)}</text>`; });
      RINGS.forEach((q, k) => { if (k !== i) o += `<text class="sub halo dim" text-anchor="middle" x="${CX}" y="${CYc + q[2] + 4}">${esc(q[0].toLowerCase())}</text>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${esc(r[0])}：${esc(r[1])}</b>${esc(r[4])}<span class="evi">${esc(r[5])}</span><span class="evi">${esc(r[6])}</span>`;
      el.querySelectorAll('.ctl [data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- risk tiers (version 2: the floor is set by what a change touches, not by its author)
  const TIERS = [
    ['0 级', '例行', '仅限流水线强制保证无法改变行为的一份清单上的文件：内部文档和注释。不含任何客户会读到的内容，因为在银行里，措辞可能就是承诺。', '在新型银行中：工程手册、一条注释、一张图。', '代理，无人值守', '流水线通过', '一位具名的常设批准人，每周抽查这些变更。它自行合并；仍然有人为它负责。', '直接面向所有人'],
    ['1 级', '普通', '不触及敏感数据且可以撤销的普通功能或修复。依赖更新，须经过冷却期。', '在新型银行中：对账单排序、发票上的一个新筛选条件、发票页面上的文字。', '构建者与一个代理', '流水线通过，外加由另一个模型在干净的上下文中做的冷评审。每个发现的问题都要么修复，要么答复。', '一个人，他阅读测试、略读其余部分，并以自己的名字为它负责。', '先预览，再面向所有人'],
    ['2 级', '敏感', '登录、权限、资金、个人数据、迁移。还包括流水线自身的配置、代理的规则文件和 prompt，以及任何一次触达所有用户或所有服务器的东西。', '在新型银行中：提现接口、账本、每日限额、部署工作流。', '构建者与一个代理', '1 级的全部要求，外加以匿名用户身份从外部运行的滥用场景测试、一项确认代码被故意改坏时测试会失败的检查，以及更新后的威胁说明', '第二个人，即验证者，逐行评审。绝不能是构建者，模型的评审也不能算作这个人。编写它的人不部署它。', '先预览，再 5%，然后所有人，置于功能开关之后'],
    ['3 级', '不可逆', '任何一经发布就无法撤销的东西，包括没有退路的发布渠道。', '在新型银行中：智能合约、密钥处理、删除用户数据、应用商店的构建版本。', '构建者与一个代理，在只有测试密钥的沙箱中', '2 级的全部要求，外加由机器检查的不变量、一次演练、对确切的 commit 和配置所做的独立审计，以及发布后确认正在运行的就是评审过的内容的检查。仅有审计不构成证明。', '两个人，外加一位外部评审者。', '经过演练、设有上限并可暂停，或者构建时就完全不带运营者权限。须公告。']
  ];
  D.tiers = el => {
    let i = 2;
    el.innerHTML = `<div class="hd">风险决定流程繁简</div><p class="goal">现在稀缺的是注意力，所以按风险来花。等级有一个下限，由变更触及的内容决定：有多敏感、可逆程度如何、一次触达多少用户或系统。流水线根据变更触及的文件计算这个下限。作者和协调代理可以调高，但绝不能调低。</p>
      <div class="ctl">${TIERS.map((t, k) => `<button class="btn" data-k="${k}">${t[0]} · ${t[1]}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = TIERS[i];
      cap.innerHTML = `<b>${t[0]}：${esc(t[1].toLowerCase())}</b>${esc(t[2])} ${esc(t[3])}<dl class="cyd"><dt>由谁构建</dt><dd>${esc(t[4])}</dd><dt>所需证明</dt><dd>${esc(t[5])}</dd><dt>由谁批准</dt><dd>${esc(t[6])}</dd><dt>如何发布</dt><dd>${esc(t[7])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- the watch: standing duties, for what is running and not being changed
  // [name, what it requires, how often, the field test that showed the gap]
  const WATCH = [
    ['登记册', '一份所有正在运行的东西的清单，每项都有负责人：系统、数据及其保留期限、密钥、依赖、供应商。没有负责人的一律关停。', '每月评审，每天从外部检查', 'Tea 应用数据泄露：没有人在改动那些数据，所以没有任何检查碰到过它。'],
    ['访问权限与密钥', '人、服务账号、代理和流水线一律只有最小权限。限制是凭据，绝不是写在文件里的指令。破坏性操作需要一个任何代理都不持有的凭据。一张谁能签署或转移什么的图。', '每季度重新说明理由', 'Ronin 和 Bybit：在完全没有代码变更的情况下损失约 20 亿美元。Replit：一条要求冻结的指令并不是控制措施。'],
    ['一切改变生产环境的东西', '配置、内容、功能开关、权限和运维命令与代码走同一条分阶段路径。没有快速通道，消费方保留最近一个正常的版本。', '每次此类变更', 'CrowdStrike、Cloudflare 的两次故障、Facebook 和 AWS S3：没有一个是代码变更。'],
    ['供应链', '依赖、工具和扩展都是变更。不自动合并、设冷却期、锁定版本、关闭安装脚本。流水线按生产环境对待。', '每次更新时，外加每日扫描', 'xz、2025 年的 npm 蠕虫、Codecov 和 SolarWinds。1.0 版会自动合并依赖更新。'],
    ['上限与暂停', '对可以转移的资金或数据量设常设限额，并有一个有人够得着的暂停开关，任何时候都有效，并经过测试。不只是在发布期间。', '每季度测试', '在十起 web3 和金融科技损失事件中，这是唯一可靠地起到作用的条款，而它当时的措辞只针对发布。'],
    ['恢复', '从备份恢复、回滚，以及在没有自己的工具的情况下工作，都经过演练并计时。备份放在任何能删除生产环境的东西都够不着的地方。', '每季度演练', 'GitLab：五种备份方法，没有一种能用。Knight Capital：回滚让情况更糟。'],
    ['补丁与警告', '关键补丁有负责人和截止期限。可信的警告在一天之内得到决定：暂停、设上限，或一份不这样做的书面理由。有一个公开的漏洞报告渠道。', '警告出现后一天之内', 'Equifax、The DAO、Parity、Knight 的 97 条未读告警：警告是存在的，却没有任何东西要求任何人采取行动。'],
    ['AI 功能可以说什么', '一份书面的输出契约：它可以陈述、承诺和做什么，以及必须拒绝什么。不可信的输入、私有数据和对外通道绝不在没有防护的情况下组合在一起。哪些内容可以发送给模型提供商，事先决定。', '每次变更都用评估检查，包括恶意输入', 'Air Canada、Chevrolet 的“$1 汽车”、EchoLeak 和 Samsung。'],
    ['受到伤害的人', '出问题时，受影响的人会被告知并得到补救。他们的报告被当作证据，而不是噪音。', '每起事故', '英国邮政 Horizon 丑闻。']
  ];
  D.watch = el => {
    let i = 1;
    el.innerHTML = `<div class="hd">值守：九项常设职责</div><p class="goal">周期管的是正在变更的东西。值守管的是已经在运行的东西。在实地检验中，许多真实事故以及大部分损失的资金，根本不涉及代码变更。1.0 版对它们只字未提。</p>
      <div class="ctl wrap">${WATCH.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = WATCH[i];
      cap.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}<dl class="cyd"><dt>多久一次</dt><dd>${esc(t[2])}</dd><dt>为什么列在这里</dt><dd>${esc(t[3])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- profiles: who the standard fits, and how
  // [name, who, what changes, what never relaxes or what it cannot do]
  const PROFILES = [
    ['团队', '默认场景。一个二到五人的小组，自己掌管部署，可以随时发布，能接触到自己的用户，并在几周内看到结果。', '没有变化。每条规则都按原文适用。', '本标准就是为这种环境编写和检验的。'],
    ['单人', '一个人和他的代理。', '四顶帽子都由你戴。对 1 级，由另一个模型在干净的上下文中充当你的第二位读者。赌注可以是非正式的。', '涉及他人数据的 2 级以及全部 3 级仍然需要第二个人。模型不算。如果找不到这样的人，就不要发布该等级的变更。'],
    ['初创公司', '找到产品与市场契合点之前的几个人，只有少量用户。', '一条原型通道：用完即弃的工作不需要规格或锁定的测试，并且绝不触及真实用户的数据或资金。每个赌注的那一个指标可以是一个假设加一条决策规则。', '3 级不会随公司规模缩小。一份合约或一把密钥，对两位创始人和对一家银行同样不可逆。'],
    ['制品', '你发布的是别人运行而你无法召回的东西：库、协议、智能合约、应用商店客户端。', '切片在两天之内在 main 上得到证明，然后按公布的时间表到达用户，其间有冻结期和浸泡期。通过公开的缺陷渠道和支持窗口来观察生产环境。兼容性承诺成为一条核心规则。', '在没有退路的地方，每次发布都是 3 级。'],
    ['受监管', '银行、保险公司，任何有审计师和监管机构的组织。', '无论哪个等级，编写变更的人都绝不部署它。任何等级都不能在无人批准的情况下合并。证据链成为须留存的记录。强制要求的工作不是赌注，不能放弃。AI 工具本身也要登记并获得批准。', '在这里，本标准是一个内层循环。凡有不同之处，以你的监管机构的规则为先。'],
    ['多个小组', '不止一个小组在做同一个产品，或朝同一个日期努力。', '加上下文所述的小组之上的那一层：共同的方向、一起下的赌注、声明的依赖，以及一个对整体负责的人。', '没有这一层，这套方法只会重现“有自主而无对齐”。']
  ];
  const NOTCOVERED = [['安全攸关系统', '医疗设备、航空电子，任何不允许在真实用户身上学习的领域。把周期用作你的质量体系之下的内层循环，绝不要把它当作正式备案的生命周期。'],
    ['志愿者开源项目', '没有赌注，没有负责人，没有付费的节奏。把核心规则当作贡献政策，并首先保护评审者的注意力。'],
    ['研究与模型训练', '预期大多数时候会失败的工作。使用带决策规则的限时探测；否定的结果也是一件完成了的工作。'],
    ['招聘、职业发展、预算', '不在范围内。']];
  D.profiles = el => {
    let i = 0;
    el.innerHTML = `<div class="hd">你属于哪种适用场景？</div><p class="goal">1.0 版声称适合所有人。对照九种真实环境检验后，按原文它一种也不适合。从 2.0 版起，本标准写明它适用于谁，以及每种环境会改变什么。</p>
      <div class="ctl wrap">${PROFILES.map((t, k) => `<button class="btn" data-k="${k}">${esc(t[0])}</button>`).join('')}</div><div class="cap" aria-live="polite"></div>`;
    const cap = el.querySelector('.cap');
    function draw() { const t = PROFILES[i];
      cap.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}<dl class="cyd"><dt>有什么变化</dt><dd>${esc(t[2])}</dd><dt>什么不变</dt><dd>${esc(t[3])}</dd></dl>`;
      el.querySelectorAll('[data-k]').forEach((b, k) => { b.classList.toggle('primary', k === i); b.setAttribute('aria-pressed', k === i); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('[data-k]'); if (!b) return; i = +b.dataset.k; draw(); });
    draw();
  };

  // ---- Tandem: the text of the method
  const PRINCIPLES = [
    ['要结果，不要产出', '工作是对某个指标会变动下的赌注。发布不是结果；指标才是。'],
    ['规格是工作单元', '人的贡献是精确描述想要什么以及如何检查。在真实构建实验中，规格的精确程度比其他任何因素都更能决定结果。'],
    ['先证明，后信任', '任何东西都不凭谁的一句话被接受，无论是人还是模型。每个阶段都留下供下一阶段检查的证据。'],
    ['风险决定流程繁简', '注意力是稀缺资源。它花在出错会造成伤害的地方，在其他地方都省下来。'],
    ['小，且始终可发布', '小错误代价低；大批量会把错误藏起来。'],
    ['每项变更都有一个名字', '代理可以干活。它无法为此负责。由一个人以自己的名字负责。'],
    ['每次失败都变成一条规则', '一起事故如果没有以一条新测试、一条新规则或一项被收回的权限告终，就会再次发生。'],
    ['正在运行的和正在变更的同样重要', '密钥、访问权限、旧数据、配置和依赖造成的实际损失，比新代码造成的更多。']
  ];
  const ROLES = [
    ['结果负责人', '对这个赌注是否值得下负责。', '与用户交谈、撰写赌注、掌管指标，并作出保留、修改或停止的决定。每个赌注由第二个人会签，这样就没有人自己撰写、自己度量、自己评判。'],
    ['构建者', '对一个切片负责，从规格到生产环境。', '撰写规格、指挥代理、修改它们的计划，并看着变更落地。在任何其他人评审之前，先读过并能解释代理产出的一切。'],
    ['验证者', '对证明负责。', '批准测试、按等级评审，并可以拒绝一项变更。在 2 级及以上，绝不与构建者是同一个人。拒绝只能由小组之外的人以书面形式推翻。'],
    ['管家', '对道路、护栏和值守负责。', '掌管流水线、环境、安全检查、登记册、代理的凭据和规则文件。管家自己的变更由别人评审。'],
    ['代理', '不对任何事负责。大部分打字由它们完成。', '一个切分并分派工作的协调代理、一个只读的侦察代理、一个测试起草代理、若干构建代理，以及一个使用不同模型的独立评审代理。每个都有自己范围狭窄的身份和其工作所需的最小权限。每个代理背后的模型和版本都有记录，更换它属于 2 级变更。']
  ];
  const RACI = [['规格', '结果负责人', '构建者', '验证者，并由一个代理攻击草稿'], ['计划', '构建者', '协调代理', '构建者；2 级及以上加上管家'], ['契约', '验证者', '测试起草代理', '验证者批准并锁定'],
    ['构建', '构建者', '构建代理，每个负责一个任务包', '锁定的测试；协调代理重新运行每次交回的证据'], ['关卡', '管家', '自动化', '任何人都不能跳过'], ['AI 评审', '验证者', '评审代理', '验证者阅读发现的问题'],
    ['人工评审', '验证者', '验证者，按等级', '3 级需要第二个人'], ['发布', '构建者', '自动化', '管家的回滚规则'], ['观测', '系统归管家，指标归结果负责人', '自动化', '目标和告警，每项都有具名的人'], ['决策', '结果负责人', '整个小组', '主指标及其护栏指标']];
  const CADENCE = [
    ['几分钟', '代理循环', '代理对照锁定的测试编辑、测试并重试。无人在场。'],
    ['每天', '书面同步', '每人三行：什么到了生产环境、什么在进行中、什么被阻塞或有风险。只有在有事被阻塞时才开一个十五分钟的会。'],
    ['几小时到两天', '一个切片走完周期', '从规格到在 main 上得到证明。普通切片当天落地；敏感切片的上限是两天。发布渠道允许多快，它就多快到达用户。两天内未得到证明的切片要切得更小，而不是延期。'],
    ['每周', '用户、演示、指标、规则', '来自真实用户的证据到达团队。演示运行中的软件，绝不用幻灯片。一起评审各项指标。修正代理的规则文件。'],
    ['2 周或 4 周', '赌注', '时间固定，范围可变，但绝不低于用户已经拥有的东西。以根据指标作出的决定结束：保留、修改或停止。每个赌注的五分之一是缓冲期（cool-down）。一周的赌注只用于探测。'],
    ['每个赌注', '方法自我评审', '小组阅读问题台账和它跳过的规则清单：哪个阶段总是漏掉东西、哪条规则的成本高于它省下的、协调代理自己留下了哪些本应交给人的决策。'],
    ['一天之内', '警告', '针对线上某样东西的可信警告得到一项决定：暂停、设上限，或一份不这样做的书面理由。'],
    ['每季度', '值守', '登记册和访问权限重新说明理由，上限和暂停经过测试，演练一次恢复，评审威胁模型和架构。每项职责都有日期，逾期的职责会阻止下一个赌注。']
  ];
  const ARTIFACTS = [['赌注', '一页纸：问题及其证据、主指标及其护栏指标、投入上限、不会构建什么，以及什么结果会让工作停止。', 'product/define'],
    ['规格', '每个切片一份：可以运行的验收检验、风险等级、威胁说明，以及构建者否则会默默作出的每一个决定。', 'building/slices'], ['契约', '测试，已被看到因正确的原因失败，经人批准并锁定。', 'algorithms/aitdd'],
    ['决策记录', '用十行说明为什么这样构建。代理会读这些记录。', 'architecture/adr'], ['规则文件', '代理必须始终做和绝不能做的事。是指引，不是控制措施：真正的限制是凭据。', 'orientation/tools'],
    ['运行手册', '如何暂停、检查和恢复。在发布之前写好，演练一次。', 'quality/deploys'], ['证据链', '对生产环境中的任何变更：它的规格、测试、流水线运行、评审和部署，都从 pull request 链接出去。', 'quality/review'],
    ['登记册', '什么在运行、由谁负责；谁持有哪些访问权限和密钥；哪些依赖和供应商受信任；向客户承诺了什么。', 'security/supply'],
    ['输出契约', '对每个 AI 功能：它可以陈述、承诺和做什么，以及必须拒绝什么。', 'product/aiux'],
    ['任务包与交回', '交给一个代理的东西：一个结果、它的检验、它的文件、它的预算。以及它返回的东西：改了什么、证据、什么没有做。', 'ai/agentic'],
    ['运行台账', '每个切片都在仓库中保存：任务包、尝试次数、成本、使用的模型，以及人作出的每一项裁定，都有编号。代理在上下文被压缩之后会重读它。', 'architecture/agentready'],
    ['问题台账', '来自任何阶段的每个问题，连同本应最早拦住它的阶段，以及为此做了什么永久性的改动。', 'quality/review']];
  const NUMBERS = [['赌注的指标', '每个赌注一个主指标，外加不得变差的护栏指标。'], ['交付周期', '从规格获批到在 main 上得到证明。目标：0 级和 1 级当天，2 级两天以内。'], ['等待人', '交付周期中，一项变更等待决定或评审所花的那部分。通常是最大的一部分，也是交付周期变长时首先要看的地方。'], ['部署频率', 'main 到达用户的频率，按发布渠道统计。'],
    ['变更失败率', '需要修复或回滚的发布所占的比例。'], ['恢复时间', '从某样东西出故障到它重新正常工作。'], ['评审队列', '等待人处理的变更。这就是在制品上限：当它超过每位验证者两项时，停止构建，开始评审。一位构建者最多有两个进行中的切片。'], ['每个已发布切片的成本', '模型和基础设施支出，除以到达用户的切片数。'],
    ['等待中的决策', '人尚未答复的决策请求，以及它们等了多久。一个切片上超过三个，就把它退回规格阶段。'], ['漏网的问题', '比本应拦住它们的阶段更晚才被发现的问题。这个指标说明反馈回路是否有效。'],
    ['拦住的植入缺陷', '故意混入已知有问题的变更。评审代理和人拦住的比例，度量的是检查者本身。'], ['一次做对的任务包', '首次交回就站得住的任务包所占的比例。这个数字下降，意味着工作切得太大，或交代得太简略。']];
  const SOURCES = [
    ['Shape Up', '固定时间、可变范围；用赌注代替待办列表；缓冲期。', '赌注是 2 周或 4 周，而不是六周。Basecamp 自己反对短周期，所以这仍是一个未经检验的选择。'],
    ['看板（Kanban）', '限制在制品；拉动，而不是推动。', '限制的是等待评审的变更，而不是正在构建的任务，因为评审现在是瓶颈。'],
    ['极限编程（Extreme Programming）', '测试先行、小步发布、结对、共同所有。', '结对的是一个人和一个代理。测试由人批准，然后锁定。'],
    ['Scrum', '定期评审可工作的软件，定期审视团队的工作方式。', '两者都保留。去掉了冲刺承诺和故事点估算。'],
    ['持续探索（Continuous discovery）', '每周都有来自用户的证据；先检验风险最大的假设。', '由工程师来做，因为流程中往往没有单独的产品经理。'],
    ['精益创业（Lean Startup）', '构建、度量、学习；事先决定什么会让你停下来。', '每个赌注都带有一份书面的停止理由。'],
    ['DevSecOps', '安全贯穿每个阶段，自动化，由负责构建的团队掌管。', '扩展到代理和流水线本身，流水线按生产环境对待。'],
    ['站点可靠性工程（SRE）', '可靠性目标、错误预算、不追责的复盘。', '每次复盘都以一条测试或一条规则告终，所以代理也能从中学习。'],
    ['Team Topologies', '对齐到一条价值流的小团队；一个为它们服务的平台。', '一个小组是二到五人。代理也计入一个人脑子里能装下的东西。'],
    ['逆向工作法（Working backwards）', '在构建之前，用完整的句子把它写下来。', '书面规格也是代理据以构建的依据。'],
    ['DORA', '四项能预测结果的交付度量。', '四项全部保留，并增加了评审队列和每个切片的成本。']
  ];
  // [group, rule, lesson]. Core rules never relax. Defaults may be adapted by a profile.
  const RULES = [
    ['flow', '没有规格，就不构建任何东西；规格的验收检验必须可以运行，风险等级必须已声明。', 'building/slices'],
    ['flow', '证明不能被受检查的一方削弱。测试在构建之前获批并锁定，否则结果在事后由独立的人验证。一条测试只有在被看到因正确的原因失败之后才算数。', 'algorithms/aitdd'],
    ['flow', '每项变更都有一个为它负责的具名的人。代理绝不是这个人。', 'quality/review'],
    ['flow', '等级有一个下限，由变更触及的内容决定。作者可以调高，但绝不能调低。', 'quality/agentsci'],
    ['flow', '编写某项变更的模型绝不是它唯一的评审者；在 2 级及以上，模型的评审绝不能替代第二个人。', 'quality/review'],
    ['flow', '一切改变生产环境的东西都走分阶段路径：代码、配置、内容、功能开关、权限和运维命令。没有快速通道。', 'quality/deploys'],
    ['flow', '安全检查在流水线中对每项变更运行，任何人都不能跳过。流水线本身按生产环境对待，每个关卡都已被证明能拦住一个已知有问题的案例。', 'quality/security'],
    ['flow', '发布分阶段进行且可逆。无法逆转的东西要经过演练、设有上限、可以暂停，并在发布后检查确认与评审过的内容完全一致。', 'quality/deploys'],
    ['watch', '人、服务账号、代理和流水线只有其工作所需的最小权限。限制是凭据，绝不是指令。备份放在任何能删除生产环境的东西都够不着的地方。', 'security/agentsec'],
    ['watch', '一切正在运行的东西都在一份清单上，并有负责人：系统、数据、密钥、依赖、供应商。没有负责人的一律关停。', 'security/breach'],
    ['watch', '依赖和工具都是变更：不自动合并、设冷却期、锁定版本。关键补丁有负责人和截止期限。', 'security/supply'],
    ['watch', '对照书面目标监视生产环境，每条告警都有具名的人负责。上限和够得着的暂停开关在任何时候都保护着资金和数据。', 'quality/observe'],
    ['watch', '恢复经过演练并计时：从备份恢复、回滚，以及在没有自己的工具的情况下工作。', 'architecture/failure'],
    ['watch', '每个 AI 功能都有一份书面的输出契约，并用包含恶意输入的评估来度量。发送给模型提供商的内容事先决定。', 'ai/aisec'],
    ['watch', '可信的警告在一天之内得到决定。每起事故都以一条测试、一条规则或一项被收回的权限告终，受到伤害的人会被告知并得到补救。', 'security/ahead'],
    ['default', '新工作可追溯到一个赌注，它有主指标、护栏指标和一份书面的停止理由。修复、安全工作和承诺可追溯到相应的缺陷或承诺。', 'product/define'],
    ['default', 'main 始终可发布，切片在两天之内得到证明。发布渠道允许多快，它就多快到达用户。', 'quality/branches'],
    ['default', '来自真实用户的证据每周到达团队。', 'product/discovery'],
    ['default', '一个小组是二到五人，一次只做一个赌注。待办列表里除了义务之外什么都不留：缺陷、漏洞和承诺。', 'product/loop'],
    ['agents', '工作以任务包的形式到达代理：一个结果、一项检验、声明的范围、没有未决的决策，以及带停止条件的预算。切分时要让代理的上下文留出一半以上的空闲。', 'ai/agentic'],
    ['agents', '同一时间只有一个代理写入给定的一组文件。只有在各部分之间的接口写好并测试之后，才开始并行构建。', 'architecture/agentready'],
    ['agents', '代理的报告是一项声明。交回的任何东西，在其证据由产出它的代理之外的某个东西重新运行之前，都不被接受。', 'quality/gaming'],
    ['agents', '协调代理可以拆分、分派、检查和询问。它绝不决定想要什么、批准证明、调低等级或授予访问权限。它的限制是凭据，每次运行都有一个具名的人负责。', 'security/agentsec'],
    ['agents', '一份书面的触发条件清单把决策交给具名的人。等待期间默认是停止，没有答复绝不等于同意。', 'orientation/cycle'],
    ['agents', '每个问题都连同本应最早拦住它的阶段一起归档。出现两次的问题变成永久性的检验，每个赌注小组评审一次方法本身。', 'quality/review']
  ];
  const GROUPS = { flow: ['核心 · 变更的流动', '八条针对正在变更的东西的规则。在任何适用场景中都绝不放宽。'], watch: ['核心 · 值守', '七条针对已在运行的东西的规则。同样绝不放宽。'], agents: ['核心 · 工作中的代理', '六条关于如何运行代理的规则。2.1 版新增，尚未经过实地检验。'], default: ['默认规则', '四条可由某个具名适用场景调整的规则。请说明你遵循哪个场景。'] };

  window.PATH_METHOD = {
    RULES,
    html(state, stages) {
      const les = k => { const [sid, lid] = k.split('/'), st = stages.find(x => x.id === sid), l = st && st.lessons.find(x => x.id === lid); return l ? `<a href="#${sid}/${lid}">${esc(l.title)}</a>` : ''; };
      const done = RULES.filter((r, k) => state.done['std2/r' + (k + 1)]).length;
      let n = 0;
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">方法</span><span class="pill">本标准第 2 部分</span><span class="pill">版本 ${VERSION}</span><a class="pill" href="#tests">经实地检验后修订</a><a class="pill" href="#agents">工作中的代理</a></div>
        <h1>Tandem</h1><p class="lede">一套供小团队及其代理使用的工作方法。它规定谁对什么负责、每项变更得到多少注意力、在没有任何变更时要值守什么，以及团队度量什么。这是 ${VERSION} 版。<a href="#method/version-history">每个版本改了什么，以及各自检验到什么程度。</a></p></header>
      <section class="block"><h2><small>为什么需要新方法</small>旧方法脚下发生了什么变化</h2>
        <div class="prose" style="max-width:760px"><p>Scrum、Kanban 等方法是在编写代码还是又慢又贵的那一步时设计的。它们配给的是构建。有了代理，构建只需几分钟。现在慢的步骤在它的两侧：决定什么值得构建，以及证明拿回来的东西正确且安全。</p>
        <p>Tandem 改为配给这两者。它在需要决定或判断的节点上留一个人，在其他所有地方让所有人都让开。</p></div></section>
      <section class="block"><h2><small>范围</small>它适合谁，如何适合</h2><figure class="demo" data-demo="profiles"></figure>
        <div class="tablewrap"><table class="plan"><tr><th>不涵盖</th><th>改为怎么做</th></tr>${NOTCOVERED.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>形态</small>三个循环，一个套一个</h2><figure class="demo" data-demo="threeLoops"></figure></section>
      <section class="block"><h2><small>另一半</small>值守</h2><figure class="demo" data-demo="watch"></figure></section>
      <section class="block"><h2><small>2.1 版新增</small>代理如何组织</h2>
        <p style="max-width:760px">工作被切成适合一个代理的任务包。协调代理把它们分发出去，检查交回的东西，并在九个具名的触发条件处停下来询问人。每个阶段都有回头路，每个发现的问题都会永久性地改变某样东西。</p>
        <a class="next" href="#agents"><span class="eyebrow">第 2 部分（续）</span><b>工作中的代理</b><span>每个阶段的反馈、任务大小规则、协调代理、何时由人决定，以及我们已知的每一个薄弱点。</span></a></section>
      <section class="block"><h2><small>八条原则</small>这套方法相信什么</h2>
        <ol class="moves seven">${PRINCIPLES.map(p => `<li><b>${esc(p[0])}</b><span>${esc(p[1])}</span></li>`).join('')}</ol></section>
      <section class="block"><h2><small>人</small>四顶帽子和代理</h2>
        <p style="max-width:760px">基本单位是<strong>小组</strong>（pod）：二到五人，一次只做一个赌注。角色是帽子，不是职位，一个人可以戴好几顶。有两条限制：凡是敏感的东西，构建者和验证者是不同的人；没有人独自评判自己的赌注。设计、研究和值班（on-call）都是有真实负责人的真实工作；即使它们不是这里的帽子，也要在小组中指明由谁负责。</p>
        <div class="cards">${ROLES.map(r => `<div class="fact"><span class="n" style="font-size:24px">${esc(r[0])}</span><p><strong>${esc(r[1])}</strong> ${esc(r[2])}</p></div>`).join('')}</div>
        <div class="tablewrap"><table class="plan"><tr><th>周期的阶段</th><th>由谁负责</th><th>由谁执行</th><th>由什么检查</th></tr>${RACI.map((r, k) => `<tr><td><b>${k + 1} · ${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>注意力</small>四个风险等级</h2><figure class="demo" data-demo="tiers"></figure></section>
      <section class="block"><h2><small>时间</small>人是慢的那部分，这是有意的</h2>
        <p style="max-width:760px">一项变更等待的已不再是代码生成。在下面的估算中，一项普通变更里机器占不到一小时，其余大部分是人。这是有意的设计：人的时间花在需要决定或判断的地方，别处一概不花。它也指明了工作变慢时该看哪里。</p>
        <figure class="demo" data-demo="cycleTime"></figure>
        <a class="next" href="#estimate"><span class="eyebrow">第 2 部分（续）</span><b>估算一个项目</b><span>从按风险等级统计的切片数，到时间、成本、这些工时是谁的，以及必须具备什么。</span></a></section>
      <section class="block"><h2><small>节奏</small>什么事多久发生一次</h2>
        <div class="tablewrap"><table class="plan"><tr><th>频率</th><th>内容</th><th>方式</th></tr>${CADENCE.map(c => `<tr><td class="num"><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}</table></div>
        <p style="max-width:760px"><strong>紧急通道。</strong>“没有快速通道”并不意味着紧急修复要等。它的意思是修复要过同样的关卡，只是周边的流程从简：两个具名的人、能止住伤害的最小变更、对它可以触及的范围设上限，并在两个工作日内完成完整评审。紧急情况由人宣布，绝不由代理宣布，每一次都要计数。</p>
        <p class="src" style="max-width:760px">没有故事点估算，也没有冲刺承诺。不属于当前赌注的想法，要么塑形成未来的赌注，要么放弃。义务是例外：缺陷、漏洞和对客户的承诺保留在一份清单上，直到兑现为止。</p></section>
      <section class="block" style="max-width:760px"><h2><small>不止一个小组</small>上面的一层</h2>
        <div class="prose"><p>1.0 版止步于小组，这是它在管理方面最大的缺口：HealthCare.gov、TSB 以及检验过的每一种多团队环境都败在这里。当多个小组共享一个产品或一个日期时，增加五样东西。</p>
        <ul><li><strong>一个方向</strong>，覆盖未来六到十二个月，写成文字，赌注对照它来选择。</li><li><strong>一张下注桌：</strong>各小组的赌注由能看到全部赌注的人一起下。</li><li><strong>一位整体负责人，</strong>外加共享的 main 分支和每周一次的集成演示。</li><li><strong>声明的依赖。</strong>赌注写明它需要其他小组提供什么；小组之间的接口是一份契约，其测试由使用方小组批准。</li><li><strong>有下限的固定日期。</strong>当日期无法移动时，顺序是：先是检验，然后是最小范围，然后是日期。是否就绪由不掌管该日期的人判断。</li></ul>
        <p>替换或迁移人们已经在用的系统是另一类工作：列出现有的东西，新旧并行运行，分批迁移用户。“削减范围”绝不意味着拿走用户已经拥有的东西。</p></div></section>
      <section class="block"><h2><small>文书</small>十二样要写下来的东西</h2>
        <div class="tablewrap"><table class="plan"><tr><th>产物</th><th>包含什么</th><th>在哪一课讲</th></tr>${ARTIFACTS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${les(a[2])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>指标</small>小组每周看什么</h2>
        <div class="tablewrap"><table class="plan"><tr><th>指标</th><th>它告诉你什么</th></tr>${NUMBERS.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td></tr>`).join('')}</table></div></section>
      <section class="block"><h2><small>用二十五条规则概括本标准</small>对照它检查你的团队</h2>
        <p style="max-width:760px">二十一条核心规则和四条默认规则。勾选你的团队今天确实做到的，而不是你打算做到的。一个团队遵守每一条核心规则，并遵守默认规则或某个具名适用场景对默认规则的调整版本，就算按本标准工作。</p>
        ${Object.keys(GROUPS).map(g => `<h3 class="h3">${esc(GROUPS[g][0])}</h3><p class="src" style="max-width:760px">${esc(GROUPS[g][1])}</p><ul class="checks std">${RULES.map((r, k) => r[0] !== g ? '' : `<li><label><input type="checkbox" id="std-r${k + 1}" data-ck="std2/r${k + 1}" ${state.done['std2/r' + (k + 1)] ? 'checked' : ''}><span><b>${++n}.</b> ${esc(r[1])} <small>${les(r[2])}</small></span></label></li>`).join('')}</ul>`).join('')}
        <p class="next" id="std-score" aria-live="polite"><span class="eyebrow">符合度</span><b>已遵守 ${done} 条，共 ${RULES.length} 条规则</b><span>从你无法勾选的、编号最小的核心规则开始。</span></p></section>
      <section class="block"><h2><small>它从哪里来</small>Tandem 取了什么，改了什么</h2>
        <div class="tablewrap"><table class="plan"><tr><th>来源</th><th>保留了什么</th><th>为代理改了什么</th></tr>${SOURCES.map(a => `<tr><td><b>${esc(a[0])}</b></td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">Tandem 是本标准自己提出的方案。它的任何版本都没有被真实团队使用过。发现了什么，见<a href="#tests">实地检验</a>；还有什么悬而未决，见<a href="#agents" data-goto="a-weak">薄弱点</a>。</p></section>
      <section class="block" id="version-history"><h2><small>版本</small>版本历史</h2>
        <div class="tablewrap"><table class="plan"><tr><th>版本</th><th>内容</th><th>如何检查</th></tr>${HISTORY.map(h => `<tr><td class="num"><b>${h[0]}${h[0] === VERSION ? ' · 当前' : ''}</b></td><td>${esc(h[1])}</td><td>${esc(h[2])}</td></tr>`).join('')}</table></div></section>
      <nav class="pager"><a href="#map">← 本标准</a><a href="#agents">工作中的代理 →</a></nav></div>`;
    }
  };
})();
