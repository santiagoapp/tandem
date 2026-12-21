// Field tests of the standard, version 1.0: what was tried, what was found, what changed.
// Verdicts are judgments made in hindsight by reviewers briefed to find failures, not proofs.
(function () {
  // [set, case, year, verdict (C caught, L limited, M missed), what the standard lacked]
  const CASES = [
    ['ai', 'Replit 代理删除生产数据库', '2025', 'C', '规则点了这项控制的名，却没说如何强制执行，也没有“冻结”的概念。只有当代理的限制是真实的凭据时才拦得住。'],
    ['ai', '缺少行级安全的 Lovable 应用', '2025', 'L', '不安全的平台默认值从不出现在 diff 中，而且没有要求从外部做滥用测试。'],
    ['ai', 'Tea 应用数据泄露', '2025', 'M', '本标准管的是变更，而不是已经在运行的东西：没有清单、保留期限或下线流程。'],
    ['ai', 'Air Canada 聊天机器人裁决', '2024', 'L', '没有任何内容说明 AI 功能可以陈述或承诺什么，或者由谁为它负责。'],
    ['ai', 'Amazon Q 扩展的 prompt 注入', '2025', 'L', '流水线被当作守卫，从未被当作目标。没有针对工具和扩展的规则。'],
    ['ai', 'Nx “s1ngularity” npm 攻击', '2025', 'L', '0 级自动合并依赖更新，而这正是攻击路径。'],
    ['ai', 'Shai-Hulud npm 蠕虫', '2025', 'L', '同上，再加上长期有效的发布凭据，以及没有应对机密泄露的预案。'],
    ['ai', 'Microsoft 365 Copilot 中的 EchoLeak', '2025', 'M', '没有针对“模型在持有私有数据的同时读取不可信内容”的规则。'],
    ['ai', 'McHire 招聘聊天机器人数据暴露', '2025', 'L', '旧系统和供应商系统不在本标准之内。这个缺陷本身是拦得住的。'],
    ['ai', 'Chevrolet 经销商聊天机器人的“$1 汽车”', '2023', 'M', '对面向公众的助手可以承诺什么没有限制。'],
    ['ai', 'Samsung 源代码被粘贴到 ChatGPT', '2023', 'M', '对发送给第三方模型的数据只字未提。'],
    ['ai', 'Amazon Kiro 生产事故（原因有争议）', '2025', 'L', '没有代理对生产环境采取行动的阶段；代理继承了人的凭据。'],
    ['ai', 'PocketOS 代理事故', '2025', 'L', '规则文件不是控制措施。一个遗留的 token 和备份都在代理够得着的范围内。'],

    ['web3', 'The DAO', '2016', 'L', '对于线上不可逆系统收到的可信公开警告，没有采取行动的义务。'],
    ['web3', 'Parity 多签冻结', '2017', 'M', '没有人验证已部署的状态，而 kill 函数本身就是漏洞。'],
    ['web3', 'Knight Capital', '2012', 'L', '没有证明每台服务器都运行着评审过的构建。回滚让情况更糟。'],
    ['web3', 'Ronin 跨链桥', '2022', 'M', '密钥托管和独立签名者。完全不涉及任何变更。'],
    ['web3', 'Wormhole 跨链桥', '2022', 'L', '据报道，一个安全修复在部署之前就已公开可见。'],
    ['web3', 'Nomad 跨链桥', '2022', 'L', '审计没有绑定到已部署的 commit 及其初始值。'],
    ['web3', 'Euler Finance', '2023', 'M', '审计被当成了证明。没有机器检查的不变量。'],
    ['web3', 'Bybit，经由 Safe 签名界面', '2025', 'M', '签名流程，以及对第三方界面的信任。'],
    ['web3', 'Mango Markets', '2022', 'M', '经济模型和价格喂价的设计，这是任何代码评审都覆盖不到的。'],
    ['web3', 'Curve 与 Vyper 编译器 bug', '2023', 'L', '评审读的是源代码；链上运行的是编译器的产物。'],

    ['ops', 'CrowdStrike 内容更新', '2024', 'L', '内容和配置绕过了代码路径，而且低等级是一次性向所有人发布的。'],
    ['ops', 'GitLab 数据库删除', '2017', 'L', '在生产环境上手工执行命令，以及从未恢复过的备份。'],
    ['ops', 'Equifax 数据泄露', '2017', 'M', '一个没有人在改动的系统从未遇到流水线。补丁没有负责人，也没有截止期限。'],
    ['ops', 'Log4Shell', '2021', 'L', '并非你自己选择的依赖，而且没有紧急通道。'],
    ['ops', 'xz 后门', '2024', 'M', '对上游维护者的信任，以及依赖更新的自动合并。'],
    ['ops', 'SolarWinds', '2020', 'M', '构建系统本身被攻陷。'],
    ['ops', 'Facebook 网络中断', '2021', 'M', '一条运维命令，以及依赖于已损坏系统的恢复工具。'],
    ['ops', 'Cloudflare 正则表达式故障', '2019', 'L', '规则有一条快速通道，且对资源使用没有限制。'],
    ['ops', 'Cloudflare 故障', '2025', 'M', '机器生成的配置被信任并推送到所有地方。'],
    ['ops', 'AWS S3 故障', '2017', 'M', '一个运维工具，对一条命令能移除什么没有限制。'],
    ['ops', 'Heartbleed', '2014', 'M', '资源不足的上游项目，没有模糊测试，没有轮换机密的预案。'],
    ['ops', 'Okta 支持系统入侵', '2023', 'M', '人和服务账号的凭据，以及一个在产品之外的支持系统。'],
    ['ops', 'Codecov 上传器被攻陷', '2021', 'M', '流水线成了被攻击的对象。'],
    ['ops', 'LastPass', '2022', 'M', '一位拥有特权访问权限的人的家用电脑。'],

    ['proj', 'HealthCare.gov 上线', '2013', 'L', '小组之上什么都没有：没有项目群负责人，以及一个带最小范围的法定日期。'],
    ['proj', 'TSB 银行迁移', '2018', 'L', '在迁移中范围是不可变的，而是否就绪由掌管日期的人判断。'],
    ['proj', '英国邮政 Horizon', '1999–2019', 'M', '对受到伤害的用户没有义务。他们的报告没有被计入。'],
    ['proj', 'FBI Virtual Case File', '2005', 'C', '小的、可发布的切片会让它早早暴露。在需要认证的环境中，两天到生产环境是不可能的。'],
    ['proj', 'Quibi', '2020', 'L', '赌注的负责人自己撰写、自己度量、自己评判，无人制衡。'],
    ['proj', 'Google Stadia', '2023', 'M', '一到四周的视野对平台来说是错的，而且没有“对客户的承诺”这个概念。'],
    ['proj', 'Sonos 应用重新发布', '2024', 'L', '“削减范围”被理解为允许移除人们已经拥有的功能。'],
    ['proj', 'Knight Capital，流程方面', '2012', 'C', '分阶段发布和演练过的停止本可以拦住它。没有指定事故指挥官。'],
    ['proj', 'Boeing 737 MAX 软件流程', '2018–19', 'M', '验证者没有独立于商业压力，风险等级只定了一次，从未重新审视。']
  ];
  const SETS = { ai: 'AI 时代的事故', web3: 'Web3 与金融科技', ops: '运维与安全', proj: '项目与产品' };
  const V = { C: '拦住', L: '减轻', M: '漏掉' };

  // Audits of real projects: rule -> [SQLite, Kubernetes, Linux, Uniswap v4, Bitwarden, Cal.com]  K keeps, P partly, B breaks, ? cannot tell
  const AUDIT_P = ['SQLite', 'Kubernetes', 'Linux 内核', 'Uniswap v4', 'Bitwarden', 'Cal.com'];
  const AUDIT = [
    ['1 · 一个赌注一个指标', 'BPB???'], ['2 · 带可运行检验的规格', 'PPBPPP'], ['3 · 测试先获批，再锁定', 'BPBBBB'], ['4 · 一个具名的人负责', 'KKKKKK'],
    ['5 · 声明的等级决定评审', 'BPPBPP'], ['6 · 作者绝不是唯一的评审者', 'PKPKKK'], ['7 · main 可发布，两天到生产环境', 'PBBBPK'], ['8 · 任何人都不能跳过的安全检查', 'PKBPPP'],
    ['9 · 代理只有最小权限', 'PPP?PP'], ['10 · 分阶段且可逆', 'PKPBKP'], ['11 · 对照目标监视生产环境', 'BPB?PP'], ['12 · 每起事故都变成一条测试或规则', 'KPPPPP'], ['13 · 每周接触一位用户', 'P?????']
  ];
  // Hard contexts: [setting, verdict, biggest misfit]
  const CONTEXTS = [
    ['一家受监管银行的支付系统', '可以，但要用改动很大的适用场景', '构建者不得发布自己的变更，任何等级都不得在无人批准的情况下合并。强制要求的工作不能放弃或削减。'],
    ['一台带固件的医疗设备', '不能作为正式备案的生命周期', '不允许在真实用户身上学习。风险是按系统、依危害来分类的，而不是按变更、由其作者来分类。'],
    ['通过应用商店发布的单人开发者', '可以，但要用一个适用场景', '商店发布无法回滚，这使每次发布都是最高等级，而该等级需要第二个人。'],
    ['找到产品与市场契合点之前的两位创始人', '可以，用改动较小的适用场景', '在只有十个用户时，一个指标、预发布环境和书面目标都是噪音。锁定的测试对用完即弃的原型是一种负担。'],
    ['一个机器学习团队', '可以，但要用改动很大的适用场景', '没有容纳“预期会失败的工作”的位置，而且测试无法成为模型的契约。'],
    ['一家持续运营型游戏的工作室', '部分', '“好玩”不是一个指标，主机认证需要好几天，美术和设计在周期中没有位置。'],
    ['一个志愿者开源库', '不能作为方法', '没有赌注，没有负责人，没有付费的节奏。评审者的注意力是稀缺的东西，而贡献者是陌生人。'],
    ['一个 40 个团队的组织', '没有小组之上的那一层就不行', '没有任何东西协调各小组，而“削减范围，绝不动日期”与合同相冲突。'],
    ['一个分析团队', '可以，用改动最小的适用场景', '失败的表现是看似合理的错误数字，而且悄无声息。临时性的问题不是赌注。']
  ];
  // What changed in version 2, and the evidence for each change
  const CHANGES = [
    ['新增“值守”：针对已在运行的东西的九项常设职责和七条核心规则', '许多真实事故以及大部分损失的资金，都不涉及代码变更：被盗的密钥、配置推送、运维命令、被遗忘的数据、未打补丁的系统。'],
    ['最小权限现在涵盖人、服务账号和流水线，并且必须是凭据，而不是指令', 'Ronin、Bybit、Okta、LastPass。在两起代理事故中，规则文件就是那个失效的控制措施。'],
    ['依赖更新从 0 级中移除；增加了冷却期和锁定版本', '0 级会自动合并它们，而这正是 xz 后门和 2025 年 npm 蠕虫所走的路径。'],
    ['配置、内容、功能开关和运维命令都是变更，没有快速通道', 'CrowdStrike、Cloudflare 两次、Facebook、AWS S3。'],
    ['等级有一个下限，由变更触及的内容决定，包括它触达多少用户', '等级是自行声明的，并且忽视了爆炸半径。一次覆盖全部设备的内容更新是 0 级或 1 级。'],
    ['3 级的证明是机器检查的不变量、对确切已部署 commit 的审计，以及发布后的检查', '在 Euler、Nomad 和 The DAO，审计都做了，却都失败了。在 Knight、Parity 和 Nomad，运行的东西并不是评审过的东西。'],
    ['上限和暂停是常设的控制措施，而不是发布步骤', '在 web3 和金融科技的各起损失事件中，唯一可靠地起到作用的条款。'],
    ['为 AI 功能设输出契约，并为发送给模型提供商的数据设一条规则', 'Air Canada、Chevrolet 聊天机器人、EchoLeak、Samsung。'],
    ['对任何可信的警告在一天之内作出决定；对受到伤害的人负有义务', 'The DAO、Parity、Knight、Equifax；英国邮政 Horizon 丑闻。'],
    ['“测试先获批并锁定”变成了“证明不能被受检查的一方削弱”', '六个成功的项目中没有一个先锁定测试；它们全都有独立的验证。在真实构建实验中，一位验证者批准了一条从未运行过的、有问题的测试。'],
    ['“两天到生产环境”变成了“两天内在 main 上得到证明，发布渠道允许多快就多快发布”', '对应用商店、主机构建、固件和智能合约来说不可能做到，而且它与本标准自己的 3 级相矛盾。'],
    ['每个赌注一个指标，变成了一个主指标加护栏指标；义务不是赌注', 'Mango、Quibi 和 Boeing 表明，单一指标可能指向错误的方向。漏洞和法律方面的工作不能像想法一样被放弃。'],
    ['写明的范围、六种适用场景，以及一份不涵盖内容的清单', '在九种真实环境中，没有一种可以按原文采用。'],
    ['小组之上的一层', 'HealthCare.gov、TSB 和 40 个团队的环境，都败在 1.0 版沉默的地方。'],
    ['单人路径不再允许模型在敏感工作上替代第二个人', '它与“作者绝不是唯一的评审者”这条规则相矛盾。'],
    ['冷评审必须由一个不同的模型在干净的上下文中进行，每个发现的问题都要答复', '在真实构建实验中，它在通过了所有测试的构建里发现了经确认的高严重性缺陷。']
  ];
  // Live experiment results are filled in below once scoring is complete.
  const LIVE = window.__LIVE__ || [];

  const D = window.PATH_DEMOS || (window.PATH_DEMOS = {});
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  D.fieldCases = el => {
    let set = 'all', ver = 'all';
    el.innerHTML = `<div class="hd">${CASES.length} 个真实案例对照 1.0 版</div><p class="goal">每个案例都先根据公开来源做了研究，然后由一位被要求找出本标准在哪里失效的评审者逐条规则评判。“拦住”需要有一个本可以阻止它的具体机制，而不是一条听起来相关的规则。</p>
      <div class="ctl wrap" data-g="set"><button class="btn" data-v="all">全部类别</button>${Object.keys(SETS).map(k => `<button class="btn" data-v="${k}">${esc(SETS[k])}</button>`).join('')}</div>
      <div class="ctl wrap" data-g="ver"><button class="btn" data-v="all">全部结论</button>${Object.keys(V).map(k => `<button class="btn" data-v="${k}">${V[k]}</button>`).join('')}</div>
      <p class="src" aria-live="polite"></p><div class="tablewrap"><table class="plan cases"></table></div>`;
    const tb = el.querySelector('table'), note = el.querySelector('p.src');
    function draw() { const rows = CASES.filter(c => (set === 'all' || c[0] === set) && (ver === 'all' || c[3] === ver));
      const n = k => rows.filter(c => c[3] === k).length;
      note.textContent = `显示 ${rows.length} 个案例：拦住 ${n('C')} 个，减轻 ${n('L')} 个，漏掉 ${n('M')} 个。`;
      tb.innerHTML = `<tr><th>案例</th><th>结论</th><th>1.0 版缺少什么</th></tr>` + rows.map(c => `<tr><td><b>${esc(c[1])}</b><br><span class="src">${esc(SETS[c[0]])} · ${esc(c[2])}</span></td><td><span class="vd ${c[3]}">${V[c[3]]}</span></td><td>${esc(c[4])}</td></tr>`).join('');
      el.querySelectorAll('.ctl[data-g] .btn').forEach(b => { const on = b.dataset.v === (b.parentNode.dataset.g === 'set' ? set : ver); b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); }); }
    el.addEventListener('click', ev => { const b = ev.target.closest && ev.target.closest('.ctl[data-g] .btn'); if (!b) return; if (b.parentNode.dataset.g === 'set') set = b.dataset.v; else ver = b.dataset.v; draw(); });
    draw();
  };

  window.PATH_FIELD = { CASES, SETS, V, AUDIT, AUDIT_P, CONTEXTS, CHANGES,
    html() {
      const n = k => CASES.filter(c => c[3] === k).length, L = window.PATH_LIVE || {};
      const cell = ch => `<td class="au ${ch === '?' ? 'unk' : ch}">${{ K: '遵守', P: '部分', B: '违反', '?': '未知' }[ch]}</td>`;
      return `<div class="col wide" style="--line:var(--signal)">
      <header class="st-head"><div class="meta"><span class="pill solid">实地检验</span><span class="pill">针对 1.0 版</span><span class="pill">2026 年 12 月</span></div>
        <h1>当本标准遇上真实案例时发生了什么</h1><p class="lede">1.0 版用四种方式做了检验：对照有记录的事故，对照成功项目的实际做法，对照它并非为之编写的环境，以及一次真实实验，让代理在使用和不使用周期的情况下构建同一项功能。它表现很差，但差得有用。2.0 版就是结果，后续版本在它之上构建。</p></header>
      <section class="block"><div class="cards four"><div class="fact"><span class="n">${n('C')} / ${CASES.length}</span><p>个真实事故是 1.0 版本可以干净利落地拦住的。另有 ${n('L')} 个它本可以减轻。${n('M')} 个它会漏掉。</p></div>
        <div class="fact"><span class="n">1 / 13</span><p>条规则被接受审计的全部六个成功项目遵守：每项变更都有一个具名的人负责。</p></div>
        <div class="fact"><span class="n">0 / 9</span><p>种真实环境可以按原文采用 1.0 版。</p></div>
        <div class="fact"><span class="n">${esc(L.headline || '…')}</span><p>${esc(L.headlineText || '')}</p></div></div></section>
      <section class="block"><h2><small>检验 1</small>真实事故，事后回看</h2><figure class="demo" data-demo="fieldCases"></figure>
        <div class="prose" style="max-width:760px"><p><strong>漏掉的案例有什么共同点。</strong>1.0 版管的是变更的流动，对系统的常态只字未提。大部分损失的资金和大部分故障，都来自没有人通过流水线去改动的东西：密钥及其持有者、在代码路径之外推送的配置和内容、运维人员敲下的命令、旧系统和旧数据、陌生人编写的依赖，以及没有人有义务采取行动的警告。</p>
        <p><strong>什么站住了。</strong>分阶段、有上限、可暂停的发布，是唯一一条反复显示本可以起作用的规则。代理的最小权限在三个 AI 时代的案例中很有力。一条尝试读取其他用户记录的测试，本可以拦住这组案例中唯一的那个经典应用缺陷。</p>
        <p><strong>什么从未起过作用。</strong>在这些事故中，“每个赌注一个指标”“每周接触一位用户”和“一个具名的人”从未阻止过任何事。它们可能仍然是对的；这些案例无法证明这一点。</p></div></section>
      <section class="block"><h2><small>检验 2</small>六个成功的项目，对照规则审计</h2>
        <div class="tablewrap"><table class="plan audit"><tr><th>1.0 版规则</th>${AUDIT_P.map(p => `<th>${esc(p)}</th>`).join('')}</tr>${AUDIT.map(r => `<tr><td><b>${esc(r[0])}</b></td>${[...r[1]].map(cell).join('')}</tr>`).join('')}</table></div>
        <div class="prose" style="max-width:760px"><p>仅依据公开证据；“未知”表示从外部无法看到。Cal.com 按其截至 2026 年 4 月的公开仓库评判。</p>
        <p>这些项目发布的是别人运行而自己无法召回的东西，这是 1.0 版从未考虑过的。六个项目中没有一个在构建之前批准并锁定测试。它们全都具备那条规则想要达到的东西：不只来自构建方的证明。没有一个允许代理独自合并。有几个做了本标准没有要求、却应该要求的事：兼容性承诺、漏洞报告的私密渠道、持续的模糊测试，以及绑定到冻结版本的审计。</p></div></section>
      <section class="block"><h2><small>检验 3</small>九种它并非为之编写的环境</h2>
        <div class="tablewrap"><table class="plan"><tr><th>环境</th><th>可以采用吗？</th><th>最大的不适配</th></tr>${CONTEXTS.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}</table></div>
        <p class="src" style="max-width:760px">案头评审，由扮演各环境中资深从业者的评审者完成，并在适用之处对照已公布的法规和商店政策做了核对。没有咨询任何真实团队。</p></section>
      <section class="block"><h2><small>检验 4</small>一次真实实验：同一项功能，构建了 ${esc(String(L.builds || ''))} 次</h2>${L.html || ''}</section>
      <section class="block"><h2><small>结果</small>第 2 版改了什么</h2>
        <div class="tablewrap"><table class="plan"><tr><th>变更</th><th>支持它的证据</th></tr>${CHANGES.map(c => `<tr><td><b>${esc(c[0])}</b></td><td>${esc(c[1])}</td></tr>`).join('')}</table></div>
        <a class="next" href="#method"><span class="eyebrow">本标准第 2 部分</span><b>阅读 Tandem ${(window.TANDEM || {}).version || ''} 版</b><span>二十一条核心规则、四条默认规则、六种适用场景和值守。</span></a></section>
      <section class="block" style="max-width:760px"><h2><small>如实说明局限</small>这些检验能说明什么、不能说明什么</h2><div class="prose">
        <ul><li><strong>事后回看既会美化，也会苛责。</strong>判断一条规则“本可以”阻止一起过去的事故，是一种观点。评审者被要求保持怀疑，而案例的选择部分是因为它们看起来对本标准很难。</li>
        <li><strong>这些检验是由 AI 代理执行的，</strong>而不是由亲历这些事件的工程师。事实对照公开来源做了核对，无法确认的条目已做标记；有几份原始文件无法打开。</li>
        <li><strong>之后的版本都没有这样检验过。</strong>2.0 版是根据这些发现写成的，2.1 和 2.2 在它之上构建。它在一组新案例上是否会表现更好，尚不清楚。</li>
        <li><strong>两个版本都没有被真实团队使用过。</strong>这套方法是否能帮助人们交付产品，仍是一个悬而未决的问题。</li>
        <li><strong>真实实验规模很小：</strong>一项功能、一类任务、一个模型家族，而且“人”的步骤是由 AI 扮演的。</li></ul></div></section>
      <nav class="pager"><a href="#method">← 方法</a><a href="#path">核心路径 →</a></nav></div>`;
    } };
})();
