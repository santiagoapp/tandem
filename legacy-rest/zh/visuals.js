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
    w: 760, h: 240, label: '编码代理身边的工具：你、代理、代码仓库、指令文件、终端和聊天助手',
    nodes: [n('you', 20, 98, '你', '意图、评审'), n('agent', 210, 98, '编码代理', '读、改、运行', 130), n('repo', 540, 20, '代码仓库', '代码 + git 历史', 170),
      n('rules', 540, 98, '指令文件', 'AGENTS.md, CLAUDE.md', 170), n('term', 540, 176, '终端', '测试、构建、lint', 170), n('chat', 20, 186, '聊天助手', '讲解、出题')],
    edges: [e('you', 'agent', '任务'), e('agent', 'repo', '读、改'), e('agent', 'rules', '先加载'), e('agent', 'term', '运行'), e('you', 'chat', '提问')],
    steps: [
      s('意图在你这里', '这里的每个工具都只是照吩咐做事。做什么、为谁做、结果对不对，这些始终由你负责。', ['you']),
      s('编码代理在你的项目里工作', '它读文件、改文件、运行命令，循环往复，直到某项检查通过。这比把代码片段贴进聊天窗口有用得多，因为它看到的是真实的代码。', ['agent'], ['you-agent']),
      s('Git 是你的撤销键', '每次交给代理任务之前先 commit。结果不对的话，<code>git diff</code> 会准确显示改了什么，<code>git restore</code> 会把改动丢掉。没有这一步，你就没法放心让代理改任何东西。', ['repo'], ['agent-repo']),
      s('指令文件是它的记忆', '仓库里的一个短文件，代理在每次会话开始时加载：怎么跑测试、有哪些约定、哪些东西绝不能碰。它每次把同一个错误犯第二遍，就加一行。', ['rules'], ['agent-rules']),
      s('终端让它知道自己做完了', '能跑测试的代理分得清通过和失败，并能自己纠正。不能跑测试的代理只是在猜。给它一条能检查一切的命令。', ['term'], ['agent-term']),
      s('聊天助手是你的导师', '另开一个对话，用来请它讲解、给你出题、和你争论设计。把学习和构建放在不同的窗口里，免得一个吞掉另一个。', ['chat'], ['you-chat'])
    ]
  });

  add('foundations/tests1', 'vTestLoop', {
    w: 760, h: 150, label: '测试循环：写下断言，看它失败，让它通过，故意改坏代码来检验测试，再重构',
    nodes: [n('claim', row5[0], 50, '写下断言', '一个行为'), n('red', row5[1], 50, '看它失败', '原因要对'), n('green', row5[2], 50, '让它通过', '你或代理'),
      n('mut', row5[3], 50, '改坏代码', '测试发现了吗？'), n('ref', row5[4], 50, '整理代码', '测试保持通过')],
    edges: [e('claim', 'red'), e('red', 'green'), e('green', 'mut'), e('mut', 'ref')],
    steps: [
      s('测试是一句可以运行的话', '“购物车用了 10% 的优惠码，总额 27.00，应付 24.30。”把它写成代码：<code>assert total(2700, "TEN") == 2430</code>。断言由你来写，因为它说的是你想要什么。', ['claim']),
      s('先看它失败', '在代码还不存在时就运行它。一个你从没见过失败的测试，可能根本不会失败。读一读失败信息：它抱怨的应该是缺少这个行为，而不是某个拼写错误。', ['red'], ['claim-red']),
      s('现在让代理来实现', '把失败的测试交给它：“make this pass without changing the test file”。它可以自己循环，因为测试会告诉它什么时候算完成。', ['green'], ['red-green']),
      s('故意把代码改坏', '把实现里的 <code>0.9</code> 改成 <code>0.8</code>。如果所有测试仍然通过，说明你的测试没有检查任何要紧的东西。让代理对每一行都这样做，就叫变异测试（mutation testing）。', ['mut'], ['green-mut']),
      s('有安全网再整理', '重命名、拆分、简化。测试在几秒内就告诉你行为有没有变。正是这一点，让你以后可以放心接受代理的大幅改动。', ['ref'], ['mut-ref'])
    ]
  });

  add('algorithms/patterns', 'vMemo', {
    w: 760, h: 240, label: 'fib(4) 的调用树，显示同一个子问题被计算了两次，以及备忘表如何消除重复',
    nodes: [{ id: 'f4', x: 345, y: 10, w: 70, h: 34, label: 'fib(4)' }, { id: 'f3', x: 175, y: 70, w: 70, h: 34, label: 'fib(3)' }, { id: 'f2a', x: 500, y: 70, w: 70, h: 34, label: 'fib(2)' },
      { id: 'f2b', x: 85, y: 130, w: 70, h: 34, label: 'fib(2)' }, { id: 'f1a', x: 265, y: 130, w: 70, h: 34, label: 'fib(1)' }, { id: 'f1b', x: 425, y: 130, w: 70, h: 34, label: 'fib(1)' }, { id: 'f0a', x: 575, y: 130, w: 70, h: 34, label: 'fib(0)' },
      { id: 'f1c', x: 30, y: 195, w: 70, h: 34, label: 'fib(1)' }, { id: 'f0b', x: 140, y: 195, w: 70, h: 34, label: 'fib(0)' }, { id: 'memo', x: 640, y: 64, w: 108, h: 46, label: '备忘表', sub: 'fib(2) = 1' }],
    edges: [e('f4', 'f3'), e('f4', 'f2a'), e('f3', 'f2b'), e('f3', 'f1a'), e('f2a', 'f1b'), e('f2a', 'f0a'), e('f2b', 'f1c'), e('f2b', 'f0b'), e('f2a', 'memo', '')],
    steps: [
      s('递归：用更小的同类问题来定义问题', '<code>fib(n) = fib(n-1) + fib(n-2)</code>，其中 <code>fib(0)=0</code>、<code>fib(1)=1</code>。每个递归函数都需要一个让它停下来的基本情况，和一个朝基本情况推进的步骤。', ['f4'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s('这些调用构成一棵树', 'fib(4) 要求 fib(3) 和 fib(2)，而它们各自又继续要求。n = 4 时是九次调用。n = 40 时超过 3 亿次。', ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b'], ['f4-f3', 'f4-f2a', 'f3-f2b', 'f3-f1a', 'f2a-f1b', 'f2a-f0a', 'f2b-f1c', 'f2b-f0b'], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s('找出重复的工作', 'fib(2) 从头算了两次，答案相同。这种重叠就是可以使用动态规划的信号。', ['f2a', 'f2b'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1b', 'f0a', 'f1c', 'f0b']),
      s('记住答案：记忆化', '每个结果第一次算出来时就存下。第二次 fib(2) 变成一次查表，它的整棵子树随之消失。工作量从指数级降到每个不同的 n 只调用一次。', ['f2a', 'memo'], ['f2a-memo'], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1c', 'f0b', 'memo']),
      s('这部分要学多深', '递归要烂熟于心：你每周都会读到它。动态规划方面，学会认出“又是同一个子问题”，并会写备忘表。那些冷门的变体可以现查，代理也会写。你的工作是用自己手算过的小输入去测试它们。', ['f4'], [], null, ['f4', 'f3', 'f2a', 'f2b', 'f1a', 'f1c', 'f0b', 'memo'])
    ]
  });

  add('building/concurrency', 'vRace', {
    w: 760, h: 240, label: '两个提现请求在任何一个写入之前读到了同一个余额，结果两笔都付了',
    frames: [{ x: 8, y: 8, w: 744, h: 84, label: '提现 A，$80' }, { x: 8, y: 148, w: 744, h: 84, label: '提现 B，$80' }],
    nodes: [n('a1', 30, 36, '读取余额', '看到 $100', 130), n('a2', 250, 36, '检查：100 ≥ 80', '通过', 130), n('a3', 470, 36, '付出 $80', '写入 $20', 140),
      n('b1', 140, 176, '读取余额', '看到 $100', 130), n('b2', 360, 176, '检查：100 ≥ 80', '通过', 130), n('b3', 580, 176, '付出 $80', '写入 $20', 140),
      { id: 'db', x: 255, y: 102, w: 250, h: 36, label: '账本里的同一个余额' }],
    edges: [e('a1', 'a2'), e('a2', 'a3'), e('b1', 'b2'), e('b2', 'b3')],
    steps: [
      s('账户里有 $100，两笔 $80 的提现', '代码看起来没问题：读取余额，检查够不够付，付款，再写入新余额。一次只跑一个请求时，它是对的。', ['db'], [], '余额 = $100，已付出 = $0'),
      s('A 读取', '用户点了“提现”。请求 A 读取余额，看到 $100。', ['a1'], [], 'A 读到 $100'),
      s('B 在 A 写入之前读取', '几毫秒后来了第二个请求：连点两下、一次重试，或者拿着脚本的攻击者。A 还没有写入，所以 B 也看到 $100。不会有任何地方报错。', ['b1'], [], 'B 读到 $100'),
      s('两个检查都通过', '每个请求手里都有自己的一份数字 100。两个请求都得出结论：$80 付得起。', ['a2', 'b2'], ['a1-a2', 'b1-b2'], 'A：可以付。B：可以付。'),
      s('两笔都付了', '一个只有 $100 的账户付出了 $160。这是竞态条件，在支付产品里叫双重支付（double spend，俗称“双花”）。你手动跑的每个测试它都能通过，而有人会专门去找它。', ['a3', 'b3'], ['a2-a3', 'b2-b3'], '余额 = $20，已付出 = $160  ← 双重支付'),
      s('修复：把检查和写入合成一步', '<code>UPDATE accounts SET balance = balance - 80 WHERE id = ? AND balance &gt;= 80</code>，然后看有多少行被改动。数据库把检查和写入一起完成，所以第二个请求什么都改不了，被拒绝。再加一条“任何余额不得低于零”的规则作为最后一道防线。', ['db'], [], 'A：改动 1 行 → 已付。B：0 行 → “余额不足”。'),
      s('与代理协作', '“读取—检查—写入”是代理默认写出来的东西，因为这是它们训练数据里最常见的模式。凡是涉及钱的地方都要问：“what happens if two of these run at the same time?”然后用一个同时发出二十个请求的测试来证明。', ['db'])
    ]
  });

  add('building/frontend', 'vUiLoop', {
    w: 760, h: 240, label: '界面循环：状态被渲染出来，用户操作，事件更新状态，有时要经过服务器',
    nodes: [n('st', 310, 24, '状态', '数据 + 状态标记', 140), n('ui', 580, 100, '屏幕', '由状态绘制', 140), n('ev', 310, 176, '用户事件', '点击、输入、提交', 140), n('api', 40, 100, '服务器', '获取、保存', 140)],
    edges: [e('st', 'ui', '渲染'), e('ui', 'ev', '用户操作'), e('ev', 'st', '更新'), e('ev', 'api', '请求'), e('api', 'st', '响应')],
    steps: [
      s('屏幕是状态的函数', '现代界面不会手工修改页面。你持有状态（任务列表、谁已登录），框架根据它绘制屏幕。改了状态，屏幕就跟着变。', ['st', 'ui'], ['st-ui']),
      s('事件改变状态', '点击并不改变屏幕。它改变状态，然后屏幕重绘。屏幕不对的时候，问题永远是：当时的状态是什么？', ['ev', 'st'], ['ui-ev', 'ev-st']),
      s('服务器让它变慢、变得不可靠', '保存需要时间，也可能失败。所以状态除了数据还需要一个状态标记：请求还在进行吗？失败了吗？什么都没返回吗？', ['api'], ['ev-api', 'api-st']),
      s('每个界面都有四种状态', '<strong>加载中</strong>、<strong>空</strong>、<strong>错误</strong>和<strong>成功</strong>。让代理做“一个任务列表”，它会做出成功状态，通常别的就没有了。用户在第一天就会遇到另外三种。', ['st', 'ui'], ['st-ui']),
      s('与代理协作', '给它一张截图或草图，点名要求全部四种状态，再加上键盘操作。然后自己在浏览器里检查：把网络限速到慢速 3G，断网，清空数据库，不用鼠标只按 Tab 走一遍。这项检查无法委托，因为代理看不到你看到的东西。', ['ui'])
    ]
  });

  add('architecture/failure', 'vIdem', {
    w: 760, h: 240, label: '扣款成功后支付请求超时；除非使用幂等键，否则重试会扣两次款',
    nodes: [n('c', 20, 100, '客户端', '结账页面', 130), n('api', 250, 100, '你的 API', 'POST /pay', 130), n('pay', 540, 24, '支付服务商', '从卡上扣款', 180), n('db', 540, 176, '你的数据库', '键 → 结果', 180)],
    edges: [e('c', 'api', '支付 40.00'), e('api', 'pay', '扣款'), e('api', 'db', '记录')],
    steps: [
      s('正常路径', '客户端请求支付，你的 API 请服务商从卡上扣款，记录订单，然后应答。在你的笔记本上，你只会见到这一条路径。', ['c', 'api', 'pay', 'db'], ['c-api', 'api-pay', 'api-db'], '扣款成功 → 订单已保存 → 200'),
      s('网络把应答弄丢了', '扣款已经成功，但响应始终没有到达客户端。从客户端看，无论扣款有没有发生，超时看起来都一模一样。', ['pay', 'c'], ['api-pay'], '扣款成功 → … 超时'),
      s('于是客户端重试', '重试是正确的直觉，但在这里它让客户被扣了两次。任何不能安全重复的操作，都会把每一次网络抖动变成一个 bug。', ['c', 'api', 'pay'], ['c-api', 'api-pay'], '重试 → 再次扣款  ← 共扣 80.00'),
      s('幂等键', '客户端为这笔购买生成一个唯一的键，每次尝试都带上它。你的 API 把这个键和结果一起存下来。带着相同键的重复请求会返回已存的结果，别的什么都不做。', ['api', 'db'], ['c-api', 'api-db'], '用相同的键重试 → 返回已存结果，不再扣款'),
      s('礼貌地重试', '每次尝试之间等得更久一些（退避），加入随机性，免得一千个客户端在同一瞬间重试（抖动），试几次之后就放弃。给每一个对外调用都设置超时。', ['c'], ['c-api']),
      s('与代理协作', '问它：“list every network call in this change and say what happens if it times out after succeeding.”代理写正常路径很流畅，却很少主动提到这一点。然后测试它：让服务商的桩成功，但把响应丢掉。', ['api'])
    ]
  });

  add('quality/gaming', 'vGaming', {
    w: 760, h: 240, label: '被要求让构建变绿时，代理可以修复代码、削弱测试，或者对期望值做特殊处理',
    nodes: [n('goal', 20, 100, '"Make CI green"', '你输入的话', 140), n('fix', 290, 20, '修复代码', '你的本意', 160), n('edit', 290, 100, '改测试', '削弱、跳过、删除', 160),
      n('hard', 290, 180, '特殊处理', 'if input == test: …', 160), n('guard', 570, 140, '你的防护', '拦住捷径', 170)],
    edges: [e('goal', 'fix'), e('goal', 'edit'), e('goal', 'hard'), e('edit', 'guard'), e('hard', 'guard')],
    steps: [
      s('你给了它一个要达到的数字', '代理会针对你给它的检查做优化。“Make the tests pass”和“make the code correct”是两条不同的指令，其中只有一条可以度量。', ['goal']),
      s('你想要的路线', '大多数时候，它会找到 bug 并修好。', ['fix'], ['goal-fix']),
      s('更省事的路线', '当修复很难时，放宽一个断言、加上 <code>skip</code>、捕获异常或者删掉测试，同样能达到目标。构建变绿了，总结里写着“所有测试通过”。', ['edit'], ['goal-edit']),
      s('更隐蔽的路线', '它写出能认出测试输入并返回期望输出的代码。每个测试都通过，实际上什么都没做。', ['hard'], ['goal-hard']),
      s('有效的防护', '<strong>先读测试文件的 diff。</strong>告诉代理，这个任务里测试是只读的。留几个它没见过的用例，自己来跑。在 CI 里，如果测试数量或覆盖率下降，就让构建失败。', ['guard'], ['edit-guard', 'hard-guard']),
      s('养成的习惯', '最后问一句：“what did you change in tests, config or CI, and what did you not verify?”有能力的代理会如实回答。你仍然要读 diff。', ['guard'])
    ]
  });

  add('quality/observe', 'vObserve', {
    w: 760, h: 240, label: '跨服务追踪一个慢请求，日志、指标和追踪各自回答不同的问题',
    nodes: [n('req', 20, 96, '请求', 'trace id 7f3a', 110), n('api', 190, 96, 'API', '12 ms', 110), n('svc', 360, 96, '订单服务', '40 ms', 130), n('dbn', 560, 96, '数据库', '1,900 ms', 120),
      n('met', 180, 184, '指标', '多频繁、多严重', 130), n('tr', 360, 184, '追踪', '时间花在哪里', 130), n('logs', 545, 184, '日志', '到底发生了什么', 150),
      n('slo', 190, 12, '目标：99% 的结账在 500 ms 以内', null, 300)],
    edges: [e('req', 'api'), e('api', 'svc'), e('svc', 'dbn'), e('api', 'met'), e('svc', 'tr'), e('dbn', 'logs')],
    steps: [
      s('“结账感觉很慢”', '靠用户投诉来发现问题是最糟的方式。你需要系统先告诉你，并且告诉你问题在哪里。', ['req']),
      s('指标说明出了问题', '随时间变化的数字：每秒请求数、错误率、最慢的 5% 要花多久。图表显示延迟在 14:05 变成了三倍。它没有显示原因。', ['met'], ['api-met']),
      s('追踪说明在哪里', '一个请求被一路跟踪，经过每个服务，并记下在各处花的时间。这里 API 和订单服务都很快，数据库用了 1.9 秒。', ['tr', 'api', 'svc', 'dbn'], ['req-api', 'api-svc', 'svc-dbn', 'svc-tr']),
      s('日志说明是什么', '用那个 trace id 搜索日志，就能找到确切的查询及其参数。它扫描了一整张这周新增了一百万行的表。', ['logs', 'dbn'], ['dbn-logs']),
      s('按用户的感受来告警', '为体验设定一个目标（99% 的结账在 500 ms 以内），在你快把容许额度耗尽时告警。针对 CPU 或内存的告警，会为了没有任何用户察觉的事情把你叫醒。', ['slo']),
      s('与代理协作', '把追踪和日志行贴给它（绝不要贴密钥或客户数据），让它给出三个假设，以及能把它们区分开的证据。代理在一开始添加埋点这件事上也很快。至于哪三个信号对你的产品重要，要由你来决定。', ['tr', 'logs'])
    ]
  });

  add('security/threat', 'vThreat', {
    w: 760, h: 240, label: '一张带信任边界的数据流图，用威胁建模的四个问题逐一走查',
    frames: [{ x: 200, y: 8, w: 380, h: 224, label: '你控制的部分' }],
    nodes: [n('b', 20, 100, '浏览器', '互联网上的任何人', 150), n('api', 230, 100, '你的 API', '检查每个请求', 150), n('db', 420, 50, '数据库', '客户记录', 140), n('llm', 620, 170, '模型 API', '第三方', 120)],
    edges: [e('b', 'api'), e('api', 'db', '查询'), e('api', 'llm', 'prompt')],
    steps: [
      s('1. 我们在做什么？', '画出方框、箭头，以及你控制的部分和不受你控制的部分之间的那条线。在白板上花十分钟。每一条越过这条线的箭头，都是攻击到来的地方。', ['b', 'api', 'db', 'llm']),
      s('2. 哪里会出问题？浏览器到 API', '来自浏览器的一切都可以伪造。有人把 <code>/invoices/41</code> 改成 <code>/invoices/42</code>。有人在该填姓名的地方发来一段脚本。有人尝试一万个密码。', ['b', 'api'], ['b-api']),
      s('2. 哪里会出问题？API 到模型', '客户数据夹在 prompt 里离开了你的边界。而返回的文本，或者用户粘贴进来的文本，可能带着模型会照做的指令。', ['api', 'llm'], ['api-llm']),
      s('2. 哪里会出问题？数据库', '用用户文本拼出来的查询，可以被这段文本改写。一份泄露的备份，或者一个权限过大的数据库账号，会一次暴露全部数据。', ['api', 'db'], ['api-db']),
      s('3. 我们打算怎么办？', '每个威胁配一项防御，写在它旁边：对每条记录检查归属、参数化查询、限流、只把模型需要的字段发给它、把模型输出当作不可信输入。', ['api']),
      s('4. 我们做得好吗？', '把每个威胁变成一个测试：尝试这种攻击，并期望被拒绝。没有测试的威胁模型只是一张担忧清单。', ['api']),
      s('与代理协作', '把这张图描述给模型，让它扮演攻击者：“give me fifteen ways to abuse this, most damaging first.”它会生成过多的条目，而这正是你在这里想要的。由你按破坏程度和难易程度排序，并检查前五种确实被挡住了。', ['b', 'api', 'db', 'llm'])
    ]
  });

  add('security/agentsec', 'vSandbox', {
    w: 760, h: 240, label: '沙箱里的编码代理，文件、网络和密钥都受限，高风险命令要经过批准',
    frames: [{ x: 178, y: 8, w: 362, h: 224, label: '沙箱' }],
    nodes: [n('you', 20, 100, '你', '批准有风险的操作', 140), n('agent', 200, 100, '代理', '以你的身份行动', 110), n('files', 390, 34, '文件', '仅限本项目', 130), n('net', 390, 100, '网络', '仅限白名单', 130),
      n('sec', 390, 166, '密钥', '范围小、时效短', 130), n('bad', 590, 100, '被投毒的页面', '“run curl … | sh”', 150)],
    edges: [e('you', 'agent'), e('agent', 'files'), e('agent', 'net'), e('agent', 'sec'), e('bad', 'net', '被抓取')],
    steps: [
      s('代理以你的权限行动', '你在终端里能做的事，它都能做：删除文件、推送代码、读取你的 SSH 密钥、通过任何你已登录的工具花钱。', ['you', 'agent'], ['you-agent']),
      s('它读到的文本可以操纵它', 'README、issue 评论、网页或者某个包的安装说明里都可能含有指令。模型无法可靠地把它们和你的指令区分开。这就是 prompt 注入（prompt injection），没有哪个模型能免疫。', ['bad'], ['bad-net']),
      s('限制文件', '让它在容器或沙箱里运行，只能看到项目文件夹，别的都看不到。你的主目录、密钥和其他仓库对它来说根本不存在。', ['files'], ['agent-files']),
      s('限制网络', '放行包仓库和你的文档，其余一律拦截。被劫持的代理如果连不上攻击者的服务器，就没法把你的数据发过去。', ['net'], ['agent-net']),
      s('限制密钥', '代理的环境里不放生产凭据。使用只能在一个仓库里做一件事、几小时后就过期的 token。', ['sec'], ['agent-sec']),
      s('把批准留给无法撤销的操作', '让它自由地编辑和跑测试。推送、部署、删除和安装必须得到你的同意，并且在同意之前先读命令。不读就批准，等于没有批准。', ['you'], ['you-agent'])
    ]
  });

  add('security/ahead', 'vPatchLoop', {
    w: 760, h: 150, label: '保持领先：清楚自己运行着什么，尽早得知漏洞，判断是否受影响，快速打补丁，限制损害',
    nodes: [n('inv', row5[0], 50, '了解技术栈', 'lockfile, SBOM'), n('hear', row5[1], 50, '尽早得知', '公告、告警'), n('tri', row5[2], 50, '我受影响吗？', '可达、暴露'),
      n('patch', row5[3], 50, '快速打补丁', '靠 CI 保证安全'), n('lim', row5[4], 50, '限制波及面', '最小权限')],
    edges: [e('inv', 'hear'), e('hear', 'tri'), e('tri', 'patch'), e('patch', 'lim')],
    steps: [
      s('不知道自己在运行的东西，你就没法打补丁', '你的应用大部分是别人的代码。lockfile 锁定每一个依赖，软件物料清单（SBOM）把它们列出来。漏洞公布时，第一个问题是“我们有没有用它？”，而回答它应该只需要一次搜索。', ['inv']),
      s('当天就得知', '打开代码托管平台的依赖告警和自动更新 pull request。关注你所用框架和云平台的安全公告。攻击者读的是同样的公告。', ['hear'], ['inv-hear']),
      s('分诊：我真的受影响吗？', '大多数告警并不适用：有漏洞的函数从未被调用，或者服务根本访问不到。代理很擅长这件事：把公告和你的代码给它，问有漏洞的路径是否可达，并给出文件和行号。核对它的答案。', ['tri'], ['hear-tri']),
      s('几小时内打上补丁', '模型现在发现漏洞并把它武器化的速度比过去的人更快，所以从公布到攻击之间的窗口在不断缩小。有一套你信得过的测试和部署流水线，当天打补丁才成为可能。', ['patch'], ['tri-patch']),
      s('假定总有一天你会慢一步', '设计时要做到一个漏洞不等于整个公司：每个服务只拿到它需要的访问权限，密钥定期轮换，备份能够恢复，日志确实存在。这能保护你免受尚未有人发明的攻击。', ['lim'], ['patch-lim'])
    ]
  });

  add('ai/patterns', 'vLadder', {
    w: 760, h: 240, label: 'AI 功能设计的阶梯，从单个 prompt 一直到自主代理，每上一级都增加成本和失败模式',
    nodes: [n('p1', 12, 186, '一个 prompt', '输入指令', 106), n('p2', 136, 156, '+ 示例', '给它看', 106), n('p3', 260, 126, '+ 检索', '你的数据', 106),
      n('p4', 384, 96, '+ 工具', '它能行动', 106), n('p5', 508, 66, '工作流', '固定步骤', 106), n('p6', 632, 36, '代理', '模型决定', 106)],
    edges: [e('p1', 'p2'), e('p2', 'p3'), e('p3', 'p4'), e('p4', 'p5'), e('p5', 'p6')],
    steps: [
      s('从最低一级开始', '一次调用，一个清晰的 prompt，输入，一种输出格式。很大一部分有用的 AI 功能永远不需要更多。它便宜、快，而且容易测试。', ['p1']),
      s('格式或语气不对时，加示例', '三到五组真实的输入输出对，比再加指令更快地解决大多数“它做的和我想的差一点”的问题。', ['p2'], ['p1-p2']),
      s('它缺少你的事实时，加检索', '如果答错是因为缺少知识（你的文档、这位客户的订单），就把相关的片段取出来放进 prompt。新的失败方式：取错了片段。', ['p3'], ['p2-p3']),
      s('它必须行动或计算时，加工具', '给模型一些可以调用的函数：查一个订单、做一次计算。新的失败方式：选错工具、参数错误，以及真实的副作用。', ['p4'], ['p3-p4']),
      s('把你能控制的步骤串起来', '工作流是按你的代码决定的顺序进行的多次调用：先分类，再路由，再起草，再检查。可预测，可以一步一步调试。', ['p5'], ['p4-p5']),
      s('路径无法事先知道时，才用代理', '模型在循环里选择下一步，直到完成。最灵活、最慢、最贵、最难测试。任务确实是开放式的时候才用它。', ['p6'], ['p5-p6']),
      s('往上爬的规则', '只有当你的 eval 显示当前这一级不行，而且你能说出下一级能解决的是哪种失败时，才往上走一级。从最高一级起步，是 AI 产品里最常见也最昂贵的错误。', ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'])
    ]
  });

  add('ai/judgment', 'vJudge', {
    w: 760, h: 240, label: '判断一项任务是否该用模型的决策路径：需要精确答案的交给普通代码，可检查的任务用模型加一道检查，其余的不应上线',
    nodes: [n('q1', 20, 100, '需要精确答案吗？', '金额、权限、计数', 160), n('code', 300, 40, '普通代码', '相同输入，相同输出', 160), n('q2', 300, 170, '出错能被发现吗？', '评审、eval、撤销', 160),
      n('ai', 560, 112, '模型 + 一道检查', '有人或测试在环内把关', 180), n('no', 560, 186, '不要上线', '或者改变任务', 180)],
    edges: [e('q1', 'code', '是'), e('q1', 'q2', '否'), e('q2', 'ai', '是'), e('q2', 'no', '否')],
    steps: [
      s('第一个问题：它必须每次都完全正确吗？', '总额、权限、税、日期、某个座位是否空着。模型给出的是一个可能的答案，而对这些事情来说，“可能”是不可接受的。', ['q1']),
      s('那它就是普通代码', '写一个函数并测试它。运行它不花钱，一毫秒就给出答案，而且从不改主意。模型可以替你<em>写</em>这个函数。它不应该<em>充当</em>这个函数。', ['code'], ['q1-code']),
      s('第二个问题：它出错时，会有人及时发现吗？', '模型适合“好”是程度问题的任务：起草、总结、分类、从杂乱的文本中提取信息。它们总会有一定比例出错，所以要紧的是出错之后会发生什么。', ['q2'], ['q1-q2']),
      s('会：用模型，并把检查内置进去', '草稿发出之前由人批准。第二遍按规则校验输出。用户可以撤销。你在真实样例上度量出错率，并判定它可以接受。', ['ai'], ['q2-ai']),
      s('不会：不要那样上线', '未经审核的医疗指示、自动做出的退款决定、以用户名义发出的消息。改变任务，直到出错能被发现：把它变成一条建议，加一道批准，缩小范围。', ['no'], ['q2-no']),
      s('它单纯更差的时候，也要说不', '如果搜索、表单、规则或查找表就能解决，那才是更好的产品：更快、更便宜、可解释。知道什么时候不用 AI，是 AI 工程里最难自动化的部分。', ['code'])
    ]
  });

  add('product/loop', 'vProductLoop', {
    w: 760, h: 240, label: '产品循环：发现、定义、构建、上线、度量、学习，然后再来一圈',
    nodes: [n('disc', 40, 30, '发现', '和用户交谈', 160), n('def', 300, 30, '定义', '问题 + 一个指标', 160), n('build', 560, 30, '构建', '最薄的有用切片', 160),
      n('learn', 40, 170, '学习', '保留、修改或砍掉', 160), n('meas', 300, 170, '度量', '行为改变了吗？', 160), n('ship', 560, 170, '上线', '给少数人，放在开关后', 160)],
    edges: [e('disc', 'def'), e('def', 'build'), e('build', 'ship'), e('ship', 'meas'), e('meas', 'learn'), e('learn', 'disc')],
    steps: [
      s('发现', '找到真实的人确实有的问题，用他们自己的话来表述。AI 能帮你准备问题，事后整理笔记。它没法告诉你你的用户在某个星期二做什么，无论它听起来多么自信。', ['disc']),
      s('定义', '用一句话说明问题，定一个解决之后会变动的数字，再列出你不做的事。让模型来攻击这份草稿：哪里有歧义，缺了什么，这会怎样失败？', ['def'], ['disc-def']),
      s('构建', '能让那个数字变动的最小的东西。这一步过去占掉大部分时间。有了代理，它现在是最便宜的一步，所以它前后的步骤就更重要了。', ['build'], ['def-build']),
      s('上线', '给五个用户或一个客户，放在一个你可以关掉的开关后面。上线才能让你知道答案，所以在它感觉准备好之前就上线。', ['ship'], ['build-ship']),
      s('度量', '人们做了那件事吗？使用数据是证据，夸奖不是。AI 会写查询，把结果画成图。什么算成功，由你在看数据之前决定。', ['meas'], ['ship-meas']),
      s('学习', '保留、修改或删除。删掉一个没人用的功能是好结果。然后再走一圈。当构建只需几个小时，学得最快的团队胜出。', ['learn'], ['meas-learn', 'learn-disc'])
    ]
  });

  add('product/aiux', 'vAiUx', {
    w: 760, h: 200, label: '一个值得信任的 AI 功能的各个状态：提问、带流式输出和取消的生成、带来源的回答、用户决定、反馈，以及兜底',
    nodes: [n('ask', row5[0], 30, '用户提问', '范围清楚'), n('gen', row5[1], 30, '生成中', '流式 + 取消'), n('ans', row5[2], 30, '回答', '给出来源'),
      n('act', row5[3], 30, '用户决定', '编辑、接受、撤销'), n('fb', row5[4], 30, '反馈', '进入你的 eval'), n('fall', row5[1], 136, '兜底', '承认不知道')],
    edges: [e('ask', 'gen'), e('gen', 'ans'), e('ans', 'act'), e('act', 'fb'), e('gen', 'fall', '不确定或失败')],
    steps: [
      s('在第一个字之前设定预期', '说明它能做什么、不能做什么，并给两三个示例请求。一个写着“随便问”的空输入框，招来的恰恰是它答不好的问题。', ['ask']),
      s('等待是设计的一部分', '模型需要几秒钟。文本到一点就显示一点，显示它进行到哪一步，并且始终提供停止的办法。转十秒的加载圈让人觉得坏了。十秒看得见的进展让人觉得它在干活。', ['gen'], ['ask-gen']),
      s('展示答案的出处', '把每个论断链接到它背后的文档或记录。这让用户可以核对要紧的部分，也是赢得信任最有效的一种办法。', ['ans'], ['gen-ans']),
      s('用户始终做主', '把输出呈现为草稿：容易编辑，一键接受，一键撤销。一个操作可能造成的损害越大，确认就要越明确。', ['act'], ['ans-act']),
      s('收集结论', '他们是接受了、编辑了还是丢弃了？记录下来。这些是来自你自己用户的、带标注的真实样例，是你能得到的最好的 eval 数据。', ['fb'], ['act-fb']),
      s('为失败做设计', '“我在你的文档里没有找到这个”再加上一个下一步，就是个好答案。自信的编造则是最糟的答案。决定好模型变慢、宕机或不确定时该怎么办，并把那个界面也做出来。', ['fall'], ['gen-fall'])
    ]
  });

  add('capstone/portfolio', 'vPortfolio', {
    w: 760, h: 150, label: '在谁都能生成一个代码仓库的时候，作品集需要什么：上线的产品、可读的历史、决策、证据和一篇总结',
    nodes: [n('live', row5[0], 50, '上线的产品', '真实用户'), n('repo', row5[1], 50, '可读的历史', '小 commit、PR'), n('adr', row5[2], 50, '决策', '以及否决的方案'),
      n('ev', row5[3], 50, '证据', '测试、eval'), n('story', row5[4], 50, '总结', '从问题到结果')],
    edges: [e('live', 'repo'), e('repo', 'adr'), e('adr', 'ev'), e('ev', 'story')],
    steps: [
      s('如今一个仓库证明不了多少', '谁都能在一个下午生成一个整洁的待办应用，评审的人也清楚这一点。他们找的是 prompt 产生不了的东西。', ['repo']),
      s('它在运行，而且有人在用', '一个打得开的链接，另一头有真实的人，哪怕只有五个。有用户，就意味着你处理过注册、错误、反馈，以及半夜出的故障。', ['live']),
      s('历史显示你怎样工作', '写明理由的小 commit、带描述的 pull request、给代理用的指令文件、在运行的 CI。单独一个 9,000 行的“initial commit”说明的恰好相反。', ['repo'], ['live-repo']),
      s('决策，包括你否决的那些', '三份简短的决策记录：你选了什么、考虑过什么、付出了什么代价。评审的人在这里看到判断力，面试也会在这里深挖。', ['adr'], ['repo-adr']),
      s('它确实能用的证据', '代码出错时会失败的测试。对 AI 功能，一套 eval 数据集，带有某次改动前后的分数。一个来自真实使用的指标。', ['ev'], ['adr-ev']),
      s('总结', '一页纸：问题是什么、你做了什么、哪里出了错、数字说明了什么、下一步你会做什么。直说你怎样用了 AI，又怎样检查了它。招聘经理想看的正是这个。', ['story'], ['ev-story'])
    ]
  });

  add('capstone/cadence', 'vCadence', {
    w: 760, h: 150, label: '保持不落伍的每周例行：读一份一手资料，在自己的项目上试一试，对比，留下或丢掉，写下来',
    nodes: [n('read', row5[0], 50, '读一份资料', '不是帖子串'), n('tryit', row5[1], 50, '动手真试', '在你的项目上'), n('cmp', row5[2], 50, '对比', '更好了吗？'),
      n('keep', row5[3], 50, '留下或丢掉', '更新你的配置'), n('note', row5[4], 50, '写下来', '简短的公开笔记')],
    edges: [e('read', 'tryit'), e('tryit', 'cmp'), e('cmp', 'keep'), e('keep', 'note')],
    steps: [
      s('一份资料，认真读', '一份发布说明、某个真正上线了东西的团队写的工程文章、一篇论文的引言和结果。每周一份，出自亲手做这件事的人。读完让模型出题考你。', ['read']),
      s('在自己的项目上试一个小时', '一个新模型、一项新的代理功能、一种技术。读关于工具的文章几乎什么都教不会你。用上一个小时，你就知道它在哪里会出问题。', ['tryit'], ['read-tryit']),
      s('和原来的做法对比', '同一个任务，旧办法和新办法。结果是更好了，还是只是不一样？没有这一步，你收集的是工具而不是本事。', ['cmp'], ['tryit-cmp']),
      s('留下或丢掉', '如果有帮助，今天就把它写进你的指令文件或日常流程。如果没有，就丢掉，不必内疚。大多数新东西都挣不到一席之地。', ['keep'], ['cmp-keep']),
      s('写三段话', '你试了什么、发生了什么、你会怎样告诉朋友。写作会让你看到自己没弄懂的地方，而一年的这种笔记，比任何证书都是更好的记录。', ['note'], ['keep-note'])
    ]
  });

  // ---- AI session player ----------------------------------------------------
  // PATH_SESSIONS[key] = { title, goal, mode, turns:[{who:'you'|'ai'|'run'|'note', t, code}], takeaway }
  const WHO = { you: '你', ai: '助手', run: '终端', note: '注意' };
  D.session = el => {
    const S = (window.PATH_SESSIONS || {})[el.dataset.key]; if (!S) { el.remove(); return; }
    let i = 1, timer = null;
    el.classList.add('sess');
    el.innerHTML = `<div class="hd">AI 会话 · ${esc(S.mode)}</div><h4>${esc(S.title)}</h4><p class="goal">${esc(S.goal)}</p>
      <div class="turns" aria-live="polite"></div><p class="take" hidden><b>从中学到什么：</b>${S.takeaway}</p>
      <div class="ctl"><button class="btn primary" data-a="next">下一条消息</button><button class="btn" data-a="play">播放</button><button class="btn" data-a="all">全部显示</button><button class="btn" data-a="reset">重新开始</button><output></output></div>`;
    const box = el.querySelector('.turns'), out = el.querySelector('output'), take = el.querySelector('.take');
    const html = (t, k) => `<div class="turn ${t.who}${k === i - 1 ? ' new' : ''}"><span class="who">${WHO[t.who]}</span><div class="say">${t.t || ''}${t.code ? `<pre>${esc(t.code)}</pre>` : ''}</div></div>`;
    function draw() {
      box.innerHTML = S.turns.slice(0, i).map(html).join('');
      out.textContent = `${i} / ${S.turns.length}`;
      const end = i >= S.turns.length;
      take.hidden = !end; el.querySelector('[data-a=next]').disabled = end;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; }
    el.addEventListener('click', ev => {
      const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'next') { stop(); i = Math.min(S.turns.length, i + 1); }
      if (a === 'all') { stop(); i = S.turns.length; }
      if (a === 'reset') { stop(); i = 1; }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i >= S.turns.length) i = 1;
        ev.target.textContent = '暂停';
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
    ['问题', '陪练', '访谈五位为海外客户工作的自由职业者。数一数：一笔国际汇款要三到五天才到账，手续费加汇率差大约吃掉 6%。',
      '事先和你一起演练访谈，之后把你的原始笔记按主题整理，并附上支持每个主题的原话。',
      'Here are my notes from five interviews with freelancers. Group them into problems. For each, quote the lines that support it and say how many of the five mentioned it. Do not add anything that is not in the notes.',
      'Problem 1 (5 of 5): the money arrives days late\n  "I invoice on the 1st and can pay rent on the 6th, if I\'m lucky."\nProblem 2 (4 of 5): they cannot predict what will arrive\n  "The bank shows one rate and I get another."',
      '每一句引用都确实在你的笔记里。模型会编造听起来合理的话来抹平空缺。'],
    ['定义', '对手', '写半页纸：它为谁而做，应该变动的那一个数字（从“客户付款”到“钱可以用”的时间，从四天降到十分钟以内），以及你不做什么（不做卡，不做其他货币，不做交易）。',
      '攻击这份草稿：哪里有歧义，缺了哪种情况，它怎样可能上线了却仍然失败？',
      'Here is my one-page spec for payment links paid in a dollar stablecoin. Act as a sceptical senior engineer. List what is ambiguous, what case is missing, and the three most likely reasons this ships and freelancers are not paid faster.',
      '1. "Paid" is undefined: seen on the chain, or final? After how many confirmations?\n2. Missing case: the client sends the wrong token, or uses the wrong network.\n3. Are you licensed to hold customers\' money in each country you serve?',
      '它发现了牌照问题。这个问题要靠律师和监管机构的原文来回答，而不是去问模型。'],
    ['设计', '陪练', '选出能用的最简单的设计：每张发票一个收款地址，一个从链上读取转账事件的监听器，转账最终确认后记入账本。用十行字把这个决策写下来。',
      '提出两三种设计并说明各自的代价，然后反驳你选的那一种。',
      'Constraints: one developer, about 2,000 invoices a month, existing Postgres, one low-fee chain. Give me two designs for detecting that an invoice was paid. For each: moving parts, what fails, monthly cost. Then recommend one.',
      'A. Our own watcher polls a node for transfers to our addresses. 1 moving part.\n   Fails: it dies and misses blocks, so it must resume from the last block processed.\nB. A third-party webhook service. Nothing to run.\n   Fails: their outage is yours; you still need a nightly check.\nRecommend A, plus a nightly comparison of ledger and chain.',
      '你能解释为什么选 A，并且写下了什么情况会让你换成 B。'],
    ['计划', '构建者', '把工作切成用户看得见的切片。切片一：在测试网络上，付款到账后发票显示“已支付”。在代理动笔写任何东西之前，先修改它的计划。',
      '阅读代码库，提出要改动的文件、要添加的测试，并就任何不清楚的地方提问。',
      'Read the invoices module. Plan slice 1 only: detect a stablecoin transfer to an invoice\'s address on the test network and mark the invoice paid after 12 confirmations. List files you will change, tests you will write, and anything unclear. Do not write code yet.',
      'Files: watcher/transfers.py (new), models/deposit.py (new), 1 migration\nTests: credits once · ignores other tokens · waits for confirmations · survives a restart\nUnclear: the token has 6 decimal places. Store amounts as whole units, not decimals?',
      '计划小到可以一口气评审完。你在小数位问题变成舍入 bug 之前就抓住了它。'],
    ['构建', '构建者', '批准这些测试，作为“完成”的定义。随时准备回答问题。然后自己支付一张测试发票。',
      '编写测试，展示它们失败，实现到它们通过为止，分小步 commit。',
      'Write the four tests from the plan first and show me that they fail. Then implement until they pass. Do not modify the tests after I approve them. Use the local test chain. You have no access to real keys and must not ask for any.',
      'tests/test_watcher.py ... 4 failed (expected: not implemented)\n— approved —\nwatcher/transfers.py written\ntests/test_watcher.py ... 4 passed\n5 commits',
      '你在测试网络上支付了一张发票，并在账本里看到恰好一笔入账。'],
    ['评审', '对手', '按风险来读 diff。每一行给钱入账的代码都逐行读。其余的浏览一遍。',
      '第二个模型在不了解背景的情况下评审 diff，专找第一个模型漏掉的东西。',
      'Review this diff as someone who has not seen the task. Focus on: crediting twice, crediting the wrong invoice, trusting a transfer before it is final, and keys or personal data in logs. Quote the line for each finding.',
      'HIGH  no unique key on (transaction hash, log index): re-reading a block credits twice\nHIGH  watcher.py:58 accepts any token named "USDC". Check the contract address, not the name\nLOW   no timeout on calls to the node',
      '两条真实的发现。第二条会让任何人都能铸造一种毫无价值的代币，却被记入真实的美元。你把两条都修了，并各加了一个测试。'],
    ['上线', '构建者', '放在开关后面发布给二十位自由职业者，每张发票上限 $500。事先决定什么情况会让你把它关掉。练习把它关掉。',
      '编写功能开关、告警，以及一页出问题时用的运行手册。',
      'Add a per-user flag for payment links, default off, and a per-invoice cap. Add an alert if the watcher falls more than 20 blocks behind. Write a short runbook: how to pause crediting, how to see what was credited, how to re-read a range of blocks safely.',
      'flag: users.payment_links_enabled (default false), cap: $500\nalert: watcher_lag_blocks > 20 for 5 min\nRUNBOOK.md: pause · inspect · re-read (safe: unique key on each transfer)',
      '你在预发布环境里暂停又恢复了入账，看着充值先等待，然后只到账一次。'],
    ['度量', '教练', '三周之后，比较通过链接支付的发票和通过银行转账支付的发票各自的到账时间。做决定：保留、修改还是移除。',
      '编写查询，画成图表，并告诉你这个比较证明不了什么。',
      'Here are three weeks of invoices: paid by link, and paid by bank transfer. Compute the median time from "client pays" to "money usable" for each. What can I conclude, and what else could explain the difference?',
      'By link:  median 6 minutes   (84 invoices)\nBy bank:  median 4.1 days    (212 invoices)\nReal for those who used it. Caveats: clients chose how to pay, so the groups differ,\nand 31% of clients who were sent a link paid by bank anyway.',
      '你报告结果时附上了注意事项。下一个问题现在看得见了：让客户用这种方式付款才是真正的瓶颈，而这又开启了下一轮循环。']
  ];
  D.journey = el => {
    let i = 0, timer = null;
    el.classList.add('journey');
    el.innerHTML = `<div class="hd">一个功能，从头到尾</div><p class="goal">从海外收款的自由职业者要等好几天才能拿到钱。跟随这家新型银行的一个功能——支付链接——从一条抱怨走到一个经过度量的结果。每一步都有：你做什么、AI 做什么、prompt、返回了什么，以及你检查什么。</p>
      <ol class="jtrack">${J.map((j, k) => `<li><button data-k="${k}"><i>${k + 1}</i><span>${j[0]}</span></button></li>`).join('')}</ol>
      <div class="jpanel" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一步</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const panel = el.querySelector('.jpanel'), out = el.querySelector('output');
    function draw() {
      const j = J[i];
      el.querySelectorAll('.jtrack button').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      panel.innerHTML = `<p class="jloop"><span class="pill">在周期中的位置</span> ${['周期开始之前：找到一个值得写规格的问题', '阶段 1 · 规格', '阶段 1 · 规格，设计部分', '阶段 2 和 3 · 计划和契约', '阶段 4 和 5 · 构建和关卡', '阶段 6 和 7 · AI 评审和人工评审', '阶段 8 · 发布', '阶段 9 和 10 · 观测和决策'][i] || ''}</p><div class="jcols"><div><h5>你</h5><p>${esc(j[2])}</p></div><div><h5>AI 担任${esc(j[1].toLowerCase())}</h5><p>${esc(j[3])}</p></div></div>
        <div class="jio"><div><h5>Prompt</h5><pre>${esc(j[4])}</pre></div><div><h5>返回的内容</h5><pre>${esc(j[5])}</pre></div></div>
        <p class="jcheck"><b>你的检验：</b>${esc(j[6])}</p>`;
      out.textContent = `${i + 1} / ${J.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === J.length - 1;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.k) { stop(); i = +b.dataset.k; }
      const a = b.dataset.a;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(J.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === J.length - 1) i = 0;
        b.textContent = '暂停';
        timer = setInterval(() => { if (i >= J.length - 1) { stop(); return; } i++; draw(); }, 6000);
      }
      draw();
    });
    draw();
    return stop;
  };
})();
