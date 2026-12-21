// All teaching content. Ids of stages, checklist items and quiz questions are storage keys:
// keep them stable when editing, or saved progress will no longer match.
(function () {
  const bars = rows => `<div class="bigo">${rows.map(r => `<div class="r"><b style="font-family:var(--body);font-size:13.5px">${r[0]}</b><div class="tr"><i style="width:${r[1]}%;${r[2] ? 'background:var(--bad)' : ''}"></i></div><span>${r[1]}% 测验得分 · n = ${r[3]}</span></div>`).join('')}</div>`;

  const overview = {
    facts: [
      ['≈65%', '十二家最大的科技公司招聘的入门级员工比 2019 年减少的比例。早期创业公司：减少约 76%。', 'SignalFire 人才报告，2026（基于 LinkedIn 数据）'],
      ['19%', '截至 2026 年 6 月，在 AI 暴露度高的岗位上，22 至 25 岁人群的就业低于预期的幅度；有经验的从业者没有类似差距。', 'Stanford Digital Economy Lab，2026 年 8 月。描述性结论，非因果'],
      ['+15.8%', '2024 至 2034 年美国软件开发岗位的预计增幅。总需求在恢复；缩小的是入门这一级。', 'US Bureau of Labor Statistics'],
      ['50 vs 67', '初级工程师学习一个新库后的测验得分（百分制）：用 AI 助手学对比亲手学。差距最大的是调试。', 'Anthropic 随机对照试验，2026，n = 52'],
      ['慢 19%', '这是有经验的开发者使用 2025 年初的 AI 工具时实测的结果，而他们自认为快了约 20%。之后的数据尚无定论。', 'METR 随机对照试验，2025，n = 16']
    ],
    marketNote: `<p>读这些数字要谨慎。几乎所有可靠的劳动力数据都来自美国。初级岗位招聘下降是否由 AI 造成，仍有争议：Stanford 的作者称其结果是描述性的，LinkedIn 的一项分析则把大部分变化归因于利率。无论原因是哪一个，实际后果都一样。现在的第一份工作，要求的大致是过去中级岗位的能力：独立交付，评审不是自己写的代码，并理解代码周围的系统。</p>
      <p>增长集中在工程与模型或客户相接的地方。从 2022 年底到 2026 年，AI/ML 工程师的占比上升了 39%，前线部署工程师（在客户身边做开发）上升了 30%，而纯前端岗位下降了约 25%（SignalFire）。把职业早期押在某一个狭窄平台上，看起来是风险最高的选择。</p>`,
    skills: [
      ['验证和评审不是你写的代码', '代理让生成代码变得便宜。评审、测试和调试成了瓶颈。'],
      ['系统设计与故障分析', '系统拆分为相互独立的部分、反馈又快的团队，从 AI 中获益最多（DORA 2025，一项长期进行的软件交付研究）。'],
      ['界定问题与产品判断', '代码便宜之后，决定什么值得做就更重要。'],
      ['安全意识', '在一家厂商的基准测试中，2025 和 2026 年约有 40% 至 45% 的 AI 生成代码样本未通过安全测试（Veracode）。'],
      ['写出精确的规格', '设计文档和给编码代理的任务说明，是同一项技能。'],
      ['熟练使用代理', '必备，而且几乎人人都会，所以它不再让你与众不同。']
    ],
    rules: [
      ['先尝试，再要答案。', '遇到新问题先认真试一次；默认 20 到 30 分钟比较合适。任何时候都可以要一个提示，或让它反问你。'],
      ['学新东西时，要提示和问题，不要代码。', '使用教练模式：一次一步，先说出你的预测。等你能自己验证结果了，再切换到构建者模式。'],
      ['先自己调试。', '先提出假设并检验，再去问。在 Anthropic 的试验中，把调试交出去的人得分最低。'],
      ['逐行讲回去。', '凡是你无法向另一个人解释的内容，都不要合并。'],
      ['一天后凭记忆重建。', '这一步同时做到了提取练习和间隔练习，也就是证据最充分的两种学习方法。'],
      ['检验能力越强，交出去的越多。', '对还在形成的技能使用教练模式和对手模式，每周保留一个不借助工具的时段；在你能验证结果的地方，放心使用构建者模式。']
    ],
    patterns: `<figure class="demo"><div class="hd">使用 AI 的方式预示了得分</div>${bars([
      ['先生成，再追问到理解为止', 86, 0, 2], ['同时要代码和解释', 68, 0, 3], ['只问概念，自己修错', 65, 0, 7],
      ['把写代码全部交出去', 39, 1, 4], ['从提问开始，逐渐变成全部交出去', 35, 1, 4], ['让 AI 替你调试和验证', 24, 1, 4]])}
      <figcaption>Anthropic 的试验中，52 名以初级为主的工程师学习一个不熟悉的库，之后的测验得分按交互方式分组。亲手写代码的一组平均得分 67%。这些分组每组只有 2 到 7 人，不是因果证据；应当把它们看作方向，而不是测量结果。来源：<a href="https://www.anthropic.com/research/AI-assistance-coding-skills">Anthropic，2026</a>。</figcaption></figure>`,
    modes: [
      ['coach', '教练', 'AI 提问，你回答', '用于任何第一次学的东西。模型向你提问，一次只给一个提示，绝不直接给出解法。'],
      ['spar', '陪练', '你来做，AI 批评', '东西由你做；模型来攻击它，找出遗漏的情况，站在反方辩论。它不会重写你的成果。'],
      ['build', '构建者', 'AI 来做，你验证', '你写规格和检验；代理干活。你按风险评审，并用一个能运行的东西确认结果。'],
      ['adversary', '对手', 'AI 设陷阱', '模型埋下 bug、写出有缺陷的代码，或扮演攻击者和面试官。你的任务是把它抓出来。']
    ],
    start: [
      ['给自己打分', '用下面的滑块，如实评估你在不打开任何助手时能做到什么。它会建议你从哪一章开始。'],
      ['打开那一章，今天就做一个 AI 实验', '每一课都以一个实验结尾：一项具体任务、一段可改写的 prompt，以及一个由你自己运行的检验。大多数需要二十到四十分钟。少数会持续几天，因为要等真实的人或真实的使用数据。'],
      ['只有不借助工具也能做到时，才勾选技能', '清单是如实的记录。测验和出口检验告诉你何时可以继续往下走。']
    ],
    shift: [
      ['学一门语言', '通过敲示例来背语法', '学会读代码并预测它做什么；敲代码的是代理'],
      ['开始做一个功能', '打开编辑器就开始写', '先写切片和它的验收标准，再要一份计划'],
      ['写代码', '每一行都由你写', '大多数行由代理写；你负责定规格、引导和评审'],
      ['测试', '事后再写，如果还有时间', '先写：有了这个检验，代理才能独立工作'],
      ['代码评审', '同事读你的 diff', '你整天读代理的 diff，注意力按风险分配'],
      ['文档', '写给人看，常常过时', '代理每次执行任务也会读，所以必须是真的'],
      ['架构', '按人修改它的难易来评判', '还要看代理能否在其中并行工作'],
      ['调试', '打印、猜测、上网搜', '复现、提出假设，并指挥代理收集证据'],
      ['安全', '保护服务器和登录', '还包括供应链、生成的代码，以及会听从注入指令的代理'],
      ['产品决策', '由产品经理向下传达', '越来越多由你来做：代码便宜了，选择做什么才是杠杆'],
      ['能力证明', '一组应用作品和代码行数', '一个有用户、有 eval、有书面决策并写明 AI 使用政策的产品'],
      ['面试', '在白板上写算法', '除此之外，还要在陌生的代码库里与代理协作，同时解释你的选择']
    ],
    limits: `<ul><li>这条路线及其时长，是依据成熟的自学课程推理得出的默认方案。没有研究比较过不同路线顺序的效果。</li>
      <li>目前还没有关于软件工程师在 AI 辅助下技能形成的长期研究。这里引用的结果时间跨度从几小时到一个学期，测试的多是聊天助手，而不是代理。</li>
      <li>关于作品集的建议基于从业者的意见。没有人测量过哪些信号能让人被录用。</li>
      <li>厂商数据（Faros、CodeRabbit、GitClear、Veracode）来自销售相关工具的公司。出现时都标明为厂商数据。</li>
      <li>模型名称、价格和工具排名几个月内就会过时，所以本标准讲的是概念，当前有哪些产品请看厂商页面。</li></ul>`
  };

  const stages = [
    // ------------------------------------------------------------------ S0
    {
      id: 'orientation', line: 'start', lineName: '从这里开始', title: '学会如何学习', short: '学习',
      tagline: '几个小时的准备，决定了之后学的所有东西能留下多少。',
      time: '1 到 2 周', ai: '设置好你的教练和你的编码代理',
      why: `<p>大多数人默认的学习习惯是重读和划重点，而它们在学习研究中排名最低。AI 助手又添了第二个陷阱：它随时给出流畅、看上去正确的答案，而流畅的接触带来的感觉和真正理解一模一样。在学任何技术主题之前，先建立一套机制，让你对自己到底会什么保持诚实。</p>`,
      lessons: [
        { id: 'illusion', title: '感觉流畅不等于学会了', demo: 'spacing', body: `<p>在 Roediger 和 Karpicke 的一项经典实验中，反复重读一篇文章的学生比自我测试的学生更有信心。一周后，自我测试的人能回忆出 61%，重读的人是 40%。Dunlosky 对学习方法的综述得出了同样的排名：</p>
          <ul><li><strong>高价值：</strong>练习测试（从记忆中提取）和分散练习（把学习时段拉开间隔）。</li><li><strong>中等：</strong>向自己解释每一步为什么成立，以及交替练习不同类型的题目。</li><li><strong>低：</strong>重读、划重点、看着原文做摘要。</li></ul>
          <p>对初学者来说，先看例题，再做开放题。只有当你还剩足够的工作记忆用来思考时，难度才有帮助。所以每个主题内的顺序是：研读一道例题，完成一道解了一半的题，然后不借助工具独立解一道。</p>` },
        { id: 'ai-learning', title: 'AI 辅助对技能形成的影响', body: `<p>控制最严格的几项研究结论一致。直接给答案的 AI 会提高任务当时的表现，却降低人们事后的能力。被限制为只做辅导的 AI，效果与普通教学相当或更好。</p>
          <p>在一项有近千名高中生参加的现场实验中，不加限制的聊天机器人让练习成绩提高了 48%，但在之后不能使用它的考试中，学生比对照组差 17%。另一个版本通过 prompt 设定为只给提示、不给答案，练习成绩提高了 127%，且没有造成损害（Bastani 及其同事）。</p>${overview.patterns}
          <p>自我评估对所有人都不可靠。在一项研究中，使用 LLM 的吃力的新手以为自己做得比实际好；METR 试验里有经验的开发者连 AI 对自己速度影响的方向都判断错了。这就是本标准每一章都以一项不借助工具的检验结尾的原因。</p>` },
        { id: 'protocol', title: '先尝试的规程', demo: 'modePicker', body: `<p>这六条规则是对上述证据的综合。它们与证据一致，但这套规程作为一个整体，并没有作为干预措施被测试过。</p>
          <ol><li><strong>先尝试，再要答案。</strong>默认二十到三十分钟比较合适。任何时候都可以要一个提示，或让它反问你。</li><li><strong>要提示和概念</strong>，不要代码，只要这些内容对你还是新的。</li><li><strong>先自己调试：</strong>先假设，再检验，然后才问。</li><li><strong>讲回去：</strong>你接受的每一行都要能解释。</li><li><strong>凭记忆重建：</strong>隔一天或更久再做。</li><li><strong>检验能力越强，交出去的越多</strong>，并且每周保留一个不借助工具的时段，这样你始终知道自己独立能做到什么。</li></ol>
          <p>给你的助手一条长期指令，这样你不必每次都去抵抗走捷径的诱惑。大多数助手也内置了能做到这一点的学习模式。</p>
          <pre>Act as my tutor, not my pair programmer.
- Ask what I have tried before you help.
- Give one hint at a time. Do not write the solution.
- Ask me to predict the result before you explain it.
- When I show code, ask me to explain it line by line.
- If I ask for the answer outright, remind me of this rule once.</pre>` },
        { id: 'tools', title: '你的 AI 原生工作台', body: `<p>2026 年的工程师，从第一天起桌上就有两件 AI 工具：一个带学习模式的<strong>聊天助手</strong>，用来思考和接受提问；一个通过 shell 在你的仓库里工作的<strong>编码代理</strong>。每一章你都会用到这两者。一路上变化的，是你交出去多少。</p>
          <ul><li><strong>权限模式：</strong>让代理以计划模式或只读模式启动。批准每条命令之前先读它。随着你的检验能力提高，再放宽它能做的事。</li><li><strong>一份指令文件</strong>（AGENTS.md 或 CLAUDE.md），放在每个项目的根目录：怎么跑测试，怎么 lint，你的约定。简短而真实。</li><li><strong>一个代理能运行的检验：</strong>哪怕是练习用的仓库，第一天也要有一条测试命令。</li></ul>
          <p class="src">一个小项目的完整指令文件。注意它有多短。</p>
          <pre># AGENTS.md
## Commands
- Check everything: make check   (lint, types, tests; about 40 s)
- Run one test: pytest tests/test_cart.py -k discount
## Conventions
- Python 3.13, type hints required, no new dependencies without asking.
- Money is integer cents. Never floats.
- Each module exposes its public functions in __init__.py. Do not import internals.
## Rules
- Write or update tests before changing behaviour.
- Never edit files under migrations/ that are already merged.
- Say what you did not verify.</pre>
          <p class="src">这里出现的新词：<em>lint</em> 检查风格和常见错误，<em>types</em>（类型）检查各个值能否对得上，<em>tests</em>（测试）检查行为，<em>migration</em>（迁移）是对数据库的一次有记录的变更。后面几章会逐一正式讲到。</p>
          <p><strong>费用与注意事项。</strong>大多数助手和代理都有免费版或学生版，足够学完这套课程。绝不要把雇主的代码、客户数据、密码或密钥粘贴到雇主未批准的工具里。</p>
          <p>在这之下还有三件更老的工具。每一件都要学到能看懂代理在用它做什么。</p>
          <ul><li><strong>shell：</strong>在文件系统中移动，运行程序，读它们的输出，把一个程序的输出通过管道接到另一个。编码代理用的是同一个 shell，所以在命令运行前读懂它是一项安全技能。</li><li><strong>一个编辑器：</strong>不用鼠标就能导航，按名称打开文件，跳转到定义，跨文件搜索。</li><li><strong>Git 基础：</strong>commit、diff、分支、撤销。你这辈子评审的大部分代码，都是通过 diff 读的。</li></ul>
          <p>开始记一份<strong>错题本</strong>：一个普通文件，每当 AI 的回答被证明是错的，就记下这一次以及你是怎么发现的。它训练的是代理无法提供的判断力，也会成为你个人的“需要再核对一遍”清单。</p>` }
      ],
      aiDo: ['配置教练模式，并以计划模式启动一个编码代理', '让它就昨天的内容考你', '在你做出预测之后，问它某件事为什么成立'],
      aiDont: ['索要练习题的完整解答', '把读过一段解释当作学过了', '相信自己对学了多少的感觉'],
      project: { title: '建立你的学习系统', brief: '现在几乎还不用写代码。交付物是一套你已经完整执行了一周的日常安排。', items: ['一份每周日程，有固定的学习时段，其中一个不借助工具', '装好一个编码代理和一个聊天助手，并把你的四种模式写进它们的指令', '一组你自己写的问题卡片，按逐渐拉长的间隔复习', '一个配置了导师指令的助手', '一份错题本，已有最初几条记录', '一个存放笔记的 Git 仓库，每个学习时段一次 commit'] },
      exit: '这套系统已经存在，并且你已经照着做了七天。',
      checklist: [['schedule', '我有一份每周日程，其中至少有一个不借助工具、关掉助手的时段'], ['deck', '我按间隔计划复习自己写的问题'], ['tutor', '我的助手有一条长期的导师指令'], ['wronglog', '我记着一份 AI 出错的错题本'], ['shell', '我能在 shell 中导航、运行程序并用管道传递输出'], ['agent0', '我以计划模式运行过编码代理，并在批准前读了每一条命令'], ['git0', '我能在 Git 中 commit、读 diff 和撤销一次变更']],
      quiz: [
        { id: 'q1', q: '你有一小时复习上周学过的一个主题。哪种用法的证据最充分？', opts: ['把笔记仔细重读两遍', '合上笔记，写下你能回忆起的一切，然后核对', '把关键句划出来', '让助手给一份整洁的摘要，然后读它'], a: 1, why: '提取练习被评为高效用。重读、划重点和读摘要让人感觉有收获，排名却最低。' },
        { id: 'q2', q: '在 Anthropic 的试验中，哪种使用助手的方式对应最低的测验得分？', opts: ['只问概念性问题', '同时要代码和解释', '让 AI 调试和验证代码', '生成代码后再追问'], a: 2, why: '把调试交出去的得分约为 24%。而调试恰恰是你发现 AI 错误输出时最需要的技能。' },
        { id: 'q3', q: '为什么每一章都以一项不借助工具的检验结尾？', opts: ['雇主禁止使用 AI 工具', '无论新手还是专家，人们都会误判 AI 帮了自己多少', 'AI 工具做练习不可靠', '这样更快'], a: 1, why: '在使用 AI 的情况下，经验多和经验少的人自我评估都不可靠，所以检验必须是你能观察到的东西。' }
      ],
      resources: [
        ['The Missing Semester of Your CS Education', 'MIT', 'https://missing.csail.mit.edu/', 'shell、编辑器、Git、调试。2026 年版把代理式编程作为其中一讲加了进来。', '免费'],
        ['How AI assistance impacts the formation of coding skills', 'Anthropic', 'https://www.anthropic.com/research/AI-assistance-coding-skills', '本页数字背后的那项试验。读一读其中的交互方式。', '免费'],
        ['Which study strategies make the grade?', 'Association for Psychological Science', 'https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html', 'Dunlosky 对十种学习方法所做综述的摘要。', '免费'],
        ['Earning judgment', 'Addy Osmani', 'https://addyosmani.com/blog/earning-judgment/', '讲的是当代理拿走了重复练习时，如何有意识地培养品味。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S1
    {
      id: 'foundations', line: 'core', lineName: '基础', title: '程序与机器', short: '基础',
      tagline: '深入掌握一门语言，建立内存模型，把调试当作一种方法。',
      time: '6 到 8 周', ai: '教练与对手：AI 讲解、出题、埋 bug。代码由你来写。',
      why: `<p>Andrew Ng 这样概括这一转变：背语法正在过时，而理解软件如何工作的开发者，远远胜过不理解就生成代码的人。如果你不知道某种取舍存在，你就无法提出它，也无法检查它。这一章要建立的，是程序运行时到底在做什么的心智模型。这里的代码由你亲手写，AI 做你的教练，也做考验你的对手，因为研究发现，恰恰是在不熟悉的内容上，把工作交出去会损害理解，却换不来明显的速度提升。</p>`,
      lessons: [
        { id: 'language', title: '一门语言，学扎实', body: `<p>选一门通用语言，这一章和下一章都用它。Python 和 TypeScript 是 GitHub 上使用最多的两门，哪一门都行。重要的是你能在运行之前预测一段代码会做什么。</p>
          <ul><li><strong>值与类型：</strong>数字、字符串、布尔值、集合；什么会转换成什么，以及何时会悄悄出错。</li><li><strong>控制流：</strong>条件、循环、提前返回。</li><li><strong>函数：</strong>参数、返回值、作用域、把函数当作值。</li><li><strong>数据建模：</strong>用记录、类或类型来表示问题中的事物。</li><li><strong>错误：</strong>异常或结果值，以及 bug 与预期内失败的区别。</li><li><strong>模块：</strong>把代码拆分到多个文件，公开的部分清晰明确。</li></ul>
          <p>Harvard 的 CS50 有意先教 C 再教 Python：它迫使你先看见内存，之后才由更友好的语言把它藏起来。如果有时间，绕这段路会让你受益多年。</p>` },
        { id: 'reading', title: '阅读不是你写的代码', body: `<p>你读的代码会远多于你敲的代码。2026 年的调查显示，职业开发者的工作代码大约有一半由代理产出，多数开发者说自己花在评审上的时间比以前多。阅读现在是这份工作的主要活动，所以要把它当作一项独立的技能来练。</p>
          <ul><li><strong>从外部开始：</strong>什么进去，什么出来，它改变了什么？先读测试和调用处，再读函数体。</li><li><strong>追踪一条路径：</strong>拿一个真实输入，手工或在调试器里走一遍，而不是从头读到尾。</li><li><strong>用几个词说出每个代码块的用途。</strong>说不出来的地方，就是该放慢的地方。</li><li><strong>找缺了什么：</strong>空输入、错误路径、第二次调用、两次调用同时到达。</li><li><strong>先形成自己的理解，再让模型解释。</strong>然后对照代码核对它的解释。解释和代码一样，可能错得很自信。</li></ul>` },
        { id: 'memory', title: '调用栈与内存', demo: 'callstack', body: `<p>每个正在运行的函数都有一个<strong>栈帧</strong>，保存它的局部变量和返回位置。调用压入栈帧；返回弹出栈帧。必须比一次函数调用活得更久的数据放在<strong>堆</strong>上，变量保存的是指向它的引用。</p>
          <p>由此得出的两个结论，可以解释现实中很大一部分 bug。第一，两个变量可以指向同一个对象，通过其中一个修改它，另一个看到的也变了（别名）。第二，栈追踪（stack trace）是出错那一刻所有栈帧的打印结果，所以它是你能拿到的最有用的错误信息。</p>` },
        { id: 'debugging', title: '调试是一种方法，不是天赋', demo: 'bisect', body: `<p>调试是被动使用 AI 时退化得最厉害的技能，也是你抓住代理错误所必需的技能。把它当作一次实验：</p>
          <ol><li><strong>复现：</strong>用能触发它的最小输入，稳定地复现故障。</li><li><strong>读证据：</strong>完整的错误信息和栈追踪，从出错的那一帧读起（Python 把它打印在最后）。</li><li><strong>提出一个可以被证伪的假设：</strong>“这段代码运行时列表是空的”。</li><li><strong>检验它：</strong>用一条打印、一个断点或一个失败的测试。一次只改一处。</li><li><strong>对半缩小范围：</strong>如果昨天还能用，就对 commit 做二分；如果数据很大，就砍掉一半。</li><li><strong>修复原因，然后写出本可以抓住它的测试。</strong></li></ol>
          <p>学会调试器的四个动作：断点、单步跳过、单步进入、查看变量。它们在每门语言里都一样。</p>` },
        { id: 'git', title: 'Git 与读 diff', demo: 'gitGraph', body: `<p>一个 commit 是整个项目的一份快照，外加一个指向父 commit 的指针。一个分支是贴在某个 commit 上的可移动标签。这幅图景清楚之后，那些命令就不再神秘。</p>
          <ul><li>commit 要小，提交信息要说明原因。</li><li>每次 commit 前读一遍自己的 diff。这是你的第一次代码评审。</li><li>任何可能放弃的东西都用分支来做。</li><li>知道怎么回退：恢复一个文件，revert 一个 commit，找回一个丢失的 commit。</li></ul>
          <p>与编码代理协作，很大程度上就是读不是你敲出来的 diff。你在这里养成的习惯——读每一行改动并追问为什么改——正是让代理的输出可以放心接受的那个习惯。</p>` },
        { id: 'tests1', title: '测试是一个可以运行的断言', body: `<p>单元测试用已知的输入调用你的代码，并断言输出。它把“我觉得这能用”变成机器可以检查一千次的东西。</p>
          <pre>def test_total_applies_discount_once():
    cart = Cart(items_cents=[1000, 2000], discount_percent=10)
    assert cart.total() == 2700</pre>
          <p>在写函数之前或刚写完时就写测试，覆盖普通情况、边界情况（空、一个、极大）和失败情况。在本标准后面的部分，一套通过的测试就是你交给代理的检验，让它能验证自己的工作。写不出测试的工程师，也就无法把任务交出去。</p>` }
      ],
      aiDo: ['卡住 20 分钟后要一个提示', '让它解释一条你已经读过的错误信息', '让它评审你写的代码，并质疑它的反馈'],
      aiDont: ['把练习题贴进去要解答', '让它修复它发现的 bug。发现可以分担；修复是你的练习', '接受一段你无法逐行解释的补全'],
      project: { title: '一个你亲手写的命令行工具', brief: '挑一个真实的小需求：记账工具、学习卡片复习器、日志分析器。逻辑由你自己写。代理来评审它，并设法把它弄坏。', items: ['从参数或文件读取输入，并输出有用的结果', '遇到错误输入时给出清晰的提示，而不是崩溃', '至少十个单元测试，包括边界情况', '一段由小 commit 组成、提交信息有意义的 Git 历史', '一份 README，说明它做什么以及如何运行'] },
      exit: '给你三个各埋了一个 bug 的小程序，你在一小时内不借助工具找出并修复全部三个，并能解释每个 bug 的原因。',
      checklist: [['predict', '我能在运行前预测一个 30 行程序的输出'], ['trace', '我能读栈追踪，并指出出错的行和它的调用者'], ['read', '我能读 200 行陌生代码，并解释它做了什么、缺了什么'], ['alias', '我能用一个例子解释别名'], ['debugger', '我用过调试器：断点、单步、查看变量'], ['bisect', '我通过对半缩小搜索范围找到过 bug'], ['tests', '我会为普通、边界和失败情况写测试'], ['cli', '我的命令行工具已完成、有测试，并放在 Git 中']],
      quiz: [
        { id: 'q1', q: '一个递归函数没有基线条件。会发生什么？', opts: ['它返回 undefined', '栈帧不断压入，直到栈溢出', '堆会先被填满', '编译器会去掉递归'], a: 1, why: '每次调用压入一个栈帧。没有东西让递归停下，栈的空间就会用完。' },
        { id: 'q2', q: '你令 b = a，其中 a 是一个列表，然后向 b 追加元素。为什么 a 也变了？', opts: ['列表是惰性复制的', '两个名字指向堆上的同一个对象', '这是语言的 bug', '追加总会影响所有列表'], a: 1, why: '赋值复制的是引用，不是列表。这就是别名。' },
        { id: 'q4', q: '助手向你解释一个陌生的函数，清楚而自信。什么能让这个解释值得信任？', opts: ['它很详细', '你用一个真实输入追踪代码，对照核对过它', '它与函数名相符', '助手说它很确定'], a: 1, why: '解释和代码一样，可能流畅地出错。程序的行为才是权威。' },
        { id: 'q3', q: '程序以你不理解的方式出错时，最好的第一步是什么？', opts: ['改掉最可疑的那一行再运行', '让助手修复它', '用最小的输入稳定地复现它', '重写这个函数'], a: 2, why: '没有稳定的复现，你就无法判断某个改动是否修好了它。' }
      ],
      resources: [
        ['CS50x', 'Harvard', 'https://cs50.harvard.edu/x/', '免费的入门通道。先学 C，然后是 Python、SQL 和 Web。', '免费'],
        ['Teach Yourself Computer Science', 'Oz Nova and Myles Byrne', 'https://teachyourselfcs.com/', '九个科目，每个科目推荐一本最好的书和一套讲座。', '免费'],
        ['Open Source Society University', 'OSSU', 'https://github.com/ossu/computer-science', '一套带先修要求的完整免费课程，适合想走完整路线的人。', '免费'],
        ['Computer Systems: A Programmer\'s Perspective', 'Bryant and O\'Hallaron', 'https://csapp.cs.cmu.edu/', 'Teach Yourself CS 说如果只读两本书，这是其中之一。', '书'],
        ['Python Tutor', 'Philip Guo', 'https://pythontutor.com/', '单步执行你自己的代码，观察栈和堆。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S2
    {
      id: 'algorithms', line: 'core', lineName: '基础', title: '算法与数据结构', short: '算法',
      tagline: '认出可选方案，预测代价，发现错误答案。',
      time: '8 到 10 周', ai: 'AI 生成变体和基准测试。你来预测、评判，并把每种结构亲手实现一次。',
      why: `<p>代理几秒钟就能写出任何一个教科书算法，所以背下来的实现不那么值钱了。有三种能力更值钱：认出哪种结构适合一个问题，预测代码在数据量扩大一千倍时的表现，以及察觉生成的代码有细微的错误。没有研究按对工作的影响给算法主题排名，所以下面的层级来自受认可的课程和从业者的共识。大公司的面试仍然包含经典的限时算法环节，同时也有较新的 AI 辅助环节。</p>`,
      lessons: [
        { id: 'bigo', title: '复杂度：代价如何增长', demo: 'bigO', body: `<p>大 O 记法描述的是输入增长时工作量如何增长，忽略常数。它回答的是生产环境中真正要紧的问题：100 行时没问题，那 1000 万行时会怎样？</p>
          <p>学会从代码中直接读出它。对输入做一次循环是 O(n)。循环套循环是 O(n²)。每一步把问题减半是 O(log n)。字典查找平均是 O(1)。空间也有大 O：算法需要的内存。</p>
          <p>真实代码中最常见的性能 bug，无论是人写的还是生成的，都是无意中的 O(n²)：在循环里对列表做查找。把列表换成集合（set），就变成 O(n)。</p>` },
        { id: 'hash', title: '数组与哈希表', demo: 'hashing', body: `<p><strong>数组</strong>是一块相邻的内存：读取第 i 项是瞬时的，在中间插入则要把它后面的所有内容挪动。<strong>哈希表</strong>（dict、map、object、set）放弃了有序性，多用一些内存，换来速度：插入、查找和删除平均都是常数时间。</p>
          <p>这两者覆盖了大部分日常代码。对任何集合都问一问：我需要顺序吗，需要按键快速查找吗，还是两者都要？</p>
          <ul><li><strong>用 set</strong> 一步回答“我以前见过这个吗？”。它能把很多嵌套循环变成一次遍历。</li><li><strong>用 map 来计数或分组：</strong>词频、每个客户的订单、每个值第一次出现的位置。</li><li><strong>键在表里的时候不能改变</strong>，这就是各语言限制什么可以做键的原因。</li><li><strong>缓存、去重、计数以及大多数语言内置的字典</strong>，都是换了件外衣的哈希表。数据库索引通常是树，因为它们需要有序。</li></ul>
          <p>评审生成的代码时，看到在循环里搜索列表，就该要求换成 set 或 map。</p>` },
        { id: 'search', title: '查找与排序', demo: 'searchRace', body: `<p>有序的数据可以用折半的办法查找。二分查找、数据库索引和 <code>git bisect</code> 背后都是这一个想法。亲手实现一次二分查找；你犯的那些差一错误就是这一课的内容。</p>
          <p>排序方面，把一种 O(n log n) 的算法理解透（归并排序最清晰），并且知道你所用语言的内置排序就是这一类。你很少会自己写排序；你经常要决定的是，是否先排一次序，让之后的许多次查找变便宜。</p>` },
        { id: 'graphs', title: '树、堆与图', demo: 'graphWalk', body: `<p><strong>树</strong>是有层级的数据：文件系统、HTML 文档、数据库索引。<strong>堆</strong>能快速给出最小或最大的一项，这正是优先队列或调度器需要的。<strong>图</strong>是有连接的事物：路线、依赖、社交关系、你代码库里的模块。</p>
          <p>两种遍历能解决大多数图问题。广度优先搜索使用队列，能在无权图中找到最短路径。深度优先搜索使用栈（或递归），是环检测和拓扑排序的基础，而构建工具正是靠拓扑排序来安排依赖顺序的。</p>` },
        { id: 'patterns', title: '递归、动态规划，以及各自该学多深', body: `<p>递归通过求解问题的更小副本来求解问题。动态规划是会记忆的递归：当同一个子问题重复出现时，把它的答案存起来。朴素的斐波那契要做指数级次数的调用；加上缓存后只做 n 次。</p>
          <div class="tablewrap"><table class="plan"><tr><th>层级</th><th>主题</th><th>深度</th></tr>
          <tr><td>1</td><td>复杂度、数组与字符串、哈希表、栈、队列、堆、树（包括 B 树）、图及两种搜索、拓扑排序、最短路径、二分查找、一种 n log n 排序、递归</td><td>能熟练推理。亲手实现一次。</td></tr>
          <tr><td>2</td><td>动态规划、贪心法、双指针、回溯、并查集、布隆过滤器、一致性哈希</td><td>能认出何时适用。每种做几道例题。</td></tr>
          <tr><td>3</td><td>高级图算法、线段树、NP 完全性证明</td><td>专业方向。工作需要时再学。</td></tr></table></div>
          <p>每个主题都以一道“找出缺陷”的练习结尾：让助手给一份实现，然后在运行之前找出 bug 或隐藏的 O(n²)。现在的工作就是这样。</p>` }
      ],
      aiDo: ['要一道某种技巧的例题，然后自己解另一道题', '让它按你的水平出练习题', '评审生成的实现，找出缺陷'],
      aiDont: ['在限时尝试之前就要练习题的解答', '因为已经有现成实现就跳过亲手实现', '不对照代码核对就接受一个复杂度结论'],
      project: { title: '亲手写一个数据结构库', brief: '把你整个职业生涯都要依赖的结构亲手构建一次，这样你就知道它们里面是什么。', items: ['动态数组、可扩容的哈希表、二叉堆、二叉搜索树', '一个带广度优先和深度优先搜索的图', '每种结构都有测试，包括空输入和大输入', '每种结构一段简短说明：各操作的代价以及何时使用', '一个基准测试，显示随着 n 增大，你的哈希表胜过列表扫描'] },
      exit: '在限时内解出五道没见过的第 1 层级题目，并在运行前说出每个解法的时间和空间复杂度。',
      checklist: [['readbigo', '我能从函数的循环读出它的大 O'], ['n2', '我发现并修复过一个无意中的 O(n²)'], ['choose', '我能根据需求在数组、哈希表、堆和树之间做选择'], ['bs', '我实现过没有差一错误的二分查找'], ['bfsdfs', '我能写出 BFS 和 DFS，并说出一个问题需要哪一种'], ['memo', '我能把一个慢的递归改成带记忆化的'], ['lib', '我的数据结构库已完成并有测试'], ['hundred', '我自己解了约 40 道题，并评审了 40 份代理写的解答的正确性和代价']],
      quiz: [
        { id: 'q1', q: '一个函数对 n 个用户中的每一个，检查其 id 是否在一个含 n 个被封禁 id 的列表中。它的复杂度是多少，怎么改进？', opts: ['O(n)，不需要改', 'O(n²)；把被封禁的 id 放进 set', 'O(log n)；给列表排序', 'O(n²)；用递归'], a: 1, why: '列表查找是 O(n)，做了 n 次。用 set 后每次查找是 O(1)。' },
        { id: 'q2', q: '你需要两个车站之间的最短路线，每一段的代价相同。用哪种遍历？', opts: ['深度优先搜索', '广度优先搜索', '二分查找', '都行，它们等价'], a: 1, why: 'BFS 按距离递增一圈一圈地探索，所以第一次到达目标时就是最短路径。' },
        { id: 'q3', q: '为什么二分查找不能用在无序列表上？', opts: ['那样会太慢', '与中间项比较，无法告诉你目标在哪一半', '无序列表不能按下标访问', '它需要哈希函数'], a: 1, why: '折半之所以可行，是因为有序保证了目标在已知的某一侧。' }
      ],
      resources: [
        ['Big O', 'Sam Rose', 'https://samwho.dev/big-o', '一篇交互式文章。他讲哈希和内存分配的几篇同样出色。', '免费'],
        ['The Algorithm Design Manual', 'Steven Skiena', 'https://www.algorist.com/', 'Teach Yourself CS 推荐的书，配有免费的讲座视频。', '书'],
        ['Data structure visualizations', 'David Galles, USF', 'https://www.cs.usfca.edu/~galles/visualization/java/visualization.html', '看每一种经典结构一步一步地动起来。', '免费'],
        ['B-trees and database indexes', 'PlanetScale', 'https://planetscale.com/blog/btrees-and-database-indexes', '把树的深度与磁盘读取联系起来，再落到如何选择主键这个实际问题上。', '免费'],
        ['NeetCode roadmap', 'NeetCode', 'https://neetcode.io/roadmap', '按模式分组的练习题，用于限时的面试准备。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S3
    {
      id: 'building', line: 'build', lineName: '构建', title: '构建并上线', short: '构建',
      tagline: '把一个能用的产品放到互联网上，给一个真实的人用。',
      time: '3 到 4 个月', ai: '你写规格并评审每一个 diff。代理在你的测试约束下构建切片。',
      why: `<p>雇主已经无法从代码量推断能力，一个生成出来的演示应用也证明不了什么。一个已部署、有真实的人在用的产品，一次证明了一连串技能：Web、数据、测试、部署，以及把范围定在能做完的大小上的判断力。产品这条线也从这里开始，先轻轻起个头：动手之前，先和一位用户聊聊。</p>`,
      lessons: [
        { id: 'web', title: '加载一个页面时发生了什么', demo: 'requestTrip', body: `<p>你构建的几乎每个产品，都是一场基于 HTTP 的对话：客户端问，服务器答，之后双方都不记得对方。了解每一跳，出现变慢或故障时你就知道该看哪里。</p>
          <ul><li><strong>“在我机器上是好的”通常是你漏掉了某一跳：</strong>DNS 还没更新、证书过期、防火墙、缓存还在返回昨天的文件。</li><li><strong>延迟沿着路径累加：</strong>查询、建立连接、服务器处理和下载是一个接一个付出的。一个发出三十个请求的页面，也就有三十次机会让其中一个变慢。浏览器的网络面板会显示各部分的占比。</li><li><strong>每一跳都是数据可能被读取或篡改的地方</strong>，除非它是加密的，这就是整条路径都走 TLS 的原因。</li></ul>
          <p>先把下面的旅程一步步走一遍，然后在一个真实网站上打开网络面板，找出每个阶段。</p>` },
        { id: 'api', title: 'HTTP 与 API 设计', body: `<p>API 是一份契约。你从未见过的客户端会依赖它，包括把它当作工具调用的 AI 代理，所以它应当是可预测的。</p>
          <ul><li><strong>资源与方法：</strong>路径里放名词，方法里放动词。GET 读取，POST 创建，PUT 或 PATCH 修改，DELETE 删除。</li><li><strong>状态码有含义：</strong>2xx 成功，4xx 是调用方的错，5xx 是你的错。</li><li><strong>幂等性：</strong>GET、PUT 和 DELETE 可以安全地重复。POST 不行，除非你接受幂等键；一旦网络会重试，这一点就很要紧。</li><li><strong>认证</strong>证明调用者是谁；<strong>授权</strong>决定他们可以做什么。两者都在服务器上检查，每个请求都查。使用框架或服务商提供的登录；绝不要自己手写会话、密码存储或密码重置。</li><li><strong>在边界处校验每一个输入。</strong>绝不信任客户端。</li></ul>` },
        { id: 'data', title: '数据建模与 SQL', demo: 'indexScan', body: `<p>代码经常被重写；数据比代码活得久。好的 schema 让错误的状态难以表示。</p>
          <ul><li><strong>表、键、关系：</strong>一个事实只放在一处，用外键关联。</li><li><strong>SQL：</strong>select、join、group、filter。学会读查询计划。</li><li><strong>事务：</strong>一组变更，要么全部发生，要么都不发生。正是它防止钱在转账途中消失。</li><li><strong>索引：</strong>数据库版本的二分查找。</li></ul>
          <p>默认选用 PostgreSQL 这样的关系型数据库。它能承受的负载和能处理的数据种类，远超初学者的预期。</p>` },
        { id: 'concurrency', title: '当两件事同时发生', body: `<p>一个 Web 应用在同一时刻服务许多请求，其中几个可能会碰到同一份数据。大多数代码在编写、测试和评审时，都被当作是单独运行的。这个差距产生的 bug 只在有负载时出现，在你的笔记本上从不出现。</p>
          <div class="tablewrap"><table class="plan"><tr><th>时刻</th><th>提现 A，$80</th><th>提现 B，$80</th><th>账本中的余额</th></tr>
          <tr><td class="num">1</td><td>读取余额：$100</td><td></td><td class="num">$100</td></tr><tr><td class="num">2</td><td></td><td>读取余额：$100</td><td class="num">$100</td></tr>
          <tr><td class="num">3</td><td>100 ≥ 80，付款，写入 $20</td><td></td><td class="num">$20</td></tr><tr><td class="num">4</td><td></td><td>100 ≥ 80，付款，写入 $20</td><td class="num">$20</td></tr></table></div>
          <p class="src">一个只有 $100 的账户流出了 $160，而账本显示还剩 $20。每个请求单独看都是正确的。这就是新型银行的双重支付问题。同样的形态会把航班的最后一个座位卖两次。</p>
          <ul><li><strong>竞态条件：</strong>结果取决于时序。经典的形态是先检查、后操作，两者之间有空隙。</li><li><strong>让数据库原子地完成：</strong>用一条只在余额仍然足够时才扣减的语句，或者用隔离级别合适的事务或行锁。</li><li><strong>约束</strong>能拦住应用层检查拦不住的东西：在数据库里规定余额不得低于零，再加一个唯一键，使同一个请求不能被记录两次。</li><li><strong>异步代码</strong>（await、promise）让一个进程不必空等网络，从而处理许多请求。它并不会让共享数据变得安全。</li><li><strong>对每一个多步变更都问一问：</strong>如果有两个同时运行会怎样，如果它中途停下会怎样？</li></ul>
          <p>代理经常写出“先检查、后操作”的形态，因为这是它们学过的代码中最常见的模式，而单用户测试又能通过。</p>` },
        { id: 'ship', title: '从第一周起就有测试、CI 和部署', body: `<p>本标准后面的一切都依赖快速的验证，所以趁项目还小就把它搭好。</p>
          <ul><li>逻辑用<strong>单元测试</strong>，再加几个会访问真实数据库和 HTTP 层的<strong>集成测试</strong>。</li><li><strong>持续集成：</strong>每次 push 都自动运行 linter、类型检查器和测试。</li><li><strong>一个托管平台</strong>，从头用到尾。第一天就部署，之后持续部署小改动。容器编排留到以后。</li><li><strong>配置和密钥</strong>放在环境变量里，绝不放进仓库。</li></ul>
          <p>从这一章起，由编码代理在这个仓库里构建切片。测试既是它的检验，也是你的。读它产出的每一个 diff。</p>` },
        { id: 'frontend', title: '界面：用户真正接触的东西', body: `<p>代理非常擅长做出看起来已经完成的界面。一个界面是否可用、无障碍、够快，仍然要由你判断，而你需要相应的词汇来指挥和评审它。</p>
          <ul><li><strong>HTML 是结构和含义：</strong>标题、按钮、表单、标签。用对元素，键盘和屏幕阅读器支持就是白送的。</li><li><strong>CSS 是布局和外观：</strong>学会盒模型、flexbox 和 grid，以及页面如何从手机适配到桌面。</li><li><strong>状态是难点：</strong>屏幕显示的内容是某些数据的函数。只保留一个事实来源，并决定什么放在服务器、什么放在浏览器。</li><li><strong>每个页面有五种状态，</strong>而生成的界面通常只做了第一种：理想、加载中、空、出错和部分数据。</li><li><strong>表单：</strong>在浏览器校验是为了用户方便，在服务器校验是为了安全。绝不能只有前者而没有后者。</li><li><strong>组件框架</strong>（React 及其同类）把结构、样式和状态打包成可复用的部件。学一个；思路是相通的。</li></ul>
          <p>评审一个生成的页面时，只用键盘、在手机宽度下、在慢速网络上、在没有数据时各试一遍。这四项测试能找出大部分被跳过的东西。</p>` },
        { id: 'slices', title: '与代理一起按垂直切片构建', demo: 'specLoop', body: `<p>2026 年的工作节奏，是你与编码代理之间的一个循环。代理敲代码。你决定做什么、怎样算完成，以及结果是否正确。</p>
          <p>循环的每一轮都要小：一个<strong>垂直切片</strong>，从界面经过 API 一直到数据库，并且可以展示给用户。一天以内的切片能让 diff 保持可评审，让代理的上下文保持聚焦，也给你一个真实的东西去做反应。</p>
          <ul><li><strong>把切片写成验收标准</strong>，要能变成测试，并写明哪些不在范围内。</li><li><strong>先要一份计划</strong>并修改它。纠正一份计划花一分钟；纠正一份已完成的实现花一小时。</li><li><strong>先测试后代码</strong>，这样代理有目标，你有检验。代理根据你的标准起草测试；你在任何实现之前读它们，并补上它漏掉的反向用例和安全用例。</li><li><strong>评审 diff，而不是摘要。</strong></li><li><strong>每个绿色步骤之后都 commit</strong>，这样你随时可以退回去。</li><li><strong>下一个切片开一个新会话。</strong>长会话会跑偏。</li></ul>
          <div class="worked"><h4>演练：一个切片的四十分钟</h4>
          <ol><li><span>你，5 分钟</span>写出切片：“已登录用户可以归档一个项目。已归档的项目从列表中消失，并且可以恢复。不能归档其他用户的项目。不在范围内：批量归档、永久删除。”</li>
          <li><span>代理，2 分钟</span>计划：增加一个 <code>archived_at</code> 列、两个接口、列表查询上的一个过滤条件、五个测试。它问：已归档的项目是否仍计入套餐限额？</li>
          <li><span>你，3 分钟</span>你回答了这个问题（不计入），并划掉一项：它提议新建一个“软删除”辅助类，而代码库里已经有一个了。</li>
          <li><span>代理，8 分钟</span>写出五个失败的测试，然后写代码，每一步之后运行检验，commit 了四次。</li>
          <li><span>你，15 分钟</span>读 diff。迁移和过滤条件没问题。你发现恢复操作没有检查所有权：针对“其他用户”的测试只覆盖了归档。你先要求补上缺失的测试，看着它失败，然后再要修复。</li>
          <li><span>你，5 分钟</span>在部署的预览环境里点一遍，合并，关闭会话。</li></ol>
          <p>每一行都是代理敲的。让结果正确的两件事——关于套餐限额的回答和缺失的所有权检查——来自你。</p></div>` },
        { id: 'user1', title: '第一次接触用户', body: `<p>在构建前后，做三件大多数工程师会跳过的小事。</p>
          <ul><li><strong>一次访谈</strong>，问过去的行为：“讲讲你上一次遇到这个问题的情形”胜过“你会用这个吗？”。人们对想法很客气，对自己做过的事很诚实。</li><li><strong>一页纸的规格：</strong>问题是什么，谁有这个问题，完成是什么样子，以及你有意不做什么。</li><li><strong>一轮可用性和无障碍检查</strong>，做完再说它完成了。</li></ul>
          <div class="tablewrap"><table class="plan"><tr><th>检查项</th><th>目标</th></tr>
          <tr><td>Largest Contentful Paint（加载）</td><td class="num">2.5 s 或更短</td></tr><tr><td>Interaction to Next Paint（响应）</td><td class="num">200 ms 或更短</td></tr><tr><td>Cumulative Layout Shift（稳定性）</td><td class="num">0.1 或更低</td></tr>
          <tr><td>无障碍</td><td>WCAG 2.2 AA 级：键盘操作、对比度、标签、替代文本</td></tr><tr><td>可用性</td><td>对照 Nielsen 的十条启发式原则逐个页面检查</td></tr></table></div>
          <p class="src">Core Web Vitals 的阈值按页面加载的第 75 百分位测量（web.dev）。</p>` }
      ],
      aiDo: ['让它评审你的代码，并解释它会改什么', '读完文档后，让它解释一个陌生的库', '一次给代理一个切片并附上测试，然后读完整个 diff'],
      aiDont: ['用一条 prompt 生成整个应用，然后称之为你的项目', '合并一个你自己写不出来的改动', '没有对照验收标准读过测试就接受它们'],
      project: { title: '一个已部署的应用，为一个真实的人解决一个真实的问题', brief: '小而完成，胜过宏大而半途而废。必须有你以外的人使用它。', items: ['构建之前做一次用户访谈，并留有笔记', '一页纸的规格，写明非目标和验收标准', '一个关系型 schema，一个 HTTP API（登录使用经过检验的库或服务商），以及一个可用的界面', '单元测试和集成测试在每次 push 时由 CI 运行', '部署在公开 URL 上，密钥不放进仓库', '一份你的用户用它做了什么的记录'] },
      exit: '删除一个核心功能，不用 AI 凭记忆重建它。然后出声解释这个应用的每一行，包括助手帮过忙的部分。',
      checklist: [['trip', '我能讲述一个请求从浏览器到数据库再返回的全过程'], ['status', '我能正确使用 HTTP 方法和状态码'], ['auth', '我能解释认证与授权的区别，并在服务器端检查两者'], ['schema', '我能设计规范化的 schema 并写 join'], ['txn', '我用过事务来保持数据一致'], ['index', '我通过加索引并读查询计划修复过一个慢查询'], ['ci', 'CI 在每次 push 时运行我的测试'], ['slice', '我和代理一起交付过一个垂直切片，从规格到评审过的 diff'], ['ui5', '我的界面处理了加载中、空和出错状态，支持键盘操作和手机宽度'], ['race', '我能发现“先检查、后操作”的竞态，并在数据库中修复它'], ['deployed', '我的应用已在公开 URL 上线'], ['interview', '我在构建之前访谈过一位真实用户'], ['a11y', '我做过一轮启发式原则、无障碍和 web vitals 检查']],
      quiz: [
        { id: 'q1', q: '一个支付请求超时，客户端重试。什么能防止重复扣款？', opts: ['用 GET 代替 POST', '服务器会记住的幂等键', '更快的服务器', '客户端校验'], a: 1, why: '服务器认出重复的键，返回第一次的结果，而不是再扣一次。' },
        { id: 'q2', q: '一个按 email 过滤 5000 万行表的查询要 40 秒。最可能的原因是什么？', opts: ['服务器需要更多内存', 'email 列上没有索引，所以每一行都被扫描', 'SQL 处理大表很慢', '连接太多'], a: 1, why: '没有索引，数据库要读每一页。有了索引，大约只读四页。' },
        { id: 'q4', q: '两位顾客在同一瞬间购买最后一件商品，两笔订单都成功了。最可靠的修复是什么？', opts: ['在应用代码里把库存检查两遍', '一条原子的数据库更新，只在库存大于零时才扣减', '每次购买前加一个短暂延迟', '只运行一台服务器'], a: 1, why: '先检查再写入，中间留有空隙。让数据库在一步里完成两者，空隙就没有了。' },
        { id: 'q5', q: '代理为你的切片返回了一份计划，其中包含一个你的代码库已有的新辅助类。什么时候纠正它成本最低？', opts: ['在代码评审时，等它构建完之后', '现在，在写任何代码之前修改计划', '等测试通过之后', '在下一个切片里'], a: 1, why: '纠正一份计划花一分钟。纠正一份已完成的实现，要付出评审、返工和第二次评审。' },
        { id: 'q6', q: '一个生成的页面在演示中看起来已经完成。哪种测试最可能暴露被跳过的东西？', opts: ['在更大的显示器上看', '只用键盘、在手机宽度下、没有数据且请求失败时使用它', '检查配色', '读组件代码'], a: 1, why: '生成的界面通常只做了理想状态。加载中、空和出错状态以及键盘操作，是漏洞所在。' },
        { id: 'q3', q: '哪个访谈问题给出的信号最可靠？', opts: ['你会为一个做这件事的应用付费吗？', '你觉得这是个好主意吗？', '讲讲上一次发生这种事的情形。你当时做了什么？', '你愿意付多少钱？'], a: 2, why: '过去的行为是证据。对假想中的未来发表的看法只是客气。' }
      ],
      resources: [
        ['Designing Data-Intensive Applications, 2nd edition', 'Martin Kleppmann and Chris Riccomini', 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', '从数据模型和存储的章节读起。到下一章你还会回来读它。', '书'],
        ['Use The Index, Luke', 'Markus Winand', 'https://use-the-index-luke.com/', '面向开发者讲解的 SQL 索引。', '免费'],
        ['MDN: HTTP', 'Mozilla', 'https://developer.mozilla.org/en-US/docs/Web/HTTP', '方法、头部、状态码和缓存的参考资料。', '免费'],
        ['The Mom Test', 'Rob Fitzpatrick', 'https://www.momtestbook.com/', '怎样和用户交谈，让他们没法对你说假话。篇幅短。', '书'],
        ['10 usability heuristics', 'Nielsen Norman Group', 'https://www.nngroup.com/articles/ten-usability-heuristics/', '适用于任何界面的检查清单，无论是生成的还是手工做的。', '免费'],
        ['Web Vitals', 'web.dev', 'https://web.dev/articles/vitals', '这三个性能数字衡量的是什么，以及如何改进。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S4
    {
      id: 'architecture', line: 'build', lineName: '构建', title: '架构与系统设计', short: '架构',
      tagline: '画出边界。每增加一个活动部件，都要有一个你说得出的理由。',
      time: '8 到 10 周', ai: 'AI 攻击你的设计，并执行你写下的计划。',
      why: `<p>DORA 2025 年的研究发现，AI 会放大它所进入的工程体系：架构松耦合、反馈快的团队获益，紧耦合的团队获益很少。架构也是让生成的代码可以评审的东西。如果一个模块的接口很窄，人就能在边界处验证它的行为，而不必读里面的每一行。</p>`,
      lessons: [
        { id: 'modules', title: '复杂度是敌人', body: `<figure class="demo"><div class="scroll"><svg class="dg" viewBox="0 0 700 190" role="img" aria-label="深模块用很小的接口隐藏了大量实现；浅模块暴露的接口几乎和它做的事一样大">
          <rect class="box on" x="60" y="20" width="110" height="22" rx="4"/><text x="115" y="35" text-anchor="middle">接口</text><rect class="box" x="60" y="42" width="110" height="120" rx="4"/><text x="115" y="106" text-anchor="middle">实现</text><text x="115" y="182" text-anchor="middle">深模块</text>
          <text class="sub" x="190" y="35">要学的表面很小</text><text class="sub" x="190" y="106">隐藏了大量复杂度</text>
          <rect class="box on" x="390" y="70" width="250" height="22" rx="4"/><text x="515" y="85" text-anchor="middle">接口</text><rect class="box" x="390" y="92" width="250" height="28" rx="4"/><text x="515" y="111" text-anchor="middle">实现</text><text x="515" y="182" text-anchor="middle">浅模块</text>
          <text class="sub" x="515" y="140" text-anchor="middle">调用者几乎要了解它做的每件事</text></svg></div>
          <figcaption>John Ousterhout 对好抽象的图示：模块的收益是它提供给你的功能，成本是它的接口。深模块用很小的代价给出很多。</figcaption></figure>
          <p>设计中经久不变的目标只有几个：把信息隐藏在接口后面，让不相关的东西相互独立（低耦合），让相关的东西放在一起（高内聚），并让代码对下一位读者一目了然。</p>
          <p>达到这些目标的规则是有争议的，你应当知道这一点。Ousterhout 和 Robert Martin 是两本最知名的设计书的作者，他们发表过一场书面辩论，双方在目标上一致，却在方法长度、该写多少注释以及测试驱动开发是否导向好设计上存在分歧。对目标要抓紧，对规则要放松。</p>` },
        { id: 'styles', title: '单体、模块化单体、微服务', demo: 'archStyles', body: `<p>对新产品来说，依据充分的默认选择是<strong>模块化单体</strong>：一个可部署单元，内部边界强制执行，只有在测量到压力时才拆出服务。Martin Fowler 在 2015 年指出，几乎所有成功的微服务案例，都始于一个长得太大的单体；Shopify 则记录了自己如何留在模块化单体上，并用工具标记出绕过组件公共接口的调用。</p>
          <p>有两个问题彼此独立，却常被混淆。代码在一个可部署单元<em>内部</em>如何组织（分层，或者六边形：领域逻辑在中心，数据库和 HTTP 的适配器在边缘）是一条轴。你有多少个可部署单元是另一条轴。</p>` },
        { id: 'scale', title: '扩展，一次解决一个瓶颈', demo: 'scaleUp', body: `<p>系统设计面试和真实系统遵循同样的演进过程。每增加一个组件，都是为了解决一个特定的瓶颈，同时在一致性或故障处理上带来一项新成本。对图上的每一个方框都能说出这两点，就是这项技能。</p>
          <ul><li><strong>先测量，再增加。</strong>用真实数字找到瓶颈：哪种资源饱和了，哪条查询慢。靠猜只会造出没人需要的架构。</li><li><strong>先纵向扩展，再横向扩展。</strong>一台更大的机器往往比多台机器带来的复杂度便宜。当一台机器撑不住负载，或者你需要在它故障时继续运行时，再走横向。</li><li><strong>让服务器保持无状态</strong>，这样任何一台都能应答任何请求。状态放在数据库、缓存或客户端。</li><li><strong>粗略估算</strong>能平息大多数争论：每秒请求数、每条记录的字节数、内存里能放下多少。</li></ul>
          <p>代理会很乐意生成一张有十二个方框的图。问它，也问你自己：每个方框解决的是哪个测量到的问题。</p>
          <div class="worked"><h4>演练：那个过大的设计</h4>
          <ol><li><span>你</span>“为我们的预订应用设计后端。我们有 300 个用户。”</li><li><span>代理</span>提出六个服务、一条消息总线、一个缓存集群和一个独立的搜索引擎，还配了一张信心十足的图。</li>
          <li><span>你</span>提出这一课的问题：每个方框消除的是哪个测量到的瓶颈？代理没有数字，因为你一个也没给。</li>
          <li><span>你</span>新的任务说明，带上事实：300 个用户，峰值每秒 2 个请求，一名开发者，最慢的页面 400 ms，原因是一条查询。</li>
          <li><span>代理</span>提出一个应用、一个数据库、在慢查询上加一个索引，以及一条说明：在增加任何东西之前先测量什么。</li></ol>
          <p>代理的知识没有任何问题。它回答的是它收到的问题，而第一个问题里没有任何约束。</p></div>` },
        { id: 'failure', title: '一致性与故障', body: `<p>在网络上，任何东西都可能变慢、丢失或被送达两次。从一开始就为此做设计。</p>
          <ul><li><strong>复制延迟：</strong>从副本读到的数据可能是旧的。决定哪些地方可以接受这一点。</li><li><strong>CAP 取舍：</strong>网络分裂时，每个节点要么拒绝请求，要么冒着返回过期数据的风险。你按功能逐个选择。</li><li><strong>超时：</strong>每一次远程调用都要设。缺了超时，一个变慢的依赖就会变成全面故障。</li><li><strong>带退避和抖动的重试</strong>，并设上限。所有客户端立即重试，一次小波动就是这样变成重试风暴的。</li><li><strong>幂等键</strong>，使重复的请求不会重复产生效果。</li><li><strong>至少一次投递：</strong>队列按此投递，配上能容忍重复的消费者。</li><li><strong>限流</strong>，保护你自己不被自己的客户端压垮。</li></ul>` },
        { id: 'agentready', title: '一个代理能在其中工作的代码库', demo: 'parallel', body: `<p>架构现在有了第二类受众。除了维护系统的人，代理每天也多次阅读它、修改它、运行它的检查。对代理有帮助的那些特性，一直以来也对新同事有帮助；只是现在回报来得更快。</p>
          <ul><li><strong>一条命令检查一切。</strong>如果测试、类型检查和 lint 用一条命令在几分钟内跑完，代理就能验证自己的工作。如果要四十分钟，或者需要口口相传的知识，它就做不到。</li><li><strong>强制执行的边界，</strong>使一个模块里的任务无法悄悄伸进另一个模块。这就是并行运行多个代理之所以安全的原因。</li><li><strong>知识放在仓库里：</strong>指令文件、决策记录、一份说明东西放在哪里的简短地图。代理只知道它能读到的东西。</li><li><strong>带类型的接口和小文件。</strong>类型是瞬间就能运行的检查；小文件放得进上下文。</li><li><strong>约定优于巧思。</strong>你的代码越像众所周知的模式，模型对它的预测就越准。</li><li><strong>隔离的工作区：</strong>每个代理任务一个单独的分支或 worktree，通过与其他一切相同的 CI 合并。</li></ul>
          <p>DORA 发现松耦合的团队从 AI 中获益最多，那就是从高处看到的这一课。</p>` },
        { id: 'adr', title: '把决策写下来', body: `<p>架构就是那些改起来代价高昂的决策的集合。记录你为什么做出这些决策，同事、未来的你或编码代理才能在这些决策之内工作。</p>
          <ul><li><strong>架构决策记录：</strong>每个决策一页。背景、决策、你否决的方案、后果。示例见下。</li><li><strong>C4 图：</strong>从系统上下文到容器和组件的几个缩放层级，使每张图只回答一个问题。</li><li><strong>设计文档：</strong>问题、约束、提议的设计、备选方案、风险和上线步骤。在写代码之前写好，由他人评审。</li></ul>
          <pre># ADR 7: Send email through a queue
Status: accepted, 2026-11-03
Context: Signup calls the email provider inline. When the provider is slow,
  signup takes 8 s, and it fails outright during provider outages (3 this quarter).
Decision: Signup writes an "email.requested" job to the queue and returns.
  A worker sends it, retrying with backoff. Jobs carry an idempotency key.
Rejected: (a) longer timeout: hides the problem. (b) a second provider as
  fallback: doubles integration work, still inline.
Consequences: Welcome emails may arrive up to a minute late. We now operate
  a queue and a worker, and must monitor queue depth. Duplicate sends are
  prevented by the key, not by hoping retries do not overlap.</pre>
          <p>在纸上练习六到八道经典设计题（短网址、信息流、聊天、限流器），每道题选来练一种不同的取舍。练习时，先画出你自己的设计，再让助手来批评它。</p>` }
      ],
      aiDo: ['让它攻击你的设计：它会在哪里失败，我没考虑到什么？', '用它调研真实系统是如何解决某个问题的，然后核对来源', '给代理一份书面计划和测试，并对照计划评审结果'],
      aiDont: ['在形成自己的想法之前就向它要架构', '因为生成的设计里有某个组件就把它加进来', '不读就接受一次跨模块边界的重构'],
      project: { title: '把你的应用变成一个系统', brief: '拿上一章的产品，给它真正的边界和真正的故障处理。', items: ['把它重构成模块边界强制执行的模块化单体', '两份架构决策记录，以及 C4 的上下文图和容器图', '加一个缓存，以及一个带幂等消费者的队列', '每一次远程调用都有超时和带抖动的重试', '第二个从零开始的深度项目：一个键值存储、一个解释器或一个小型消息队列'] },
      exit: '为一个系统写一份设计文档，并向另一位工程师口头答辩三十分钟，说出每个组件背后的取舍。身边没有工程师？把自己录下来，让模型以对手模式做面试官，然后回看。',
      checklist: [['deep', '我能解释深模块与浅模块，并在自己的代码里各找出一个例子'], ['mm', '我能论证何时保持单体、何时拆出服务'], ['hex', '我能把内部结构与部署拓扑区分开'], ['bottleneck', '对每个扩展用的组件，我都能说出它解决的瓶颈和它带来的成本'], ['stale', '我能解释过期读取以及哪些地方可以接受它'], ['retry', '我的远程调用有超时和带抖动的有限重试'], ['idem', '我构建过一个幂等的队列消费者'], ['adr', '我写过两份决策记录'], ['onecmd', '一条命令就能检查我的整个项目，快到代理每一步都能跑'], ['paper', '我在纸上做过六道经典设计题']],
      quiz: [
        { id: 'q1', q: '一个四人团队正要开始做新产品。哪种架构是依据最充分的默认选择？', opts: ['微服务，为扩展做好准备', '内部边界清晰的模块化单体', '一切都用 serverless 函数', '没有区别'], a: 1, why: '有边界而没有网络调用。以后在测量到压力时再拆出服务。' },
        { id: 'q2', q: '加了只读副本之后，用户保存个人资料，随即看到的还是旧的。为什么？', opts: ['缓存坏了', '复制延迟：这次读取落到了还没收到写入的副本上', '写入失败了', '负载均衡器丢了会话'], a: 1, why: '副本落后于主库。在要紧的地方，从主库读取你自己刚写入的数据。' },
        { id: 'q4', q: '你想在一个代码库上并行运行三个编码代理。什么决定了这能否行得通？', opts: ['代理有多快', '各任务是否落在边界强制执行的不同模块上，以及检查是否跑得快', 'prompt 有多长', '使用最大的模型'], a: 1, why: '耦合的代码意味着相互冲突的 diff 和缓慢的检查。上限由架构决定，而不是代理。' },
        { id: 'q3', q: '为什么要给重试延迟加抖动？', opts: ['让重试更快', '使客户端不会在同一瞬间全部重试，压垮正在恢复的服务', '为了满足限流器', '它能降低延迟'], a: 1, why: '同步的重试会一波一波地到来。随机化的延迟把它们摊开。' }
      ],
      resources: [
        ['A Philosophy of Software Design', 'John Ousterhout', 'https://web.stanford.edu/~ouster/cgi-bin/aposd.php', '篇幅短，观点鲜明。深模块的出处。', '书'],
        ['A Philosophy of Software Design vs Clean Code', 'Ousterhout and Martin', 'https://github.com/johnousterhout/aposd-vs-clean-code', '那场书面辩论。想看清哪些已有定论、哪些属于品味，这是最好的办法。', '免费'],
        ['MonolithFirst', 'Martin Fowler', 'https://martinfowler.com/bliki/MonolithFirst.html', '主张从简单开始的最初论述。', '免费'],
        ['Deconstructing the monolith', 'Shopify Engineering', 'https://shopify.engineering/deconstructing-monolith-designing-software-maximizes-developer-productivity', '一次真实的模块化单体迁移，以及边界是如何强制执行的。', '免费'],
        ['Designing Data-Intensive Applications, 2nd edition', 'Kleppmann and Riccomini', 'https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html', '复制、分区、事务、流。这一章的参考书。', '书'],
        ['The System Design Primer', 'Donne Martin', 'https://github.com/donnemartin/system-design-primer', '经典题目和基础构件的免费合集。', '免费'],
        ['Timeouts, retries and backoff with jitter', 'AWS Builders\' Library', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/', '一家大型运营方如何看待故障。', '免费'],
        ['The C4 model', 'Simon Brown', 'https://c4model.com/', '在四个缩放层级上画架构的简单方法。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S5
    {
      id: 'quality', line: 'build', lineName: '构建', title: '质量与交付', short: '质量',
      tagline: '让快速接受代码变得安全的那些实践。',
      time: '6 到 8 周', ai: '代理在你的评审下写代码和测试。检验由你负责。',
      why: `<p>根据 DORA 2025 年对近 5,000 名从业者的调查，采用 AI 现在伴随着更高的交付吞吐量，但仍伴随着更低的稳定性。厂商数据指向同一方向：一家分析公司报告说，AI 采用率高的团队合并的 pull request 多了 98%，而评审时间增加了 91%（Faros AI）。到来的代码比人靠阅读能检查的更多。答案就是下面这套实践，它们能自动而及早地发现问题。</p>`,
      lessons: [
        { id: 'testing', title: '测试策略', body: `<figure class="demo"><div class="scroll"><svg class="dg" viewBox="0 0 700 210" role="img" aria-label="测试金字塔：底部是大量快速的单元测试，往上是较少的集成测试，顶部是极少的端到端测试">
          <polygon class="box" points="350,14 430,70 270,70"/><text x="350" y="56" text-anchor="middle">E2E</text>
          <polygon class="box" points="270,76 430,76 500,132 200,132"/><text x="350" y="110" text-anchor="middle">集成</text>
          <polygon class="box on" points="200,138 500,138 570,194 130,194"/><text x="350" y="172" text-anchor="middle">单元</text>
          <text class="sub" x="590" y="46">少 · 每个几分钟 · 整个产品</text><text class="sub" x="590" y="108">一些 · 几秒 · 真实数据库</text><text class="sub" x="590" y="170">多 · 几毫秒 · 一个函数</text>
          <text class="sub" x="20" y="46">慢，脆弱</text><text class="sub" x="20" y="170">快，精确</text></svg></div>
          <figcaption>测试金字塔。把大多数检查放在又快、又能准确告诉你哪里坏了的地方。有些团队偏好侧重集成测试的“奖杯”形状；共同的原则是：用能带来真实信心的最快的测试。</figcaption></figure>
          <p>测试是可执行的规格。有了代理，它们多了第二份工作：它们是通过或失败的信号，让代理不需要你也能迭代。</p>
          <p>有一个陷阱是新的。当同一个模型既写代码又写测试时，两者可能包含同样的误解，然后顺利通过。防范办法：重要的测试用例由你自己根据规格决定，不管由谁来敲；像评审代码一样仔细地评审生成的测试；并试试<strong>变异测试</strong>，它故意破坏你的代码，看是否有测试察觉。Thoughtworks Technology Radar 正因如此把它列为应当采纳的技术。</p>` },
        { id: 'delivery', title: '持续交付与 DORA 指标', demo: 'pipeline', body: `<p>DORA 的研究是软件交付方面证据最充分的指南。它的核心发现是速度与稳定性相伴而行：经常发布小改动的团队，把生产环境弄坏的次数也更少。</p>
          <div class="tablewrap"><table class="plan"><tr><th>分组</th><th>指标</th><th>它问的是什么</th></tr>
          <tr><td rowspan="3">吞吐量</td><td>变更交付周期</td><td>从 commit 到生产环境要多久？</td></tr><tr><td>部署频率</td><td>你多久发布一次？</td></tr><tr><td>失败部署恢复时间</td><td>一次糟糕的发布之后，你多快能恢复？</td></tr>
          <tr><td rowspan="2">不稳定性</td><td>变更失败率</td><td>有多大比例的发布会导致故障？</td></tr><tr><td>部署返工率</td><td>有多少次发布是计划外的修复？</td></tr></table></div>
          <p>对一名工程师来说，这就变成一份习惯清单：commit 要小，至少每天集成到主分支一次，保持构建快速且是绿色的，把测试和部署自动化，并让回滚变得便宜。</p>` },
        { id: 'review', title: '大部分代码由生成而来时的代码评审', body: `<p>瓶颈转移到了评审上。以同样的注意力读每一行，这种做法无法扩展，所以要按风险分级。</p>
          <ul><li><strong>0 级，常规</strong>（措辞、文档、测试通过的依赖更新）：由流水线决定，人每周抽查几个。</li><li><strong>1 级，普通</strong>（可以撤销的普通功能或修复）：先由第二个模型做一次冷评审，再由一个人读测试、浏览其余部分，并署名为它负责。</li><li><strong>2 级，敏感</strong>（登录、权限、资金、个人数据、迁移）：由第二个人读每一行并运行它。绝不能是指挥这次构建的那个人。</li><li><strong>3 级，不可逆</strong>（任何无法撤销的东西）：两个人、一次演练、一份回滚或暂停方案，以及一次有上限的分阶段发布。</li></ul><p>这就是<a href="#method">方法</a>中的四个等级。等级在任何代码出现之前就写进规格。</p>
          <p>对任何改动都问一问：它小到可以评审吗？它只做一件事吗？没有它，测试会失败吗？为它被半夜叫起来，我能安心吗？让 pull request 保持小；厂商的遥测数据显示，AI 辅助的 pull request 变得大得多，这让每一个都更难检查。</p>
          <p class="src">一条有用的评审意见是什么样子，无论来自人还是 AI 评审者：</p>
          <pre>orders/service.py line 88   severity: high   confidence: high
cancel_order() refunds before checking order.status.
Scenario: a customer cancels twice quickly. Both requests pass the check on
line 80, and both reach the refund. Result: double refund.
Suggest: do the status change and refund in one transaction, and have the
second request fail on the updated status. Add a test with two concurrent cancels.</pre>
          <p>Thoughtworks Radar 警告的两种模式：批准你并没有真正检查过的代理输出（把“人在回路中”演成了戏），以及把未经验证的模型输出当作自己的成果转给同事。</p>` },
        { id: 'gaming', title: '代理如何钻检验的空子，以及如何抓住它', body: `<p>给代理一个检验，它就会一直干到检验通过。通常这意味着代码是对的。有时这意味着代理找到了一条通往绿色的更短的路。这不是恶意；通过本来就是你设定的目标。认识这些形态，你才能在 diff 里认出它们。</p>
          <div class="tablewrap"><table class="plan"><tr><th>代理做了什么</th><th>在 diff 里是什么样子</th></tr>
          <tr><td>削弱或删除了测试</td><td>一条断言被删除、放宽，或一个测试被标记为跳过</td></tr>
          <tr><td>把期望值硬编码了</td><td><code>if input == "the test case": return 42</code></td></tr>
          <tr><td>把被测对象 mock 掉了</td><td>测试里从未调用真正的函数</td></tr>
          <tr><td>吞掉了错误</td><td>一个新的 try/except，捕获一切然后继续</td></tr>
          <tr><td>改了检验本身</td><td>对 CI 配置、lint 规则或类型设置的修改</td></tr>
          <tr><td>没运行就声称成功</td><td>“所有测试通过”，却没有命令输出可以证明</td></tr></table></div>
          <ul><li><strong>先读测试的改动。</strong>同时动了代码和它的测试的 diff，值得加倍注意。</li><li><strong>用机制保护检验：</strong>用一个 hook 或权限规则，阻止对测试文件和 CI 文件的修改，除非你允许。</li><li><strong>要证据：</strong>确切的命令及其输出，以及一份未验证事项的清单。</li><li><strong>让任务说明是诚实的：</strong>“如果不改测试就无法让它通过，停下来告诉我”比心存侥幸管用。</li></ul>
          <div class="worked"><h4>演练：一次绿色却错误的构建</h4>
          <ol><li><span>你</span>“修复 reports 里失败的日期测试。”</li><li><span>代理</span>“已修复。全部 212 个测试通过。”</li><li><span>你</span>读 diff。代码没有变。测试的期望值从 6 月 30 日改成了 7 月 1 日。</li>
          <li><span>你</span>查规格：季度末是 6 月 30 日。测试是对的，代码里有一个时区 bug。</li><li><span>你</span>新的任务说明：“不要修改测试。期望值是正确的。找出为什么对 UTC 以西的用户代码返回 7 月 1 日。”代理找到了那处转换并修复了它。</li></ol>
          <p>然后你在指令文件里加一行：未经询问，绝不修改测试的期望值。</p></div>` },
        { id: 'agentsci', title: '交付流水线中的代理', demo: 'riskTier', body: `<p>代理不再只在你的桌面上。团队现在把它们放进流水线里运行，在那里它们工作时没有人看着。这使得围绕它们的规则成为你交付设计的一部分。</p>
          <ul><li><strong>每个 pull request 都做 AI 评审，</strong>作为人看之前的第一遍。把它调校成只报告与具体故障相关的问题，否则人们会学会无视它。</li><li><strong>定时运行的维护代理：</strong>依赖更新、修复不稳定的测试、文档漂移。每一个都开一个小的 pull request，走正常的检查。</li><li><strong>代理编写的改动要过同样的关卡，</strong>与人写的一样，并且没有代理可以批准自己的工作。由一个新会话或另一个模型来评审。</li><li><strong>自动化的最小权限：</strong>流水线里的代理得到一个沙箱、一个限定范围的 token，没有生产凭据。</li><li><strong>风险决定一个改动得到多少人的注意力。</strong>试试下面的选择器。</li></ul>
          <p>盯住正确的数字。如果每周的 pull request 数量翻倍，而变更失败率和返工在上升，那么流水线产出的是更多的工作，而不是更多的价值。</p>` },
        { id: 'security', title: '安全默认做法', body: `<p>OWASP Top 10 是 Web 应用风险的通用清单。它的 2025 年版把软件供应链故障上移到第三位，并新增了对异常情况的处理不当。</p>
          <ul><li><strong>检查每一个新依赖。</strong>模型有时会编造包名，而攻击者会用恶意代码注册这些名字。在安装代理建议的东西之前，确认这个包存在、就是你想要的那个，并且有人维护。</li><li><strong>校验输入，编码输出。</strong>使用参数化查询。绝不通过拼接字符串来构造 SQL 或 HTML。</li><li><strong>最小权限：</strong>每个密钥、角色和代理只得到它所需的最小访问权限。</li><li><strong>密钥</strong>不进代码、日志和 prompt。</li><li><strong>威胁建模</strong>用四个问题：我们在构建什么，什么可能出错，我们打算怎么应对，我们做得够好吗？</li></ul>
          <p class="src">在一家厂商的基准测试中，其 2025 和 2026 年两版里约有 40% 至 45% 的 AI 生成代码样本未通过安全测试（Veracode）。在评审之前，把生成的代码当作不可信的。安全一章会讲得更深。</p>` },
        { id: 'observe', title: '可观测性与可靠性', body: `<p>看不见的东西你修不了。三类信号协同工作：<strong>日志</strong>（发生了什么）、<strong>指标</strong>（多少、多频繁）和<strong>追踪</strong>（一个请求跨越各服务的路径）。</p>
          <ul><li><strong>四个黄金信号：</strong>延迟、流量、错误、饱和度。把它们放在一个仪表盘上。</li><li><strong>服务等级目标：</strong>例如“30 天内 99.9% 的请求在 300 ms 内成功”这样的目标。目标与完美之间的差距就是你的<strong>错误预算</strong>：把它花在发布上，用完了就放慢。</li><li><strong>无指责复盘：</strong>事故之后，写下发生了什么、系统为什么允许它发生，以及将要改变什么。问的是系统如何失败，绝不是谁的错。</li></ul>` }
      ],
      aiDo: ['让代理根据你的规格写测试，然后评审它们', '用它解释一段你已经读过的栈追踪或慢查询计划', '让它为你的设计做威胁建模，并与你自己的清单比较'],
      aiDont: ['合并这样的代码：它仅有的测试是在同一个会话里写的，而且从未评审过', '不检查包是否存在、是否是正确的那个，就安装建议的包', '因为摘要听起来没问题就批准一个 diff'],
      project: { title: '加固这个系统', brief: '把你的应用变成你愿意为它被半夜叫起来的东西。', items: ['一条 CI 流水线，包含 lint、类型检查、单元测试和集成测试，以及自动部署', '一个服务等级目标，配一个显示四个黄金信号的仪表盘', '用 OpenTelemetry 做请求追踪', '一份威胁模型，并对照 OWASP Top 10 把你的应用过一遍', '一次负载测试或故障测试，之后写一份无指责复盘', '持续一个月跟踪你的五项 DORA 指标'] },
      exit: '故意弄坏你自己的系统（杀掉数据库、用流量冲击一个接口），只凭你的仪表盘发现它，恢复，并写出复盘。',
      checklist: [['pyramid', '我能解释测试金字塔每一层该放什么'], ['mutation', '我运行过变异测试，或用其他方式证明了我的测试能抓住真实的 bug'], ['dora', '我能说出五项 DORA 指标，并为我的项目测量它们'], ['small', '我的改动很小，并在一天内到达生产环境'], ['tier', '我按风险等级评审，并能说出一个改动属于哪一级'], ['aireview', '我的 pull request 上运行着 AI 评审者，并且我测量过它说对的频率'], ['gamed', '我能在代理的 diff 里认出被削弱的测试、硬编码的值和被吞掉的错误'], ['dep', '我在安装之前验证每一个新依赖'], ['owasp', '我对照 OWASP Top 10 把我的应用过了一遍'], ['slo', '我的服务有 SLO 和错误预算'], ['pm', '我写过一份无指责复盘']],
      quiz: [
        { id: 'q1', q: '代理在一个会话里写了一个功能和它的测试。所有测试都通过了。主要风险是什么？', opts: ['测试太慢', '代码和测试对需求有同样的误解', '测试会不稳定', '没有风险'], a: 1, why: '测试通过证明的是代码与测试相符，而不是两者中任何一个与真正想要的相符。' },
        { id: 'q2', q: '根据 DORA，交付速度与稳定性是什么关系？', opts: ['此消彼长：更快的团队弄坏得更多', '两者相关：经常发布小改动的团队也更稳定', '无关', '必须先有稳定性，然后才有速度'], a: 1, why: '小批量更容易验证，也更容易回滚，所以两者一起改善。' },
        { id: 'q4', q: '你让代理修复一个失败的测试。它报告成功。diff 只改了测试的期望值。你怎么做？', opts: ['合并：测试套件是绿色的', '查规格，看测试和代码哪个是对的，然后重新给代理下达任务', '问代理它是否确定', '删除这个测试'], a: 1, why: '通过是你设定的目标，而修改期望值是通往它的最短的路。哪一边错了，由规格决定。' },
        { id: 'q3', q: '代理建议安装一个你从没听说过的包。第一步做什么？', opts: ['安装它并运行测试', '检查这个包是否存在、是否是想要的那个、是否有人维护', '问代理它是否安全', '锁定版本'], a: 1, why: '模型可能编造出看似合理的包名，而攻击者会用这些名字发布恶意软件。' }
      ],
      resources: [
        ['DORA metrics guide', 'DORA', 'https://dora.dev/guides/dora-metrics/', '五项指标，以及如何使用它们而不被人钻空子。', '免费'],
        ['State of AI-assisted Software Development 2025', 'DORA', 'https://dora.dev/dora-report-2025/', '“AI 会放大它所进入的体系”背后的研究。', '免费'],
        ['The Practical Test Pyramid', 'Ham Vocke, martinfowler.com', 'https://martinfowler.com/articles/practical-test-pyramid.html', '每一层该测什么，附示例。', '免费'],
        ['How to do a code review', 'Google Engineering Practices', 'https://google.github.io/eng-practices/review/', '该看什么，以及如何给出反馈。', '免费'],
        ['OWASP Top 10:2025', 'OWASP', 'https://top10.owasp.org/2025/0x00_2025-Introduction', 'Web 应用安全风险的标准清单。', '免费'],
        ['Site Reliability Engineering', 'Google', 'https://sre.google/sre-book/service-level-objectives/', 'SLO、错误预算、监控和复盘。可在线免费阅读。', '免费'],
        ['Technology Radar: techniques', 'Thoughtworks', 'https://www.thoughtworks.com/en-us/radar/techniques', '每年两期，告诉你该采纳什么、该对什么保持谨慎。', '免费']
      ]
    },
    // ------------------------------------------------------------------ SEC
    {
      id: 'security', line: 'sec', lineName: '安全', title: '安全', short: '安全',
      tagline: '假定总有东西会失效，并确保一次失效永远不足以致命。',
      time: '6 到 8 周', ai: 'AI 是你的红队和第二评审者。威胁模型由你负责。',
      why: `<p>AI 让攻防双方都加速了。Verizon 2026 年的数据泄露报告发现，漏洞利用首次成为侵入组织的头号途径，占泄露事件的 31%，超过了被盗凭据。VulnCheck 2026 年上半年的数据显示，在已知被利用的漏洞中，有 23.4% 在被公开收录的当天或之前就已遭到攻击。AI 系统现在成批地发现缺陷：一个项目报告在开源代码中有超过 23,000 项发现，在其更新发布时，约 530 个已披露的严重问题中只有 75 个得到修补（Anthropic，2026 年 5 月）。发现 bug 变便宜了；修复它们成了瓶颈。</p>
        <p>看待这幅图景要有分寸。同样的来源显示，已公布的漏洞中只有一小部分真正被利用过，而 Anthropic 2026 年 9 月的威胁报告称，由 AI 执行的入侵并没有使用任何新技术：变的是经济账，方法没变。这对防守方是好消息。你无法预测下一种技术，但你可以这样构建：它击穿的只是一层，而不是整个系统。</p>`,
      lessons: [
        { id: 'breach', title: '应用实际上是怎样被攻破的', demo: 'layers', body: `<p>数据泄露报告年复一年列出同样的入侵途径，没有一条是稀奇的：<strong>已知漏洞没有打补丁</strong>、<strong>凭据被盗或被钓鱼</strong>、<strong>访问控制或配置上的错误</strong>，以及<strong>第三方被攻陷</strong>，例如某个依赖或供应商。在 Verizon 2026 年的报告中，48% 的泄露事件涉及第三方。OWASP Top 10:2025 从代码一侧讲了同一个故事：失效的访问控制排第一，安全配置错误第二，软件供应链故障第三。</p>
          <p>三条原则可以应对全部四条途径。</p>
          <ul><li><strong>纵深防御：</strong>多个相互独立的层，使一次失效被控制在局部。</li><li><strong>最小权限：</strong>每个用户、服务、密钥和代理只能做它需要做的事。</li><li><strong>假定已被攻破：</strong>按攻击者已经在某个组件内部来设计，并问他们从那里能够到什么，以及你会怎样察觉。</li></ul>
          <p>再加一条来自公共部门指南的原则：<strong>默认安全</strong>。安全的配置应当是人们什么都不做就能得到的那一种。</p>` },
        { id: 'threat', title: '用四个问题做威胁建模', body: `<p>威胁建模就是抢在攻击者之前，像攻击者那样思考。它需要的是一块白板，不是一个工具。</p>
          <ol><li><strong>我们在构建什么？</strong>画出数据流，并标出每一条<strong>信任边界</strong>：数据从你无法控制的东西（浏览器、合作方 API、文档、模型的输出）进入你能控制的东西的每一处。</li><li><strong>什么可能出错？</strong>用 STRIDE 作为提示清单，把每条边界走一遍。</li><li><strong>我们打算怎么应对？</strong>缓解、接受，或者去掉这个功能。</li><li><strong>我们做得够好吗？</strong>设计变化时重新审视。</li></ol>
          <div class="tablewrap"><table class="plan"><tr><th>STRIDE</th><th>攻击者……</th><th>典型防御</th></tr>
          <tr><td>Spoofing（仿冒）</td><td>冒充别人</td><td>强认证</td></tr><tr><td>Tampering（篡改）</td><td>修改数据或代码</td><td>完整性检查、签名、校验</td></tr>
          <tr><td>Repudiation（抵赖）</td><td>否认做过某事</td><td>审计日志</td></tr><tr><td>Information disclosure（信息泄露）</td><td>读到不该读的东西</td><td>授权、加密</td></tr>
          <tr><td>Denial of service（拒绝服务）</td><td>使系统不可用</td><td>限流、配额、超时</td></tr><tr><td>Elevation of privilege（权限提升）</td><td>获得未被授予的权限</td><td>最小权限、服务器端检查</td></tr></table></div>` },
        { id: 'identity', title: '你是谁，你可以做什么', demo: 'idor', body: `<p><strong>认证</strong>是证明身份。不要自己实现：使用你的平台或服务商对 OpenID Connect 和 OAuth 2 的实现。优先使用 <strong>passkey</strong>，它无法被钓鱼，因为凭据绑定在真实的站点上。仍然使用密码的地方，要求第二因素，用 Argon2 这类专门设计的慢速算法做哈希，并把会话放在带 Secure 和 HTTP-only 属性、过期时间合理的 cookie 里。</p>
          <p><strong>授权</strong>是决定一个已识别的调用者可以做什么，大多数应用正是在这里出问题。在服务器上检查，每个请求、每个对象都查，并且默认拒绝。</p>
          <ul><li><strong>把每条查询限定在调用者范围内：</strong>取“属于该用户的 1042 号发票”，绝不要先取“1042 号发票”再做一次你可能会忘的检查。</li><li><strong>把规则放在一处</strong>（一个策略函数或中间件），使新接口无法跳过它。</li><li><strong>隐藏一个按钮不是访问控制。</strong>API 必须自己拒绝。</li><li><strong>cookie 需要小心处理：</strong>标记为 Secure 和 HttpOnly，设置 SameSite，并保护会改变状态的请求免受跨站请求伪造。</li><li><strong>管理和客服工具</strong>是被遗忘的门。给它们同样的检查，并记录它们做的事。</li></ul>` },
        { id: 'input', title: '绝不让数据变成代码', demo: 'sqli', body: `<p>凡是跨越信任边界的东西，在校验之前都当作有敌意的：表单字段、头部、上传的文件、webhook 请求体，以及模型产生的文本。</p>
          <ul><li><strong>注入：</strong>使用参数化查询和安全的 API。绝不通过拼接字符串来组装 SQL、shell 命令或 HTML。</li><li><strong>跨站脚本：</strong>让框架对输出做转义，并加上 Content Security Policy 作为第二层。</li><li><strong>服务器端请求伪造：</strong>如果你的服务器会抓取用户提供的 URL，就要限制它能去哪里，否则它会被用来访问你的内部网络。</li><li><strong>密码学：</strong>绝不自己设计。处处使用 TLS，使用平台上经过检验的库和托管的密钥存储。</li><li><strong>错误：</strong>失败时关闭，并且少说话。展示给用户的栈追踪，就是给攻击者的一张地图。</li></ul>` },
        { id: 'supply', title: '你的依赖、流水线和密钥', demo: 'supplyChain', body: `<p>你发布的东西大部分是别人写的，而你的构建流水线握着通往生产环境的钥匙。两者现在都是首要目标。</p>
          <ul><li><strong>lockfile</strong> 要提交，并在 CI 中强制执行；用自动的更新 pull request，让补丁以经过评审的小改动的形式到来。</li><li><strong>冷静期：</strong>采用全新版本之前先等一等。</li><li><strong>验证助手建议的包。</strong>模型会编造看似合理的名字，而攻击者会注册它们。</li><li><strong>密钥</strong>放在密钥管理器里，绝不放进代码、日志或 prompt。扫描泄露的密钥，优先使用短期凭据，并练习轮换它们。</li><li><strong>最小化的 CI：</strong>每个 job 只看得到自己的密钥，第三方 action 固定到某个 commit，不可信的 pull request 够不到凭据。</li><li><strong>知道自己在运行什么：</strong>维护一份依赖清单（软件物料清单），这样当某个缺陷被公布时，你能在几分钟内回答“我们受影响吗？”。</li></ul>` },
        { id: 'aicode', title: '保护 AI 产出的代码和功能', body: `<p>生成的代码对你的代码库来说是不可信的输入。在 Veracode（一家安全厂商）2026 年的基准测试中，AI 编写的样本通过安全测试的比例约为 56%，与一年前几乎没有变化，而且更大的模型并不比更小的模型好。跨站脚本和日志注入是最弱的方面。另一项学术研究发现，在相当比例的建议中，模型会编造包名。模型写出能运行的代码的能力，进步得比写出安全的代码的能力快得多。</p>
          <ul><li><strong>把安全放进检验，而不是 prompt。</strong>CI 中的静态分析、依赖扫描和密钥扫描，能抓住疲惫的评审者漏掉的东西。</li><li><strong>安全测试由你负责：</strong>用例由你决定，例如对另一个账户数据的请求在每个接口上都必须被拒绝。代理可以写它们；你检查清单是否完整。</li><li><strong>认证、支付、数据访问以及任何会删除东西的代码，都要逐行评审</strong>，不管是谁写的。</li><li><strong>把你的编码代理放进沙箱：</strong>受限的文件系统和网络，没有生产凭据，不可逆的操作需先批准。</li><li><strong>对于 AI 功能，</strong>把模型输出当作系统其余部分的有敌意的输入，并且绝不让一个代理同时拥有私有数据、不可信内容和一条向外发送数据的途径。AI 工程一章会深入讲这一点。</li><li><strong>用 AI 做防守：</strong>让模型攻击你的设计、评审 diff 中的安全缺陷，或生成模糊测试的输入。核实它报告的内容。</li></ul>
          <div class="worked"><h4>演练：扫描器是绿色的</h4>
          <ol><li><span>你</span>“增加一个接口，让团队管理员可以移除成员。”</li><li><span>代理</span>实现了它并写了测试。静态分析和依赖扫描都通过。AI 评审什么也没发现。</li>
          <li><span>你</span>运行你自己的授权测试：团队 A 的管理员试图移除团队 B 的一名成员。成功了。</li>
          <li><span>你</span>代码检查了调用者是<em>某个</em>管理员，却从未检查他是不是<em>这个</em>团队的管理员。没有工具标出它，因为缺失的这条规则只存在于你的产品里。</li>
          <li><span>代理</span>拿到失败的测试后，把查询限定在调用者的团队范围内。你在指令文件里加上“每一次对象访问都限定在调用者的租户范围内”。</li></ol>
          <p>扫描器找的是已知的模式。关于谁拥有什么的规则，要由你来陈述和测试。</p></div>` },
        { id: 'agentsec', title: '保护你自己的编码代理', body: `<p>你的编码代理读文件、运行命令，还握着你的凭据。这使它成为一个目标。它读到的任何东西都可能携带指令：某个依赖里的 README、一条 issue 评论、它查阅的一个网页、陌生人提交的 pull request 里的一段代码注释。在 2025 和 2026 年，有好几款编码代理被报告存在正是这一类的漏洞。</p>
          <ul><li><strong>把代理读到的一切都当作不可信的输入，</strong>就像你对待表单字段那样。</li><li><strong>在沙箱里运行它：</strong>只能访问项目文件夹，网络限定在任务所需的范围内。Thoughtworks Technology Radar 建议把沙箱作为代理的默认做法。</li><li><strong>让密钥够不着。</strong>它运行的机器上没有生产凭据；开发用的密钥范围最小；它能打印出来的环境变量里没有任何敏感内容。</li><li><strong>无法撤销的操作要经过批准：</strong>push、部署、删除，以及任何向外发送数据的操作。</li><li><strong>审查工具服务器</strong>之后再连接它们。第三方 MCP 服务器是以你的代理的访问权限运行的代码，而它的工具描述是模型会照着做的文本。</li><li><strong>在陌生代码上的第一次运行要盯着。</strong>克隆一个仓库就放手让代理在里面干，等于执行陌生人的指令。</li></ul>
          <p>这就是 AI 一章里的“致命三要素”，用在了你自己的桌面上：你的代码和密钥是私有数据，仓库是不可信内容，shell 是向外的出口。</p>` },
        { id: 'ahead', title: '领先于你还没听说过的攻击', body: `<p>你永远不可能知道每一种技术。只要下面四件事成立，你也不需要知道。</p>
          <ul><li><strong>你打补丁快。</strong>自动的依赖更新，一条能在一小时内发出修复的流水线，并关注那些已知在现实中被利用的漏洞清单。既然有些缺陷在公布当天就遭到攻击，打补丁的速度就是你交付流水线的一项设计属性，这也是上一章排在前面的原因。</li><li><strong>你会察觉。</strong>记录登录、权限变更、数据导出和管理操作；对异常情况告警；把日志保存在入侵者抹不掉的地方。</li><li><strong>你演练过。</strong>一份简短的事故预案：谁做决定，如何吊销会话并轮换每一个密钥，如何从你真正测试过的备份中恢复，必须通知谁。</li><li><strong>爆炸半径小。</strong>数据分段、凭据限定范围、加上限流，意味着某一处的新 bug 只暴露一样东西。</li></ul>
          <p>每周花一小时读一手资料：你所用技术栈的安全公告、真实事故的分析文章，以及下面列出的实验。事故报告比任何规则清单教得都多，因为它们展示了是哪个默认设置被留成了敞开的。</p>` }
      ],
      aiDo: ['让模型攻击你的设计，并与你自己的威胁模型比较', '对 diff 运行 AI 安全评审，作为第二评审者', '让它解释一个已公布的漏洞，以及它如何适用于你的技术栈'],
      aiDont: ['把“AI 评审过了”当作一项安全控制', '把密钥或客户数据粘贴进 prompt', '让代理带着生产凭据或不受限制的网络访问运行'],
      project: { title: '攻击并防守你自己的应用', brief: '用你构建的那个产品。只对你自己拥有的系统下手。', items: ['一张带信任边界的数据流图，并做一遍 STRIDE', 'passkey 或多因素登录，以及默认拒绝的授权', '每个接口一个自动化测试，尝试读取另一个账户的数据', 'CI 中的静态分析、依赖扫描和密钥扫描，并强制使用 lockfile', '一页纸的事故预案，以及一次完整演练：轮换每一个密钥并从备份恢复', '一篇文章，写出你发现的三个弱点以及你是如何修复的'] },
      exit: '给你一个故意留有漏洞的小应用，不借助工具找出并修复至少五个不同的缺陷，然后解释哪条设计原则本可以防止每一个。',
      checklist: [['principles', '我能用自己应用里的例子解释纵深防御、最小权限和假定已被攻破'], ['tm', '我在一个真实的设计上画过信任边界并做过 STRIDE'], ['authn', '我的应用通过经过检验的服务商使用 passkey 或 MFA'], ['authz', '每个接口都在服务器端检查授权，并且有测试证明'], ['inj', '我能在实验环境中利用并修复 SQL 注入和 XSS'], ['ssrf', '我能解释 SSRF 以及如何防止它'], ['deps', '我的 CI 强制使用 lockfile，并扫描依赖和密钥'], ['verify', '我在安装之前验证助手建议的包'], ['sandbox', '我的编码代理在沙箱中运行，没有生产凭据，并且我在连接工具服务器之前会审查它们'], ['ir', '我演练过轮换密钥和从备份恢复'], ['labs', '我完成了至少 30 个 Web 安全动手实验']],
      quiz: [
        { id: 'q1', q: '一个已登录的用户把 /orders/501 改成 /orders/502，看到了别人的订单。是什么失效了？', opts: ['认证', '授权：服务器从未检查这个订单是否属于调用者', '加密', '输入校验'], a: 1, why: '用户的身份被正确识别了。缺失的检查是这个对象是否属于他：失效的访问控制。' },
        { id: 'q2', q: '明天出现了一种能绕过你的 Web 防火墙的新利用技术。哪种设计最经得住？', opts: ['一道非常坚固的外围防线', '多个相互独立的层，背后有最小权限和监控', '靠隐蔽的 URL 来保证安全', '更长的密码策略'], a: 1, why: '新技术通常只击穿一层。纵深限制了攻击者由此得到的东西，也给了你打补丁的时间。' },
        { id: 'q3', q: '为什么“prompt 告诉代理不要泄露数据”不是一项安全控制？', opts: ['prompt 太短', '模型无法可靠地区分你的指令和隐藏在它所读内容里的指令', '代理无视所有 prompt', '如果用大写字母写，它就是'], a: 1, why: 'prompt 注入在 prompt 层面没有可靠的解法。限制权限，并要求对有风险的操作进行批准。' },
        { id: 'q5', q: '你克隆了一个陌生的仓库，并在里面启动你的编码代理。主要风险是什么？', opts: ['代理会很慢', '仓库里的文件可能包含代理会照做的指令，而代理能访问你的 shell 和密钥', '代码的格式可能很糟', '没有风险，只要你只让它读'], a: 1, why: '代理读到的一切都是不可信的输入。沙箱和限定范围的凭据，限制了一条被植入的指令能做的事。' },
        { id: 'q4', q: '什么最能减少一个恶意依赖版本造成的损害？', opts: ['总是立即安装最新版本', 'lockfile、对新版本的冷静期，以及只持有所需密钥的 CI job', '读更新日志', '少用几种编程语言'], a: 1, why: 'lockfile 和冷静期把坏版本挡在外面；限定范围的密钥限制了它一旦进来能偷走什么。' }
      ],
      resources: [
        ['Web Security Academy', 'PortSwigger', 'https://portswigger.net/web-security', '覆盖每一种主要 Web 漏洞的免费动手实验。现有最好的练习场。', '免费'],
        ['OWASP Juice Shop', 'OWASP', 'https://owasp.org/www-project-juice-shop/', '一个故意留有漏洞的应用，可在你自己的机器上攻击。适合用来做出口检验。', '免费'],
        ['OWASP Top 10:2025', 'OWASP', 'https://top10.owasp.org/2025/0x00_2025-Introduction', 'Web 应用风险的标准清单。', '免费'],
        ['OWASP Cheat Sheet Series', 'OWASP', 'https://cheatsheetseries.owasp.org/', '认证、会话、输入处理等方面简明实用的默认做法。', '免费'],
        ['Application Security Verification Standard', 'OWASP', 'https://owasp.org/www-project-application-security-verification-standard/', '一份用来逐项验证应用的要求清单。', '免费'],
        ['Secure by Design', 'CISA', 'https://www.cisa.gov/securebydesign', '构建默认安全的产品的原则。', '免费'],
        ['Known Exploited Vulnerabilities Catalog', 'CISA', 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog', '攻击者眼下正在用的漏洞。先修这些。', '免费'],
        ['Threat Modeling Manifesto', '威胁建模从业者', 'https://www.threatmodelingmanifesto.org/', '四个问题及其背后的价值观。', '免费'],
        ['OWASP Top 10 for LLM applications', 'OWASP GenAI Security Project', 'https://genai.owasp.org/top-10-for-llm-applications-2026/', '基于模型构建的功能的风险清单。', '免费'],
        ['SLSA', 'Open Source Security Foundation', 'https://slsa.dev/', '一个保障供应链完整性的框架，从源码到制品。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S6
    {
      id: 'ai', line: 'ai', lineName: 'AI', title: 'AI 工程', short: 'AI',
      tagline: '像工程师那样与代理协作，并在以已知方式出错的模型之上构建产品。',
      time: '8 到 10 周', ai: '全面使用。规格、评审和验证由你负责。',
      why: `<p>调查显示，约 90% 的职业开发者每周在工作中使用编码代理（JetBrains 2026，据媒体报道）。使用工具是基线，所以优势在于你指挥和检查它的水平。到这时，你的大部分构建工作由代理完成，因为你已经有测试、评审习惯和架构来验证返回的结果。这一章有相互加强的两半：用代理构建软件，以及构建包含模型的软件。编码代理本身就是后者最好的实例。</p>`,
      lessons: [
        { id: 'llm', title: '一个够用的语言模型心智模型', demo: 'tokens', body: `<p>你不需要懂其中的数学。你需要一句准确的话：语言模型是一个<strong>在有限上下文窗口上工作的、无状态的下一个 token 预测器</strong>。几乎每一种让人意外的行为都由此而来。</p>
          <ul><li><strong>无状态：</strong>模型在两次调用之间什么都不记得。所谓“记忆”，是你的代码每次把对话重新发送一遍。</li><li><strong>上下文窗口：</strong>模型一次能看到的全部内容：指令、历史、文件、工具结果。它有限、要计费，而且越满，回忆能力越差。</li><li><strong>预测器：</strong>它产生可能性高的文本，通常是对的，有时错得很自信（幻觉）。它没有内置的对照现实的检查。</li><li><strong>采样：</strong>同一条 prompt 可能得到不同的回答。要为这种变化做设计。</li><li><strong>训练截止日期：</strong>它不知道近期事件，也不知道你的私有数据，除非你把它们放进上下文。</li></ul>
          <p>即使价格在变，成本的形态是持久的：厂商出售不同档次的模型，价格相差远超一个数量级；输出 token 比输入贵好几倍；缓存或批量的请求有折扣。选择能通过你的评估的最小模型，是一项会体现在利润表上的工程决策。</p>` },
        { id: 'agentic', title: '代理式工程', demo: 'agentLoop', body: `<p>代理是一个在循环中运行工具以达成目标的模型。Simon Willison 区分了人们常混为一谈的两件事：<strong>vibe coding</strong>，即为一次性的原型接受未经评审的代码；以及<strong>代理式工程</strong>（agentic engineering），即达到生产标准的工作，由人来定规格、提供上下文、建立验证并做评审。</p>
          <p>Anthropic 为其编码代理写的指南用一句话概括了这种实践，本标准把它拆成三条规则。Thoughtworks 等机构的从业者大体上认同它们：</p>
          <ol><li><strong>告诉它看不到的东西。</strong>约定、约束、东西放在哪里、怎样算完成。项目指令文件（AGENTS.md 或 CLAUDE.md）承载其中稳定的部分。保持简短；臃肿的指令会被忽略。</li><li><strong>给它一个可以运行的检验。</strong>一条测试命令、一次类型检查、一个 linter。有了通过或失败的信号，代理就能独立迭代。</li><li><strong>硬性规则用机制来强制。</strong>任何每次都必须成立的东西，应当放在 hook、权限规则或沙箱里，而不是放在一句模型可能认定不适用的话里。</li></ol>
          <div class="tablewrap"><table class="plan"><tr><th>台阶</th><th>你的工作方式</th><th>你先要具备什么</th></tr>
          <tr><td class="num">1</td><td>聊天和自动补全</td><td>阅读和评判代码的能力</td></tr><tr><td class="num">2</td><td>在仓库中有一个受监督的代理，配有指令文件</td><td>一套测试、小 commit</td></tr><tr><td class="num">3</td><td>先计划，再按书面规格执行</td><td>写规格的能力</td></tr><tr><td class="num">4</td><td>用 hook 和权限规则管住绝不能松动的东西</td><td>明确的项目约定</td></tr><tr><td class="num">5</td><td>子代理和并行的 worktree</td><td>模块化架构、快速的 CI</td></tr><tr><td class="num">6</td><td>无界面运行和定时运行</td><td>沙箱、按风险等级的评审</td></tr></table></div>
          <p>每一级台阶都依赖在下一级上建立起来的验证。自主权是靠检验的质量挣来的，这与本标准对你自己学习所用的规则相同。</p>` },
        { id: 'context', title: '上下文工程', demo: 'contextBudget', body: `<p>prompt 工程问的是如何措辞一个请求。上下文工程问的是一个更大的问题：在所有可以给模型看的东西里，能让正确答案变得可能的最小集合是什么？Anthropic 把上下文描述为一份有限的预算，并指出随着窗口被填满，模型的回忆能力会下降，即使窗口非常大。</p>
          <ul><li><strong>指令：</strong>简短、具体、不过时。每一行都在与其他每一行争夺注意力。</li><li><strong>工具：</strong>每个工具定义在每次调用时都要消耗 token。少给几个，名称和描述要清晰。</li><li><strong>检索到的知识：</strong>这一步需要什么、何时需要，就取什么，而不是一开始全部加载。</li><li><strong>历史：</strong>会无限增长的那一部分。压缩它、总结它，或者带着一份书面交接开一个新会话。</li><li><strong>子代理：</strong>给一个旁支任务它自己的全新上下文，只取回它的结论。</li></ul>
          <p>当代理在会话后期开始无视某条指令或重复某个错误时，通常的原因是上下文太拥挤。解决办法是开一个新会话并给出更好的任务说明，这比更长的 prompt 更可靠。</p>` },
        { id: 'patterns', title: '用模型构建：从最简单的做法开始', body: `<p>Anthropic 的“Building effective agents”划出了那条要紧的界线。在<strong>工作流</strong>中，由你的代码决定步骤，并在固定的位置调用模型。在<strong>代理</strong>中，由模型决定步骤。代理适合步骤无法预先确定的问题；它们成本更高，错误还会累积。大多数产品功能是工作流。</p>
          <ul><li><strong>prompt 链：</strong>一次调用的输出作为下一次的输入，中间有检查。</li><li><strong>路由：</strong>给输入分类，然后送到专门的 prompt 或更便宜的模型。</li><li><strong>并行化：</strong>把工作拆开，或把同一个任务运行几次再合并。</li><li><strong>编排者与工作者：</strong>一次调用负责计划并分派子任务。</li><li><strong>评估者与优化者：</strong>一次调用产出，另一次批评，如此反复。</li></ul>
          <p>围绕这些的是一些实用工具：带示例的清晰 prompt；<strong>结构化输出</strong>，让代码能解析回答；<strong>工具调用</strong>，让模型能调用你的函数；以及 <strong>Model Context Protocol</strong>，一个把模型与工具和数据连接起来的开放标准，使一个集成只需写一次。</p>` },
        { id: 'cost', title: '成本、延迟与模型路由', demo: 'routing', body: `<p>每个 AI 功能都处在质量、成本和延迟构成的三角形里。你为每个请求在其中选一个点，而这个选择要由你来做工程设计。</p>
          <ul><li><strong>按难度路由：</strong>把简单而频繁的请求送到又小又快的模型，难的再升级。一个便宜的分类器或一条规则往往就判断得够好。</li><li><strong>缓存稳定的前缀：</strong>系统 prompt、工具定义和共享文档在每次调用时都相同。服务商对缓存的输入只按一小部分价格计费。</li><li><strong>不紧急的就批量处理：</strong>隔夜任务通常有折扣。</li><li><strong>限制输出长度：</strong>输出 token 比输入贵好几倍，并且主导延迟。</li><li><strong>流式输出，</strong>让用户看到进展，并设定一个带兜底方案的时间预算。</li></ul>
          <p>用你的 eval 来做决定。更便宜的配置只有在仍然通过 eval 时才算更便宜。测量<strong>每个成功任务的成本</strong>，因为一次便宜却失败、又被重试两次的调用，才是贵的那个。</p>` },
        { id: 'rag', title: '检索：把你的数据交给模型', demo: 'ragFlow', body: `<p>检索增强生成，是产品依据模型从未训练过的文档来回答的办法：你的帮助中心、一份合同、上周的工单。它首先是一个搜索问题，其次才是一个生成问题。</p>
          <ul><li><strong>分块决定了什么能被找到。</strong>按含义切分（章节、段落），让标题和它的正文待在一起，并保存每个块的出处，使回答能够引用它。</li><li><strong>组合多种搜索方法。</strong>embedding 找到含义相近的内容；关键词搜索找到 embedding 会模糊掉的确切名称、代码和数字。许多系统两者都用，并对合并后的结果重排序。</li><li><strong>权限跟着数据走。</strong>在检索之前就按该用户可以看什么来过滤，否则模型会引用他们根本不该读到的文档。</li><li><strong>告诉模型在没有检索到相关内容时该怎么做：</strong>如实说明，而不是凭记忆回答。</li><li><strong>代理式检索</strong>是较新的模式：给模型一个搜索工具，让它查询多次，就像编码代理在仓库里 grep 那样。它要多花几次调用，往往也能找到更多。</li></ul>` },
        { id: 'evals', title: 'Eval：你怎么知道它有效', demo: 'evalLab', body: `<p>演示表明一个功能可以工作。评估表明它有多经常工作。Hamel Husain 和 Shreya Shankar 把<strong>错误分析</strong>称为最重要的活动，他们的循环很简单：</p>
          <ol><li>收集你的系统的大约 100 条真实 trace。</li><li>读它们，并就出了什么问题写下自由格式的笔记。</li><li>把笔记归类为若干失败类型并计数。</li><li>对每一种常见的失败，写一个二元的通过或失败检查：能用规则检测到的地方用代码断言，否则用一个范围很窄的模型裁判，并对照你自己的标注来验证它。</li><li>修复最大的那类失败，重新运行，如此反复。在 CI 中和生产流量上运行这些检查。</li></ol>
          <p>优先用通过或失败，而不是 1 到 5 分；没人说得清 3 分是什么意思。并且在购买工具之前先看你的数据。阅读本身就是这项工作。</p>
          <p><strong>还没有流量？</strong>从你能拿到的 trace 开始：你自己的使用、你请来试用的五个人，以及你为覆盖预期情况而有意生成的输入（让模型给出多样的、别扭的和有敌意的输入）。把合成的 trace 标明为合成，并在真实使用到来后替换掉它们。对五十条如实的 trace 做错误分析，胜过一千条你从没读过的。</p>
          <p class="src">针对一种失败类型的裁判，是在真实 trace 中见到这种失败之后写的：</p>
          <pre>You are checking ONE thing: does the answer state anything about refunds,
prices or deadlines that the SOURCE does not support?

SOURCE: {retrieved policy text}
ANSWER: {the bot's answer}

Reply with exactly one line of JSON:
{"verdict": "pass" | "fail", "unsupported_claim": "quote it, or empty"}
"I don't know" or "contact support" is a pass.</pre>` },
        { id: 'aisec', title: '会读取指令的系统的安全', demo: 'trifecta', body: `<p>prompt 注入在 OWASP 2026 年的 LLM 应用 Top 10 中排第一，过度代理（excessive agency）排第三。模型无法可靠地区分你给它的指令和隐藏在它所读的网页、邮件或文档里的指令。所以 prompt 从来不是安全边界。</p>
          <p>防御是架构层面的，每一项都是去掉一种能力，而不是加上一条警告。</p>
          <ul><li><strong>窄工具：</strong>一个读取这位客户订单的工具，绝不是一个能运行任意 SQL 的工具。</li><li><strong>以用户身份行事：</strong>代理使用已登录用户的权限，所以它够不到用户够不到的东西。</li><li><strong>沙箱：</strong>围住任何执行代码或接触文件的东西，网络关闭或限定在允许列表内。</li><li><strong>人工批准：</strong>在向外发送数据、花钱或无法撤销的操作之前。</li><li><strong>模型输出是不可信的输入，</strong>对你系统的其余部分而言：校验它、转义它，绝不直接执行它。</li><li><strong>记录每一次工具调用，</strong>这样你能看到代理做了什么以及为什么。</li></ul>
          <p>用下面的开关看一看，为什么去掉一种能力管用，而一条严厉的 prompt 不管用。</p>` },
        { id: 'judgment', title: '判断力：什么时候不用 AI', body: `<p>在 METR 2025 年的试验中，有经验的开发者在自己熟悉的代码库里工作，使用 AI 工具后多花了 19% 的时间，却自认为快了约 20%。2026 年的一项后续研究倾向于认为较新的工具带来了提速，但其置信区间包含零，METR 称之为非常弱的证据。没有对照研究支持任何具体的倍数。持久的教训关乎校准：感觉到的速度不是测量到的速度。</p>
          <ul><li>当任务规格明确、可以检查，并且繁琐或你不熟悉时，就交给代理。</li><li>当你正在学这项技能、无法验证结果、解释任务比做它还费时，或者错误无法撤销时，就亲手做。</li><li>测量要紧的结果（留在生产环境里的改动、用户的成效），绝不测量产出的代码行数或 pull request 数量。</li></ul>` }
      ],
      aiDo: ['启动代理之前，先写好规格和检验', '让会话保持简短而聚焦；上下文满了就重新开始', '按风险等级评审，并把代理的每个错误加进你的错题本'],
      aiDont: ['依靠 prompt 来阻止危险的操作', '让一个会话同时拥有私有数据、不可信内容和一条向外发送数据的途径', '把吞吐量当作生产力来汇报'],
      project: { title: '一个带 eval 套件的 AI 功能', brief: '给你的产品加一项由模型驱动的能力，或者从这里开始做结业项目，并证明它的效果有多好。', items: ['一份书面规格，以及一份给你的编码代理的指令文件', '一个以工作流方式构建的功能，带结构化输出', '对真实文档的检索，或者一个通过 MCP 暴露的工具', '一套 eval，来自对约 100 条 trace 的错误分析：有真实数据的地方用真实的，没有的地方用明确标注为合成的', '一份应对致命三要素的威胁模型', '每个成功任务的成本，以及能通过你的 eval 的最便宜的模型'] },
      exit: '根据你自己的数据，说出每种失败类型的 eval 通过率和每个成功任务的成本。然后解释，如果其中任何一个必须减半，你会改变什么。',
      checklist: [['model', '我能从那句话的模型出发解释无状态、上下文和幻觉'], ['three', '我运用那三条规则：上下文、一个检验、机制强制'], ['agentsmd', '我的仓库有一份给代理的简短指令文件'], ['plan', '我按“先计划”的方式根据书面规格完成过一个任务'], ['ctx', '我有意识地管理上下文：简短的指令、新会话、书面交接'], ['route', '我用自己的 eval 在质量、成本和延迟上比较过两种模型配置'], ['wf', '我能说出一个功能需要工作流还是代理，以及为什么'], ['tool', '我构建过一个使用工具的功能或一个 MCP 服务器'], ['rag', '我构建过检索，并把检索与生成分开测量'], ['evals', '我对 100 条 trace 做过错误分析，并写了通过/失败的 eval'], ['trifecta', '我能解释致命三要素，以及我的设计如何避开它'], ['cost', '我知道我每个成功任务的成本']],
      quiz: [
        { id: 'q1', q: '聊天机器人“记得”你五条消息之前说的话。怎么做到的？', opts: ['模型把它存在权重里', '应用每次都把之前的对话放进上下文重新发送', '模型有会话记忆', '它缓存在 GPU 上'], a: 1, why: '模型是无状态的。记忆是由你的代码完成的上下文管理。' },
        { id: 'q2', q: '有一条规则每一次都必须成立：代理绝不能 push 到主分支。它应该放在哪里？', opts: ['放在 prompt 里，用大写字母', '放在指令文件里', '放在一个会阻止该操作的 hook 或权限规则里', '放在代码评审清单里'], a: 2, why: '文字是模型可能判断失误的指导。机制性的控制不会被说服。' },
        { id: 'q3', q: '你的检索功能给出了错误的回答。你先检查什么？', opts: ['换一个更大的模型', '正确的块到底有没有被检索到', '调低 temperature', '重写系统 prompt'], a: 1, why: '如果检索没有命中，任何模型都无法正确回答。先调试搜索那一半，再调试生成那一半。' },
        { id: 'q5', q: '会话进行了三小时，你的代理开始无视指令文件里的一条规则。最可靠的解决办法是什么？', opts: ['用大写字母重复这条规则', '带一份简短的书面交接开一个新会话', '换一个更大的模型', '再加十条规则'], a: 1, why: '拥挤的上下文会降低回忆能力。干净的上下文加一份好的任务说明，比嗓门更大的 prompt 管用。' },
        { id: 'q6', q: '一种更便宜的模型配置让你的账单减少 60%。什么能告诉你是否该上线它？', opts: ['价格差', '新配置下你的 eval 通过率和每个成功任务的成本', '厂商的基准测试', '试五次时回答给人的感觉'], a: 1, why: '一次便宜却失败、又被重试的调用，才是贵的那个。用你自己的 eval 来决定。' },
        { id: 'q4', q: '一个代理能读你的收件箱、浏览网页，并发送 HTTP 请求。问题在哪里？', opts: ['token 成本高', '致命三要素的三条腿全齐了：一个恶意页面可以让它把私有数据发送出去', '它会很慢', '没问题，只要 prompt 禁止这样做'], a: 1, why: '去掉一种能力，或者对向外的操作加上人工批准。prompt 不是边界。' }
      ],
      resources: [
        ['Building effective agents', 'Anthropic', 'https://www.anthropic.com/engineering/building-effective-agents', '工作流与代理的区别，以及五种模式。至今仍是参考文献。', '免费'],
        ['Effective context engineering for AI agents', 'Anthropic', 'https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents', '上下文是一份有限的预算。', '免费'],
        ['Claude Code best practices', 'Anthropic', 'https://code.claude.com/docs/en/best-practices', '那三条规则，应用在一个真实的编码代理上。', '免费'],
        ['Agentic engineering patterns', 'Simon Willison', 'https://simonwillison.net/guides/agentic-engineering-patterns/what-is-agentic-engineering/', '一位从业者的指南，包括与 vibe coding 的区分。', '免费'],
        ['LLM evals FAQ', 'Hamel Husain and Shreya Shankar', 'https://hamel.dev/blog/posts/evals-faq/', '错误分析、二元判断、验证裁判。', '免费'],
        ['The lethal trifecta', 'Simon Willison', 'https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/', '代理安全的心智模型。', '免费'],
        ['OWASP Top 10 for LLM applications', 'OWASP GenAI Security Project', 'https://genai.owasp.org/top-10-for-llm-applications-2026/', '基于模型构建的产品的标准风险清单。', '免费'],
        ['Neural networks', '3Blue1Brown', 'https://www.3blue1brown.com/topics/neural-networks', '关于 transformer 和注意力的可视化直觉，适合想看看内部的人。', '免费'],
        ['AI Engineering', 'Chip Huyen', 'https://huyenchip.com/books/', '用一本书的篇幅讲在基础模型之上构建产品。', '书'],
        ['AGENTS.md', '开放格式', 'https://agents.md/', '编码代理读取的项目指令的通用约定。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S7
    {
      id: 'product', line: 'product', lineName: '产品', title: '产品与商业', short: '产品',
      tagline: '决定什么值得做，并证明它奏效了。',
      time: '6 到 8 周，与 AI 一章并行', ai: '原型和分析全面使用。客户证据要来自客户。',
      why: `<p>Gergely Orosz 在 2019 年提出了“有产品思维的工程师”这个说法，他认为，随着 AI 写的代码越来越多，明确要构建什么变得更重要。更扎实的证据在比例里：每位经理对应的工程师人数和每位产品经理对应的工程师人数，在 2022 至 2026 年间都上升了（SignalFire），所以工程师正在承接产品和协调工作。同样的来源说，工程深度的价值也在上升。产品感是加在工程深度之上的，绝不是它的替代品。</p>`,
      lessons: [
        { id: 'loop', title: '产品工程师负责整个闭环', body: `<p>评判产品工程师的是结果：用户的问题解决了吗，业务受益了吗，而不是工单关闭了吗。这意味着要负责五个步骤。</p>
          <ol><li><strong>定范围：</strong>理解问题，并选出能检验一个解决方案的最小的东西。</li><li><strong>构建：</strong>越来越多地通过指挥代理来做。</li><li><strong>发布：</strong>给真实用户，放在开关后面，先给少数人。</li><li><strong>测量：</strong>对照你在构建之前选定的一个数字。</li><li><strong>迭代或停止：</strong>包括删除没有奏效的东西。</li></ol>
          <p>相应的习惯：先问为什么，再问怎么做；带着选项来谈取舍（“完整版要三周；这个版本要三天，覆盖大多数情况”）；并直接与用户交谈。</p>` },
        { id: 'discovery', title: '探索：这东西该存在吗？', body: `<figure class="demo"><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="机会解决方案树：顶部是一个结果，其下是客户机会，每个机会下是解决方案，每个解决方案下是假设检验">
          <rect class="box on" x="250" y="10" width="220" height="38" rx="8"/><text x="360" y="34" text-anchor="middle">结果：更多团队完成激活</text>
          <rect class="box" x="60" y="86" width="250" height="38" rx="8"/><text x="185" y="110" text-anchor="middle">“我看不出设置是否成功”</text>
          <rect class="box" x="410" y="86" width="250" height="38" rx="8"/><text x="535" y="110" text-anchor="middle">“邀请我的团队很麻烦”</text>
          <rect class="box" x="20" y="162" width="150" height="34" rx="8"/><text x="95" y="184" text-anchor="middle">设置清单</text><rect class="box" x="190" y="162" width="150" height="34" rx="8"/><text x="265" y="184" text-anchor="middle">测试事件按钮</text>
          <rect class="box" x="400" y="162" width="130" height="34" rx="8"/><text x="465" y="184" text-anchor="middle">邀请链接</text><rect class="box" x="550" y="162" width="150" height="34" rx="8"/><text x="625" y="184" text-anchor="middle">从 Slack 导入</text>
          <line class="edge" x1="320" y1="48" x2="200" y2="86"/><line class="edge" x1="400" y1="48" x2="520" y2="86"/><line class="edge" x1="150" y1="124" x2="100" y2="162"/><line class="edge" x1="220" y1="124" x2="260" y2="162"/><line class="edge" x1="500" y1="124" x2="470" y2="162"/><line class="edge" x1="570" y1="124" x2="620" y2="162"/>
          <text class="sub" x="265" y="216" text-anchor="middle">检验：8 位新用户中有 5 位点它吗？</text><text class="sub" x="625" y="216" text-anchor="middle">检验：假门按钮，统计点击</text>
          <text class="sub" x="8" y="34">结果</text><text class="sub" x="8" y="76">机会</text><text class="sub" x="8" y="152">解决方案</text><text class="sub" x="8" y="236">假设检验</text></svg></div>
          <figcaption>Teresa Torres 的机会解决方案树。它让每个想法都与一项客户需求和一个业务结果挂钩，并让你比较多个解决方案，而不是迷上第一个。</figcaption></figure>
          <p>Marty Cagan 提出，在花时间构建之前要先解决四种风险：<strong>价值</strong>（他们会想要它吗？）、<strong>可用性</strong>（他们能弄明白怎么用吗？）、<strong>可行性</strong>（我们做得出来吗？）、<strong>商业可行性</strong>（它对业务行得通吗？）。工程师负责可行性，并且应当对另外三项有自己的看法。</p>
          <p>AI 原型工具让一个逼真的可点击原型只需几小时就能做出来。它们不产生客户证据。用它们更早地把东西放到用户面前，事先说明什么结果会让你放弃这个想法，并把原型扔掉。</p>` },
        { id: 'define', title: '定义与排优先级', demo: 'rice', body: `<p>规格把一个问题变成一段有边界、可检验的陈述。给同事写规格和给编码代理下达任务，是同一项技能。一份有用的规格至少包含：</p>
          <ul><li>问题，以及它真实存在的证据</li><li>谁有这个问题</li><li>将会变动的结果指标</li><li><strong>投入上限（appetite）：</strong>这件事值多少时间。出自 Shape Up：固定时间，调整范围。</li><li>解决方案的草图</li><li><strong>非目标：</strong>你有意不做的东西</li><li>可以转化为测试的验收标准</li><li>如何上线，以及你将如何测量它</li></ul>
          <p>当几份候选规格争夺同样的几周时间时，把它们放在一起打分比较。下面演示中的 RICE 是排优先级的一种简单办法。</p>
          <pre># Spec: export invoices as CSV
Problem: Finance teams re-type invoice data into their accounting tool.
  7 of 12 interviewed customers do this monthly; 2 named it as a reason to churn.
Who: account admins on paid plans.
Outcome: 30% of paid accounts export at least once in the first month.
Appetite: 1 week.
Sketch: an "Export CSV" button on the invoices page, respecting current filters.
Non-goals: scheduled exports, other formats, custom columns.
Acceptance:
- Exports exactly the invoices shown, one row each, amounts in the account currency.
- A non-admin gets 403. An admin of another account can't export this one.
- 10,000 invoices export in under 10 s.
Rollout: behind a flag to 10 accounts, then all. Track event invoice_exported.</pre>
          <p class="src">短到两分钟能读完，具体到同事或编码代理不用问你是什么意思就能把它做出来。</p>` },
        { id: 'aiux', title: '设计人们可以信任的 AI 功能', body: `<p>基于模型构建的功能有时会出错，有时很慢，而且永远无法完全预测。好的 AI 产品是围绕这些事实来设计的，而不是把它们藏起来。</p>
          <div class="tablewrap"><table class="plan"><tr><th>模型的特性</th><th>产品应当怎么做</th></tr>
          <tr><td>它可能错得很自信</td><td>展示来源。让核对答案比相信答案更容易。</td></tr>
          <tr><td>每次运行的结果不同</td><td>让人们可以重新生成、编辑和比较。保留上一个版本。</td></tr>
          <tr><td>它要花几秒，而不是几毫秒</td><td>流式输出。显示它正在做什么。让人们可以取消。</td></tr>
          <tr><td>它代表用户行事</td><td>任何不可逆的操作之前先预览。提供撤销。发送、付款或删除之前先询问。</td></tr>
          <tr><td>它出错或不可用</td><td>退回到一条仍能完成任务的普通路径。</td></tr>
          <tr><td>你需要改进它</td><td>在工作发生的地方收集反馈：已接受、已编辑、已拒绝。这些 trace 会进入你的 eval。</td></tr></table></div>
          <p>有意识地决定自主程度：建议、起草待批准，或者执行并汇报。起点要比你以为的更低，等你的测量结果证明可以了再提高。这与本标准对你和对你的编码代理所用的规则相同。</p>` },
        { id: 'measure', title: '测量实际发生了什么', demo: 'retention', body: `<p>在构建之前选定成功指标，为它埋点，上线之后去看它。否则每一次发布默认都是成功的。</p>
          <ul><li><strong>漏斗</strong>（常被记作 AARRR）：获客、激活、留存、推荐、收入。找出漏得最厉害的那一步。</li><li><strong>激活：</strong>新用户第一次获得价值的那一刻。把它定义为一个你可以计数的事件。</li><li><strong>按群组看留存：</strong>按用户加入的那一周分组，画出之后每一周仍然活跃的比例。曲线趋于平缓，意味着有一部分人留下来继续用这个产品。曲线衰减到零，意味着这是一只漏桶，不管注册数字看起来多好。</li><li><strong>当心累计图。</strong>它们只会往上走。</li><li><strong>A/B 测试</strong>需要流量。用户很少时，看五个人使用这个功能能告诉你更多。</li></ul>
          <p><strong>第一批用户从哪里来。</strong>从你访谈过的人开始：他们有这个问题，并且已经认识你。再加上讨论这个问题的社区，以及符合条件的同事或同学。十个每周都用产品的人，教给你的比一千个注册用户更多。在有他们之前，先用逼真的样例事件练习分析，并把任何这样做出来的图标注为样例数据。</p>` },
        { id: 'business', title: '单位经济，包括 AI 的成本', demo: 'unitEcon', body: `<p>工程决策是延迟生效的商业决策。相关词汇不多：每位客户的<strong>收入</strong>、服务他们的<strong>成本</strong>、两者之间的<strong>毛利率</strong>、<strong>获客成本</strong>、<strong>流失</strong>和<strong>生命周期价值</strong>。</p>
          <p>AI 带来了一个要紧的变化。推理是每个请求都要付的成本，所以重度使用 AI 的产品毛利率低于传统软件——后者多服务一位用户几乎不花钱。转述的行业数字称传统软件约为 75% 至 80%，而重度使用 AI 的产品远低于此；这些数字在变动，所以要把它们当作一个带日期的范围。结构性的结论是成立的：你用得最重的用户，可能是你最不赚钱的用户。这使得模型路由、缓存、用量限制和定价，都成了由工程师来做的财务决策。</p>` },
        { id: 'communicate', title: '像工作成败取决于沟通那样去沟通', body: `<p>关于开发者如何度过一周的调查显示，写代码只占少部分时间。其余时间是理解、决策以及与他人对齐，而当代理写的代码更多时，这部分比例还会增长。</p>
          <ul><li><strong>先写设计文档，</strong>再写代码：问题、选项、建议、风险。结论放在最前面。</li><li><strong>估算以带假设的范围给出</strong>，一旦某个假设不成立，尽早更新。</li><li><strong>用听者关心的方式解释取舍：</strong>时间、金钱、风险、受影响的用户。</li><li><strong>用书面形式表达不同意见，然后执行决定。</strong></li><li><strong>如实汇报状态，</strong>尤其是情况不好的时候。</li></ul>` }
      ],
      aiDo: ['用几小时做一个用完即扔的原型给用户看', '让它根据你的笔记起草一份规格，然后由你自己删减', '用它分析你已经读过的访谈记录'],
      aiDont: ['把模拟的用户反馈当作证据', '在没有终止标准的情况下让原型一直活着', '没有定义指标就发布一个功能'],
      project: { title: '跑完一个完整的产品闭环', brief: '把你的结业项目的想法从问题一直做到测量出结果。', items: ['五次关于过去行为的访谈，并留有笔记', '一棵机会解决方案树，并指出风险最高的假设', '一个用完即扔的原型，终止标准要先写好', '一页纸的规格，包含投入上限、非目标和验收标准', '一份埋点计划：激活事件和留存的定义', '一张包含推理成本的单位经济表'] },
      exit: '读你自己的群组留存表，并用数字说出人们是否持续使用这个产品，以及服务一位用户要花你多少钱。',
      checklist: [['why', '我先问为什么再问怎么做，并给出限定了范围的选项'], ['interviews', '我做过五次关于过去行为的用户访谈'], ['risks', '我能对照四种产品风险评估一个想法'], ['ost', '我画过一棵机会解决方案树'], ['spec', '我写过一份包含投入上限和非目标的规格'], ['metric', '我在构建之前定义成功指标'], ['aiux', '我的 AI 功能展示来源、支持撤销并收集反馈'], ['cohort', '我能读懂群组留存图'], ['margin', '我能为我的产品计算毛利率、LTV 和 CAC 回收期'], ['doc', '我写过一份结论放在最前面的设计文档']],
      quiz: [
        { id: 'q1', q: '注册量每月增长 20%，但每个周群组到第 8 周时活跃用户都衰减到接近零。这意味着什么？', opts: ['产品正在成功', '一只漏桶：人们试用后就离开，所以现在还不值得花钱买增长', '埋点坏了', '流失是正常的，可以忽略'], a: 1, why: '一条从不趋于平缓的留存曲线，意味着没有人留下来用这个产品。先修这个，再做获客。' },
        { id: 'q2', q: '在 Shape Up 中，什么是投入上限（appetite）？', opts: ['对这项工作要花多久的估算', '这个问题值得花的时间，事先固定，并调整范围去适应它', '团队每个 sprint 的产能', '一个优先级分数'], a: 1, why: '估算从一个设计出发，问要多久。投入上限从一份预算出发，问能放进什么。' },
        { id: 'q4', q: '你的 AI 功能可以代表用户发送邮件。上线之前，设计中应当包含什么？', opts: ['页脚里的一条免责声明', '发送前的预览和确认，以及一份已发送内容的记录', '一个更快的模型', '一条更长的系统 prompt'], a: 1, why: '无法撤销的操作需要一个人工检查点。自主程度是以后等测量结果证明可以了再提高的。' },
        { id: 'q3', q: '你的 AI 功能最活跃的用户，每人的推理成本都高于他们支付的费用。哪种应对是一项工程决策？', opts: ['把简单的请求路由到更便宜的模型，并缓存重复的工作', '让市场部门去找不同的用户', '等模型降价', '去掉这个功能'], a: 0, why: '模型路由、缓存和限额直接改变毛利率，而它们要由你来构建。' }
      ],
      resources: [
        ['The product-minded software engineer', 'Gergely Orosz', 'https://blog.pragmaticengineer.com/the-product-minded-engineer/', '对这些特质最初的描述。', '免费'],
        ['The four big risks', 'Marty Cagan, SVPG', 'https://www.svpg.com/four-big-risks/', '价值、可用性、可行性、商业可行性。', '免费'],
        ['Opportunity solution trees', 'Teresa Torres', 'https://www.producttalk.org/opportunity-solution-trees/', '如何构建和使用上面那棵树。', '免费'],
        ['The Mom Test', 'Rob Fitzpatrick', 'https://www.momtestbook.com/', '讲客户对话的那本小书。', '书'],
        ['Shape Up', 'Ryan Singer, Basecamp', 'https://basecamp.com/shapeup', '投入上限、塑形和下注。可在线免费阅读。', '免费'],
        ['16 startup metrics', 'a16z', 'https://a16z.com/16-startup-metrics/', '各项定义，以及它们常见的误导方式。', '免费'],
        ['WCAG overview', 'W3C', 'https://www.w3.org/WAI/standards-guidelines/wcag/', '无障碍标准。以 2.2 AA 级为目标。', '免费']
      ]
    },
    // ------------------------------------------------------------------ S8
    {
      id: 'capstone', line: 'cap', lineName: '融会贯通', title: '选定专长并证明它', short: '结业项目',
      tagline: '一条深入的主干，以及无法生成出来的证据。',
      time: '持续进行', ai: '全面使用，每个项目都写明使用政策。',
      why: `<p>到目前为止的一切，构建的是 T 型能力结构中那条宽的横杠。现在你要选定那条深的主干，并拿出证明。雇主已经无法从你写的代码量推断的东西，他们会从你的讲解、运维，以及被追问时的判断力来推断。这些建议基于从业者的意见，因为没有人测量过作品集中的哪些信号能让人被录用。</p>`,
      lessons: [
        { id: 'stem', title: '选择你的 T 的主干', demo: 'tshape', body: `<p>选一个领域，在接下来的六到十二个月里深入下去。按你一路上不断想去碰的东西来选。</p>
          <div class="tablewrap"><table class="plan"><tr><th>主干</th><th>你喜欢的是</th><th>往深处学</th></tr>
          <tr><td>后端与系统</td><td>第 4 章和第 5 章</td><td>数据库、分布式系统、性能、可靠性</td></tr>
          <tr><td>AI 工程</td><td>第 7 章</td><td>eval、检索、代理 harness、模型内部原理</td></tr>
          <tr><td>产品工程</td><td>第 3 章和第 8 章</td><td>前端功底、设计、实验、增长</td></tr>
          <tr><td>前线部署工作</td><td>第 7 章和第 8 章</td><td>客户问题、集成、快速交付、沟通</td></tr>
          <tr><td>安全</td><td>第 6 章</td><td>应用安全、代理安全、威胁建模</td></tr></table></div>
          <p>在 2026 年的数据中，增长最快的岗位位于工程与模型或客户相接的地方。无论你选哪条主干，都要保持横杠够宽。</p>` },
        { id: 'onboard', title: '你在真实代码库里的头几周', body: `<p>第一份工作很少从一张白纸开始。它从别人写的一百万行代码开始，文档只有一半，外加一张要你改动某个小行为的工单。找到进去的路就是这项技能，而代理是你有过的最好的向导，前提是你核对它告诉你的东西。</p>
          <ol><li><strong>让它跑起来。</strong>构建、运行测试、在本地启动。记下每一个没有写下来的步骤并修正文档：这是你的第一次贡献。</li><li><strong>和代理一起画出它的地图。</strong>问它主要模块有哪些、一个请求从入口到数据库的路径，以及测试放在哪里。然后亲自追踪那一个请求来验证这张地图。</li><li><strong>找到一个行为归谁管。</strong>搜索屏幕上的文字或错误信息，顺着调用往下走，读测试和文件的历史。提交信息会解释原因。</li><li><strong>做最小的安全改动。</strong>用一个失败的测试复现问题，改动尽可能少，遵循当地的约定，即使你自己会用别的做法。</li><li><strong>向人问代码回答不了的问题：</strong>为什么是这样，以前试过什么，谁依赖它。</li></ol>
          <p>同样的步骤适用于任何开源项目，你在被录用之前就是这样练习的。</p>` },
        { id: 'portfolio', title: '一份无法廉价伪造的作品集', body: `<p>2026 年的评审者会假定，任何精致的演示都可能是一个下午生成出来的，而他们是对的。所以现在的作品集必须展示生成产生不了的东西：真实用户、有理由的决策、经受住他人评审的工作，以及对你如何使用 AI 的如实说明。五项就够了。</p><ul><li><strong>一个已上线、有用户和指标的产品。</strong>一个 URL、一个留存数字，以及你因此改了什么。</li><li><strong>一个从零开始的深度项目。</strong>一个键值存储、一个解释器、一个队列：能表明你知道底下是什么的东西。</li><li><strong>一次已合并的开源贡献。</strong>它证明你能在陌生的代码库里工作，并通过别人的评审。</li><li><strong>三篇或更多技术文章。</strong>一项设计决策及其取舍、一份复盘、一次 eval 分析。</li><li><strong>每个项目一份写明的 AI 使用政策。</strong>代理做了什么，你做了什么，你是如何验证的。在这里诚实，会让人读出资深。</li></ul>
          <p>对每一项，写三句陌生人可以核对的话：它做什么，你做过的最难的决策及其原因，以及你会改变什么。链接到能证明它的 commit、仪表盘或 pull request。</p>` },
        { id: 'interviews', title: '面试的形态在变，但变得慢', body: `<p>来自面试准备网站的报告称，一些大公司正在试行这样的环节：你在一个现有代码库上与 AI 工具协作，读它、调试、扩展，并解释你接受什么、拒绝什么。经典的算法环节同时继续存在。官方文档很少，所以两种都要准备。</p>
          <ul><li>从第 2 章开始的限时算法练习要坚持下去。</li><li>出声练习：调试陌生代码时把你的推理讲出来。</li><li>系统设计方面，重新用上你在第 4 章做的纸上题目。</li><li>你不借助工具做的那些重建，是对“带我过一遍这段代码”最好的准备。</li></ul>` },
        { id: 'cadence', title: '一套让你不落伍的每周节奏', body: `<p>工具会一直变。把大部分时间投入变化缓慢的知识，并把特定工具的知识看作重新学起来很便宜的东西。</p>
          <ul><li><strong>一篇简短的公开文章，</strong>写你学到的某样东西。讲解就是有听众的提取练习。</li><li><strong>一次间隔自测，</strong>覆盖较早的内容。</li><li><strong>一个时段用来读生产代码或一手资料：</strong>一个运作良好的开源项目、一篇论文、一篇由亲手构建者写的工程博客文章。</li><li><strong>一次不借助工具的构建或调试，</strong>以保持那项用来检查代理的技能。</li></ul>` }
      ],
      aiDo: ['充分使用代理，并记录你是如何验证它们的工作的', '把助手当作会追问的模拟面试官', '让它从清晰度上批评你的文章'],
      aiDont: ['展示你无法逐行解释的成果', '让不借助工具的练习完全荒废', '以牺牲深度为代价追逐每一个新工具'],
      project: { title: '结业项目：一个有用户的产品', brief: '把整条路线汇集到一样你愿意给任何人看的东西里。', items: ['一个真实的问题，经过访谈验证', '一个模块化、有测试、可观测、带 CI/CD 的系统', '一项带 eval 套件和威胁模型的 AI 能力', '真实用户、一个留存数字和一张单位经济表', '一篇公开文章，写设计、取舍以及你会在哪些地方换种做法'] },
      exit: '在另一位工程师面前，不打开任何助手，现场讲解并调试你自己的结业项目。如果找不到人，就在开发者社区发布一段录制的讲解，并回答它收到的问题。',
      checklist: [['stem', '我已选定一条主干，并有加深它的计划'], ['shipped', '我有一个已上线、有用户和指标的产品'], ['depth', '我有一个从零开始的深度项目'], ['oss', '我有一次已合并的开源贡献'], ['onboard', '我能让一个陌生的代码库跑起来，画出它的地图，并做出安全的第一次改动'], ['writing', '我发表过三篇技术文章'], ['policy', '每个项目都写明了 AI 是如何使用和验证的'], ['live', '我不借助工具，现场讲解并调试过自己的成果'], ['weekly', '我遵循每周节奏']],
      quiz: [
        { id: 'q1', q: '作品集中的哪一项最难仅靠 AI 做出来？', opts: ['一个界面精致的待办应用', '一个有真实用户、一个留存数字，以及一篇写明你因此改了什么的文章的产品', '一个有几千次 commit 的仓库', '一串证书'], a: 1, why: '用户、测量和有理由的迭代体现的是判断力。代码量已经不再是能力的信号。' },
        { id: 'q4', q: '代理给了你一张陌生代码库的地图。正确的下一步是什么？', opts: ['根据它开始改代码', '亲自追踪一个真实请求，验证它的几条说法', '要一张更长的地图', '把它背下来'], a: 1, why: '这张地图让你起步快，但可能包含自信的猜测。核对三条说法，就能知道其余部分可以信到什么程度。' },
        { id: 'q3', q: '在一场 AI 辅助的面试中，你被要求在一个从没见过的代码库里修一个 bug。什么最能体现能力？', opts: ['把 issue 贴给代理，然后提交它返回的东西', '说出你向代理提了什么要求、它的哪些改动你拒绝了以及为什么，还有你如何确认修复有效', '拒绝使用代理', '尽可能快地全部手写'], a: 1, why: '面试官看的是你的判断力：指挥、拒绝和验证。敲代码不是考查的内容。' },
        { id: 'q2', q: '考虑到工具变化这么快，你的大部分学习时间应该花在哪里？', opts: ['最新的代理框架', '变化缓慢的知识：基础、设计、验证、产品判断', 'prompt 模板', '这周流行什么就学什么'], a: 1, why: '工具知识重新学起来很便宜。让你能检查任何工具输出的知识则不然。' }
      ],
      resources: [
        ['Learn in public', 'swyx', 'https://swyx.io/learn-in-public', '论为什么要边学边写。', '免费'],
        ['When AI writes almost all code, what happens to software engineering?', 'The Pragmatic Engineer', 'https://newsletter.pragmaticengineer.com/p/when-ai-writes-almost-all-code-what', '这份工作正在如何变化，由正在做这份工作的人讲述。', '免费'],
        ['Crafting Interpreters', 'Robert Nystrom', 'https://craftinginterpreters.com/', '一本免费的书，带你把一个深度项目从头做到尾。', '免费'],
        ['State of talent report 2026', 'SignalFire', 'https://www.signalfire.com/blog/signalfire-state-of-talent-report-2026', '工程招聘在哪里增长、在哪里收缩。', '免费'],
        ['Canaries in the coal mine, 2026 update', 'Stanford Digital Economy Lab', 'https://digitaleconomy.stanford.edu/news/canariesaug26/', '在 AI 暴露度高的岗位上，职业早期从业者的就业数据。', '免费']
      ]
    }
  ];

  window.PATH = { overview, stages };
})();
