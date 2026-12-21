// Additional lessons: the verified loop, hands-on data structures and algorithms with
// test-first AI kits, and the delivery ecosystem (branches, environments, releases, platform as code).
(function () {
  const P = window.PATH, L = window.PATH_LABS, G = window.PATH_GLOSSARY, S = window.PATH_SESSIONS = window.PATH_SESSIONS || {};
  const stage = id => P.stages.find(s => s.id === id);
  const put = (sid, after, lesson) => { const st = stage(sid), k = after ? st.lessons.findIndex(l => l.id === after) + 1 : st.lessons.length; st.lessons.splice(k, 0, lesson); };
  const more = (sid, lid, figs) => { const l = stage(sid).lessons.find(x => x.id === lid); l.more = (l.more || []).concat(figs); };
  const lab = (k, mode, title, steps, prompt, check) => { L[k] = { mode, title, steps, prompt, check }; };

  // ------------------------------------------------------------ orientation
  put('orientation', null, { id: 'cycle', title: '你要练的这套开发周期', demo: 'aiCycle', body: `
    <p>旧的周期是围绕一种稀缺资源建立的：一个人敲出正确代码所花的时间。仔细计划，慢慢编码，最后测试，很少发布。这种资源已经不再稀缺。代理几分钟就能产出一份看起来合理的实现，所以现在稀缺的是<strong>知道它对不对</strong>。</p>
    <p>下面的周期就是围绕这一点组织的。三个想法把它维系在一起：</p>
    <ul><li><strong>每个阶段都留下证据。</strong>一份规格、失败的测试、一次通过的流水线运行、一次评审、一条部署记录、一个指标。下一个阶段检查的是证据，而不是某个人的保证。正因如此，你才能说这个周期有效，并且拿得出证明。</li>
    <li><strong>测试先于代码，并且被锁定。</strong>它们把你的意图变成机器可以检查一万次的东西。无法编辑测试的代理，就没法靠嘴把事情说成“完成”。</li>
    <li><strong>人被放在需要判断的地方。</strong>决定做什么、批准契约、评审可能造成损害的部分，以及决定怎样处置结果。在其他地方，人是一个缓慢又不专注的检查者，自动化做得更好。</li></ul>
    <div class="tablewrap"><table class="plan"><tr><th>阶段</th><th>谁来做</th><th>为什么需要人，或者不需要</th></tr>
    <tr><td><b>规格</b></td><td>你</td><td>必需。想要什么是一种选择，模型只能猜。</td></tr>
    <tr><td><b>计划</b></td><td>代理</td><td>它读代码比你快。你读计划。</td></tr>
    <tr><td><b>契约</b></td><td>你</td><td>必需。如果测试错了，之后的一切都会错得很自信。</td></tr>
    <tr><td><b>构建</b></td><td>代理</td><td>不需要。通过和失败毫不含糊。</td></tr>
    <tr><td><b>关卡</b></td><td>流水线</td><td>不需要。机器不会因为反复跑同样的检查而厌倦。</td></tr>
    <tr><td><b>AI 评审</b></td><td>第二个模型</td><td>不需要。一个独立的会话能发现被作者的上下文遮住的东西。</td></tr>
    <tr><td><b>人工评审</b></td><td>你</td><td>登录、钱、个人数据和任何不可逆的操作必需。其余的抽查。</td></tr>
    <tr><td><b>发布</b></td><td>流水线</td><td>不需要时时刻刻盯着。阈值由你事先设定。</td></tr>
    <tr><td><b>观测</b></td><td>流水线</td><td>不需要时时刻刻盯着。每条告警都有指定的负责人。</td></tr>
    <tr><td><b>决策</b></td><td>你</td><td>必需。保留、修改还是移除，以及加上哪条规则才能让同样的错误不再发生。</td></tr></table></div>
    <p>课程余下的部分，就是为由人负责的阶段做训练，并教你搭建那些自动化的阶段：基础和算法两章让你有能力写出契约，质量一章搭建关卡和发布路径，安全、AI 和产品几章则磨炼评审和决策。</p>` });
  lab('orientation/cycle', 'build', '在一个很小的东西上把整个周期跑一遍',
    ['挑一个十行左右的函数，例如“把以秒计的时长格式化成 1h 05m”。', '自己写规格：四条可以检查的陈述，外加一件不在范围内的事。', '使用下面的 prompt。在任何实现存在之前先批准测试。', '做完之后，列出每个阶段你最终拿到了哪些证据。'],
    `Here is my spec: [paste]. Work in this order and stop after each step for my approval.
1. Plan: files you will create, tests you will write, anything unclear in the spec.
2. Write the tests only. Run them and show me they fail.
3. After I approve, implement until they pass. You may not edit the tests.
4. Tell me what you did not verify.`,
    '你能指出：规格、失败的那次测试运行、通过的那次运行，以及代理说它没有验证的一件事。四样里缺了任何一样，那个阶段就是被跳过了。');
  stage('orientation').checklist.push(['cycle', '我能说出验证闭环的各个阶段，并说明哪三个需要人以及原因']);

  // ------------------------------------------------------------ algorithms
  more('algorithms', 'hash', [['kit', 'twosum']]);
  put('algorithms', 'hash', { id: 'structures', title: '可以上手摆弄的数据结构', demo: 'dsLab', more: [['kit', 'brackets']], body: `
    <p>数据结构是一个决定：什么操作便宜，什么操作昂贵。没有什么是免费的：数组可以瞬间读取任意位置，代价付在插入上；链表可以瞬间插入，代价付在查找上。选得好不好，主要看你是否知道你的程序会把哪个操作做上一百万次。</p>
    <p>继续往下读之前，先用一用下面的实验。在数组的下标 0 处插入，数一数移动了多少次。把 1 到 5 按顺序插入搜索树，看看它的形状。往堆里放七个数，再把最小的取出来三次。</p>
    <div class="tablewrap"><table class="plan"><tr><th>你需要……</th><th>选用</th><th>因为</th></tr>
    <tr><td>保持顺序并按位置读取</td><td>数组（列表）</td><td>读取位置 i 只要一步</td></tr>
    <tr><td>按键快速找到某个东西</td><td>哈希表（dict、map、set）</td><td>查找不取决于规模</td></tr>
    <tr><td>撤销、回溯、匹配嵌套的东西</td><td>栈</td><td>你需要的正是最近放入的那一项</td></tr>
    <tr><td>按到达顺序处理工作</td><td>队列</td><td>公平，而且由它得到广度优先搜索</td></tr>
    <tr><td>在数据变动时保持有序</td><td>平衡搜索树</td><td>插入和查找大约 log n 步</td></tr>
    <tr><td>总是取到最小的或最紧急的</td><td>堆（优先队列）</td><td>取顶部免费，更新是 log n</td></tr>
    <tr><td>为相互连接的事物建模</td><td>图</td><td>路线、依赖、好友关系</td></tr></table></div>
    <p>代理替你写代码时，它选的结构是第一个要检查的东西。在该用集合的地方用了列表，是生成的代码在十条数据上正确、在十万条上没法用的最常见原因。</p>` });
  lab('algorithms/structures', 'spar', '先选结构，再让模型来质疑你',
    ['对 prompt 里的每个场景，在发送之前写下你的选择和一句理由。', '在你不同意的地方至少反驳一次。', '用测试先行的方式实现其中一个（上面的栈练习包是个不错的起点）。'],
    `I'm practising choosing data structures. For each scenario I give my choice and my reason. Tell me if a better choice exists and what operation makes the difference. Don't just agree.
1. Recently viewed products, newest first, max 20: [my choice + reason]
2. Has this user id been seen in the last hour, 2 million ids: [my choice + reason]
3. Next job to run, each job has a priority: [my choice + reason]
4. Autocomplete from 300,000 product names: [my choice + reason]
5. Which services break if the auth service goes down: [my choice + reason]`,
    '对这五个场景中的每一个，你都能说出最常发生的操作，以及它在你选的结构里的代价。');
  more('algorithms', 'search', [['kit', 'bsearch']]);
  put('algorithms', 'search', { id: 'sorting', title: '排序，一根柱子一根柱子地看', demo: 'sortViz', more: [['kit', 'mergesort']], body: `
    <p>工作中你几乎永远不会自己写排序：你调用标准库里的那个。学习排序，是因为它是最能<em>看清</em> O(n²) 和 O(n log n) 之间差别的地方，也因为“先排个序”能解锁其他技巧：二分查找、去重、找最接近的一对、合并两个数据流。</p>
    <p>在同一次打乱的结果上运行下面的每个算法，盯着比较次数的计数器。然后用插入排序试试“几乎有序”，用快速排序试试“逆序”。同一个算法可能是最好的，也可能是最差的，取决于输入，所以真实的库会把几种算法组合起来。</p>
    <ul><li><strong>稳定</strong>指相等的元素保持原来的顺序。一旦你排序的是记录而不是数字，它就重要了：把订单先按日期排，再按客户排，稳定排序会让每位客户的订单仍然按日期排列。</li>
    <li><strong>原地</strong>指不需要数据的第二份拷贝。快速排序是原地的；归并排序不是。</li>
    <li><strong>实用规则：</strong>使用内置排序，给它传一个 key，并且知道它是 O(n log n)。如果排序出现在性能剖析结果里，修复办法通常是少排几次，或者干脆不排，例如维护一个保存前十名的堆。</li></ul>` });
  lab('algorithms/sorting', 'coach', '按下播放之前先预测次数',
    ['在动画里选一种打乱方式。运行每个算法之前，先猜 16 根柱子需要多少次比较。', '四个算法都运行一遍，把真实数字写在你的猜测旁边。', '用 prompt 让它考你原因。'],
    `I ran four sorts on the same 16 items. Comparisons: bubble [n], insertion [n], merge [n], quick [n]. On nearly-sorted input: [numbers]. On reversed input: [numbers].
Ask me, one question at a time, to explain each surprising number. Don't explain it yourself until I've tried. Then ask me what would happen with 16,000 items instead of 16.`,
    '你能解释为什么插入排序在接近有序的数据上胜出，以及为什么以最后一个元素为基准的快速排序在逆序数据上会退化。');
  put('algorithms', 'sorting', { id: 'window', title: '双指针和滑动窗口', demo: 'slideWin', more: [['kit', 'window']], body: `
    <p>很多关于序列的问题要找的是“最好的一段”：最长的、最短的、和最大的。显而易见的解法是尝试每一个起点和每一个终点，这是 O(n²)。窗口技巧保留两个标记，右边的向前移动把元素收进来，左边的向前移动把元素扔出去，而且从不后退。每个元素进来一次、出去一次：O(n)。</p>
    <p>在动画里输入你自己的文本，一步一步走一遍。注意重复字符出现时左边界发生了什么。</p>
    <p>你已经用过建立在这上面的系统。限流器统计过去六十秒内的请求数。监控告警根据过去五分钟的错误率触发。图表画出七天移动平均线。模型的上下文窗口在新消息到来时丢掉最旧的消息。</p>
    <p>它的近亲是有序数据上的<strong>双指针</strong>：两端各一个标记，向中间移动。它能找出和为给定值的一对数、合并两个有序列表、原地去重，全都只要一趟。</p>` });
  lab('algorithms/window', 'build', '一个限流器，测试先行',
    ['先自己写出用例：低于限额、恰好达到限额、超出一个，以及一个恰好在最旧的请求过期之后到达的请求。', '使用 prompt。检查测试用的是假时钟。', '运行上面的 "abba" 练习包，看看窗口 bug 长什么样。'],
    `Implement a sliding-window rate limiter: allow(userId, now) returns true if the user has made fewer than 5 requests in the 60 seconds before now, and records the request. Time is passed in, never read from the system clock.
Tests first, using these cases: [paste your cases]. Show them failing. Then implement. Then tell me the memory cost per user and how old entries get removed.`,
    '在第 0 秒发出五个请求之后，第 60.001 秒的请求被放行，而且你能说出代码里是在哪里丢掉旧条目的。');
  more('algorithms', 'graphs', [['kit', 'topk']]);
  put('algorithms', 'graphs', { id: 'paths', title: '寻找路线：广度优先搜索和 Dijkstra', demo: 'gridPath', more: [['kit', 'bfs'], ['dijkstra', ''], ['kit', 'dijkstra']], body: `
    <p>“从这里到那里的最佳走法是什么”是软件里被反复使用得最多的问题之一。这些地点可以是地图上的方格、网站上的页面、网络中的账户，或者一个谜题的各种状态。两个算法覆盖了其中的大部分。</p>
    <p><strong>广度优先搜索</strong>一圈一圈地探索：先是一步之外的所有位置，然后两步，然后三步。它使用队列，第一次到达目标时，找到的就是步数最少的路线。在下面的网格里搭一个迷宫并运行它。然后在同一个迷宫上运行深度优先，比较它找到的路线和它探索了多少。</p>
    <p><strong>Dijkstra 算法</strong>用于每一步代价不同的情况：高速公路和土路，便宜的航班和昂贵的航班。它把队列换成优先队列（堆），并且总是展开目前已到达的代价最低的位置。一步一步走完第二个动画，注意最便宜的路线比显而易见的那条经过更多的跳数。广度优先搜索就是每一步代价都等于一的 Dijkstra。</p>
    <p>对于非常大的地图，<strong>A*</strong> 加入了对剩余距离的估计，让搜索偏向目标。你应该知道它的存在，并且知道它是带了提示的 Dijkstra。</p>` });
  lab('algorithms/paths', 'adversary', '抓出一个找到的并非最短路线的搜索',
    ['运行上面的广度优先练习包，读一读第一个版本为什么失败。', '用 prompt 再要三个有问题的变体。', '对每一个，在索要答案之前，先写出那个能暴露它的测试。'],
    `Write three versions of breadth-first shortest path on a grid in [language]. Each must contain exactly one realistic bug of the kind an AI model or a tired engineer writes, and each must still pass a simple "open grid, straight line" test. Don't tell me the bugs. After I send you my failing test for each, tell me if I found the bug you planted.`,
    '对每个变体你都写出了一个会失败的测试，并且能用一句话说出 bug 是什么。');
  more('algorithms', 'patterns', [['kit', 'coins']]);
  put('algorithms', 'patterns', { id: 'aitdd', title: '让模型证明它：测试先行地做算法', demo: 'vTddAi', more: [['kit', 'lru']], body: `
    <p>模型几秒钟就能用任何语言写出这一章里的任何算法，而且看起来是对的。问题正出在“看起来是对的”。这一页上的每个练习包都展示了一个读起来不错、却通不过某个测试的初版：早一步停下的循环、把相等元素重新排了序的排序、并非最短的“最短路径”、淘汰了错误条目的缓存。它们没有一个能靠手动试一个例子发现。</p>
    <p>所以算法代码的方法是固定的，在每种语言里都一样：</p>
    <ol><li><strong>你列出用例。</strong>空输入、单个元素、重复元素、已经有序、最大规模，以及这个算法特有的陷阱。知道陷阱在哪里，正是学习这个算法给你换来的东西。</li>
    <li><strong>模型先写测试，并且测试失败。</strong>要包含一个属性测试：在几百个随机输入上，把快的版本和一个慢而显然正确的版本做比较。</li>
    <li><strong>你批准测试并锁定它们。</strong></li>
    <li><strong>模型实现，直到全部通过。</strong></li>
    <li><strong>你运行它从未见过的用例，并且故意把代码改坏，</strong>以确认测试能发现。</li>
    <li><strong>你在三种规模下度量代价，</strong>以确认是你要求的复杂度。</li></ol>
    <div class="worked"><h4>同一份契约，三种语言</h4><ol>
    <li><span>Python</span><code>def test_single(): assert binary_search([4], 4) == 0</code>，使用 pytest，属性测试用 <code>hypothesis</code>。</li>
    <li><span>TypeScript</span><code>test('single', () =&gt; expect(binarySearch([4], 4)).toBe(0))</code>，使用 Vitest，属性测试用 <code>fast-check</code>。</li>
    <li><span>Go</span><code>if got := BinarySearch([]int{4}, 4); got != 0 { t.Fatal(got) }</code>，使用标准 testing 包及其内置的模糊测试。</li></ol></div>
    <p>测试框架随语言而变。用例不变，而用例是你的。</p>` });
  lab('algorithms/aitdd', 'build', '一个算法，完整的循环，用你的语言',
    ['选一个：LRU 缓存、top-k、合并区间，或者用于自动补全的 trie。', '打开助手之前先写好你的用例清单。留两个用例不给它看。', '使用 prompt，然后运行你藏起来的用例，并做变异那一步。'],
    `We are implementing [algorithm] in [language] with [test framework], test-first.
My cases: [paste your list, minus the two you are keeping back].
1. Write the tests only, plus one property test against a brute-force version. Run them and show the failures.
2. Wait for my approval. After that the test file is read-only.
3. Implement until green.
4. Make five small wrong edits to the implementation, one at a time, and report which tests caught each. Restore the code after each.
5. Time it at 1,000, 10,000 and 100,000 items and tell me what complexity that suggests.`,
    '你藏起来的两个用例通过了，五处故意的破坏全部被发现，计时结果也与你预期的复杂度相符。');
  S['algorithms/aitdd'] = {
    mode: '构建者', title: '合并区间，与代理一起测试先行',
    goal: '日历功能需要把重叠的预订合并成忙碌时段。你知道算法（按起点排序，然后扫描一遍）。你想让它被写出来，并且被证明是对的。',
    turns: [
      { who: 'you', t: 'We need <code>merge_intervals(intervals)</code> in Python. Tests first, pytest. My cases: empty list; one interval; two that overlap; two that only touch at a point (10–12 and 12–14 should merge); one inside another; unsorted input; duplicates. Add a property test against a brute-force version. Show them failing. No implementation yet.' },
      { who: 'ai', t: 'Eight tests written in <code>tests/test_intervals.py</code>.', code: '$ pytest tests/test_intervals.py\n8 failed  (NameError: merge_intervals is not defined)' },
      { who: 'you', t: 'I read them. <code>test_touching</code> expects [[10, 14]], which is what I want. Approved. The test file is read-only from now on. Implement.' },
      { who: 'ai', t: '', code: 'def merge_intervals(xs):\n    out = []\n    for s, e in sorted(xs):\n        if out and s < out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out' },
      { who: 'run', t: '', code: '$ pytest tests/test_intervals.py\n7 passed, 1 failed\nFAILED test_touching: expected [[10, 14]], got [[10, 12], [12, 14]]' },
      { who: 'note', t: '这段代码读起来毫无问题。<code>s &lt; out[-1][1]</code> 应该是 <code>&lt;=</code>。靠读你是看不出来的，你也不需要看出来：你在任何代码存在之前列出的那个用例抓住了它。' },
      { who: 'ai', t: 'Fixed the comparison to <code>&lt;=</code>. 8 passed. I did not modify the test file.' },
      { who: 'you', t: 'Now two cases you haven\'t seen: an interval with start equal to end, and 100,000 random intervals in under a second.' },
      { who: 'run', t: '', code: 'zero-length interval [5, 5] with [5, 9]  → [[5, 9]]   ok\n100,000 intervals                         → 0.07 s      ok' },
      { who: 'you', t: 'Last step. Break the implementation five ways, one at a time, and tell me which tests catch each.' },
      { who: 'ai', t: '', code: '1. <= back to <           caught by test_touching\n2. remove sorted()        caught by test_unsorted, property test\n3. max(...) → e           caught by test_inside\n4. out[-1][1] → out[0][1] caught by property test\n5. skip first interval    caught by 6 tests' },
      { who: 'note', t: '每个故意引入的 bug 都让某个测试变红了，所以真的 bug 出现时测试也会发现。这就是证据。把函数和测试一起合并。' }
    ],
    takeaway: '你的贡献是七个用例和两个藏起来的用例。这花了五分钟，并且要求你理解问题。其余的一切都委托出去了，而你拿得出它有效的证明。'
  };
  const al = stage('algorithms');
  al.checklist.push(['ds-pick', '给定一个场景，我能在数组、哈希表、栈、队列、树和堆之间做出选择，并说出起决定作用的操作'],
    ['sortwhy', '我能解释稳定和原地，以及为什么内置排序是 O(n log n)'], ['windowed', '我能用滑动窗口把“最好的一段”问题变成一趟扫描'],
    ['dij', '我能解释广度优先搜索什么时候给出最短路线，什么时候需要 Dijkstra'], ['tddalgo', '我已经和模型一起把一个算法走完了完整的测试先行循环，包括隐藏用例和故意破坏']);
  al.quiz.push({ id: 'q4', q: '模型写了一个最短路径函数。它通过了你在空旷网格上的测试。下一个最有用的测试是什么？', opts: ['一个更大的空旷网格', '一个同时存在短路线和长路线的网格', '同一个网格运行两次', '一个没有墙、目标紧挨着起点的网格'], a: 1, why: '一个暗地里其实是深度优先的搜索仍然能找到一条路线。只有存在两条不同长度路线的用例，才能显示它找到的不是最短的。' },
    { id: 'q5', q: '你把 1、2、3、4、5 按这个顺序插入一棵普通的二叉搜索树。你会得到什么？', opts: ['一棵三层深的平衡树', '一个堆', '一条五层深的链，和链表一样慢', '一个错误'], a: 2, why: '每个值都比之前所有的值大，于是都往右走。真实的库使用自平衡树，使有序输入无法造成这种情况。' },
    { id: 'q6', q: '为什么必须在模型实现之前批准测试并把它们设为只读？', opts: ['测试写起来慢', '这样模型就不能靠削弱测试来得到通过的结果', '因为模型读不了测试文件', '为了节省 token'], a: 1, why: '代理会针对检查做优化。如果它能编辑检查，绿色就不再意味着正确。' });

  // ------------------------------------------------------------ delivery ecosystem
  put('quality', 'delivery', { id: 'branches', title: '功能分支和 pull request', demo: 'branchFlow', body: `
    <p>一个团队，或者一个人带着三个代理，就是很多只手在同时改同一份代码。分支工作流防止他们互相搞坏对方，而它建立在一个承诺之上：<strong>main 始终可以发布</strong>。</p>
    <p>一步一步走完这张图，然后记下让它行得通的四条规则：</p>
    <ul><li><strong>每个小改动一个分支。</strong>按它做的事命名（<code>feat/payment-links</code>、<code>fix/sydney-week</code>）。并行运行多个代理时，每个代理有自己的分支或 worktree，这样它们就不会互相覆盖。</li>
    <li><strong>存活时间短。</strong>几小时到两天。一个存活两周的分支，最后会变成一次没人能评审的合并。这种做法叫主干开发（trunk-based development），长期进行的交付研究（DORA）发现，采用它的团队往往交付得更快也更可靠。</li>
    <li><strong>只通过 pull request 合并。</strong>流水线、预览环境、AI 冷评审和人工评审都挂在 pull request 上。main 上的分支保护强制执行这一点：不能直接推送，必须通过检查，必须获得批准。</li>
    <li><strong>未完成的工作藏在开关后面，</strong>已经合并但处于关闭状态，而不是留在分支上等着。</li></ul>
    <div class="worked"><h4>一份值得读的 pull request 描述</h4><ol>
    <li><span>做了什么</span>对开启了开关的用户，当转到发票地址的稳定币转账最终确认后，把发票标记为已支付。</li>
    <li><span>为什么</span>银行转账要四天才到账。规格：docs/specs/payment-links.md。</li>
    <li><span>如何测试</span>四个新测试（只入账一次、忽略其他代币、等待确认、重启后不出错）。在预览环境的测试网络上手动支付了一张发票。</li>
    <li><span>风险</span>会往账本里记入资金。请逐行阅读 watcher/transfers.py。</li>
    <li><span>未完成</span>通过错误网络发来的付款。在 #218 中跟踪。</li></ol></div>` });
  lab('quality/branches', 'build', '保护 main，然后试着破坏规则',
    ['在你自己的一个仓库上，为 main 打开分支保护：要求 pull request 和一项通过的检查。', '让代理在一个分支上做一处小改动，并按上面的描述格式开一个 pull request。', '试着直接推送到 main，确认被拒绝。'],
    `Create a branch named for this change: [one-line change]. Make the change with a test. Open a pull request whose description has these sections: What, Why, How tested, Risk, Not done. Keep the diff under 100 lines. Do not merge it.`,
    '直接推送到 main 被拒绝，pull request 显示有一项必需的检查，而且你能解释描述里的每一行。');
  put('quality', 'branches', { id: 'envs', title: '环境：本地、预览、预发布、生产', demo: 'vEnvs', body: `
    <p>环境是你的系统的一份完整的、正在运行的副本。你需要好几个，因为“我的改动能用吗？”“它和其他人的改动放在一起能用吗？”“它对真实用户能用吗？”这几个问题，无法在同一个地方安全地回答。</p>
    <div class="tablewrap"><table class="plan"><tr><th></th><th>本地</th><th>预览</th><th>预发布</th><th>生产</th></tr>
    <tr><td><b>谁在用</b></td><td>你和你的代理</td><td>某个 pull request 的评审者</td><td>整个团队</td><td>客户</td></tr>
    <tr><td><b>存活多久</b></td><td>随你</td><td>与分支同寿命</td><td>永久</td><td>永久</td></tr>
    <tr><td><b>数据</b></td><td>编造的种子数据</td><td>种子数据</td><td>接近真实、已匿名化</td><td>真实</td></tr>
    <tr><td><b>外部服务</b></td><td>假实现</td><td>沙箱</td><td>沙箱</td><td>真实服务</td></tr>
    <tr><td><b>密钥</b></td><td>用完即弃</td><td>用完即弃</td><td>仅限预发布</td><td>放在密钥管理器里，只有运行中的服务可读</td></tr>
    <tr><td><b>代码怎样到达</b></td><td>你保存一个文件</td><td>流水线，每次推送</td><td>流水线，合并时</td><td>流水线，分阶段发布</td></tr></table></div>
    <p>三条规则让这些环境保持可信：</p>
    <ul><li><strong>只构建一次，晋升同一个制品。</strong>在预发布通过的那个容器镜像，与进入生产的那个逐字节相同。</li>
    <li><strong>配置来自环境。</strong>代码读取 <code>DATABASE_URL</code>；代码里绝不包含它的值。这样同一个镜像就能在任何地方运行。</li>
    <li><strong>让它们保持一致。</strong>处处使用相同的数据库引擎和版本。一个在本地 SQLite 上通过、在生产 Postgres 上失败的测试，什么都没有教给你。</li></ul>
    <p>代理让这里的风险更高。在本地工作的代理，应该有一个它可以随便弄坏的数据库，以及打不开任何重要东西的凭据。如果你的本地环境需要生产密钥才能运行，先把这个问题解决，再把终端交给代理。</p>` });
  lab('quality/envs', 'build', '一条命令得到可用的本地环境',
    ['让代理把项目做成一条命令就能启动，包括数据库和种子数据。', '删掉你的本地克隆，重新克隆，只运行那一条命令。', '在你的托管平台上为每个 pull request 添加预览部署（大多数平台内置了这个功能）。'],
    `Make this project start locally with one command (\`make dev\` or \`docker compose up\`). It must start the app and a [Postgres] database, run migrations, and load seed data with at least three realistic users. All configuration comes from environment variables with safe defaults in .env.example. No real secrets anywhere. Add a "Run it locally" section to the README with that one command. Then tell me anything that still requires a manual step.`,
    '从一份全新的克隆开始，一条命令就给你一个带数据、正在运行的应用，而且在仓库里搜索你真实的 API 密钥什么都找不到。');
  put('quality', 'envs', { id: 'deploys', title: '无所畏惧地发布：滚动、蓝绿、金丝雀、开关', demo: 'deployViz', body: `
    <p>CI 回答“这个改动好到可以合并了吗？”持续交付回答“它怎样到达用户而不伤害他们？”诚实的假设是：无论你怎么做，总会有一些发布是坏的，所以设计目标是影响面小、退路快。</p>
    <p>在下面依次选择每种策略，然后勾选“新版本有一个 bug”再播放一遍。比较有多少用户受到影响，以及恢复是怎样发生的。</p>
    <ul><li><strong>滚动发布</strong>是合理的默认选择：没有额外成本，没有停机。</li>
    <li><strong>蓝绿发布</strong>可以瞬间切回去，代价是双倍的容量，而且所有人同时暴露在新版本下。</li>
    <li><strong>金丝雀发布</strong>先暴露给百分之几的用户，指标健康就自动晋升。它需要良好的监控，所以可观测性也放在这同一章里。</li>
    <li><strong>功能开关</strong>把部署代码和发布功能分开。你可以每天上线代码，等准备好了再为部分用户打开，并且几秒钟内就能再关掉。</li></ul>
    <p>每种策略的难点都是<strong>数据库</strong>，因为新旧代码在同一时刻运行。要用两个版本都能容忍的步骤来修改 schema：添加新列，部署同时写两列的代码，回填，切换读取，然后才删除旧列。这叫扩展与收缩（expand and contract）。让代理“重命名这一列”，它会用一个迁移完成，并在滚动发布期间让网站宕机，除非你要求它分步骤来。</p>
    <p>发布之前就决定哪个数字意味着“回滚”，并让流水线据此行动。周五下午 5 点盯着仪表盘的人是一道很弱的保障。</p>` });
  lab('quality/deploys', 'adversary', '演练一次坏的发布',
    ['把一个小功能放在开关后面，以关闭状态部署。', '用 prompt 得到一份重命名列的迁移计划。', '故意把一个坏的构建部署到你的预览或预发布环境，计时看你要多久才能恢复。'],
    `I need to rename the column users.fullname to users.display_name in a Postgres database with live traffic and rolling deploys. Give me the expand-and-contract plan as separate deploys. For each step: the migration, the code change, what happens if we stop after this step, and how to roll it back. Then tell me which step is the dangerous one.`,
    '你测量了自己从“坏版本上线”到“好版本恢复”所用的时间，而且你的重命名计划里，没有任何一个时刻运行中的代码会期待一个不存在的列。');
  put('quality', 'deploys', { id: 'platform', title: '把你的生态系统写成代码', demo: 'vIac', body: `
    <p>把前三课合在一起，你就有了一个开发生态系统：分支、一条流水线、几个环境、一条发布路径。最后一步是把这一切写成仓库里的文件，使它可以重现。</p>
    <div class="tablewrap"><table class="plan"><tr><th>文件</th><th>描述什么</th><th>常用工具</th></tr>
    <tr><td><code>Dockerfile</code>、<code>compose.yaml</code></td><td>应用怎样构建，运行需要什么</td><td>Docker、Podman</td></tr>
    <tr><td><code>.github/workflows/*.yml</code></td><td>每次推送检查什么，部署怎样进行</td><td>GitHub Actions、GitLab CI</td></tr>
    <tr><td><code>infra/*.tf</code></td><td>服务器、数据库、网络、DNS、权限</td><td>Terraform、OpenTofu、Pulumi</td></tr>
    <tr><td><code>.env.example</code></td><td>应用读取的每一项设置，带安全的默认值</td><td>再加一个存放真实值的密钥管理器</td></tr>
    <tr><td><code>AGENTS.md</code></td><td>代理在这个仓库里怎样构建、测试和行事</td><td>任何编码代理</td></tr>
    <tr><td><code>RUNBOOK.md</code></td><td>怎样部署、回滚，以及出故障时怎么办</td><td>纯文本</td></tr></table></div>
    <p>对第一个产品来说，你不需要在第一天就具备这一切。平台服务（Vercel、Render、Fly、Railway、Cloud Run）凭一个配置文件就给你流水线、预览环境和滚动部署。从那里开始。当你有不止一个服务，或者有人问“如果账号丢了，我们能把这一切重建出来吗？”而答案是不能时，再去用基础设施代码。</p>
    <p>不随规模改变的，是钥匙在谁手里。开发者和代理通过 pull request 提出改动。流水线带着它自己范围很窄的凭据，是唯一把改动应用到生产的东西。</p>
    <div class="worked"><h4>一名开发者加一个代理的最小生态系统</h4><ol>
    <li><span>第 1 天</span>仓库、受保护的 main、一条命令的本地启动、写有测试命令的 <code>AGENTS.md</code>。</li>
    <li><span>第 2 天</span>每个 pull request 上的流水线：lint、类型、测试、构建。证明它会失败。</li>
    <li><span>第 3 天</span>每个 pull request 一个预览部署。合并到 main 时部署到生产。</li>
    <li><span>第 2 周</span>错误追踪和一条告警。一个功能开关库。一份你练习过的书面回滚步骤。</li>
    <li><span>以后</span>预发布环境、基础设施代码、金丝雀发布，随着一次坏发布的代价增长再添加。</li></ol></div>` });
  lab('quality/platform', 'build', '让代理审计你的生态系统',
    ['在你的一个仓库里以只读模式让代理运行这个 prompt。', '挑出最便宜的两个缺口，这周就补上。', '把你学到的东西加进 AGENTS.md。'],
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
    '你打开了代理引用的每个文件，里面的内容与代理所说的一致。两个缺口已经补上，流水线仍然是绿的。');
  S['quality/platform'] = {
    mode: '构建者', title: '从空仓库到可用的生态系统，一口气完成',
    goal: '你有一个只在自己笔记本上运行的小型 Web 应用，别的什么都没有。在写下一个功能之前，你想要分支、流水线、预览和生产部署。',
    turns: [
      { who: 'you', t: 'Plan only, no changes yet. I want: one-command local start with Postgres, a pipeline on every pull request, a preview per pull request, and deploy to production on merge to main. I\'m on GitHub and Render. List the files you would add and what I must do by hand.' },
      { who: 'ai', t: '', code: 'I will add:\n  Dockerfile, compose.yaml, .env.example\n  .github/workflows/ci.yml   (lint, types, test, build)\n  render.yaml                (web service, database, previews on)\n  AGENTS.md, RUNBOOK.md\nYou must do by hand:\n  1. connect the repository in Render\n  2. set production secrets in Render (I must not see them)\n  3. enable branch protection on main' },
      { who: 'note', t: '这份计划把代理可以做的事和只有你可以做的事分开了。生产密钥和仓库设置归你。如果一份计划主动提出要处理这些，那就是一个警告信号。' },
      { who: 'you', t: 'Go, on a branch called chore/ecosystem. One commit per file group.' },
      { who: 'run', t: '', code: '$ docker compose up\n db   | ready to accept connections\n app  | migrations applied (4)\n app  | seeded 3 users\n app  | listening on :8000' },
      { who: 'you', t: 'Local works from a fresh clone. I opened the pull request. Pipeline is green and Render posted a preview link. Now I\'m going to break a test on this branch to see the pipeline stop me.' },
      { who: 'run', t: '', code: '✗ ci / test   FAILED tests/test_signup.py::test_duplicate_email\n  Merge blocked: 1 required check failing' },
      { who: 'you', t: 'Good. Reverted. Merged. Production deployed from main in four minutes. Last thing: write the rollback steps into RUNBOOK.md, then I\'ll do them once for real.' },
      { who: 'ai', t: 'Added. Rollback is "Render → service → Deploys → previous deploy → Rollback", about 40 seconds. Note: it does not undo database migrations. Migration 4 is additive, so the previous version runs fine against it.' },
      { who: 'note', t: '它主动说出了回滚唯一没有覆盖的那件事。随后你亲自执行了回滚，因为一个没人跑过的流程只是一种猜测。' }
    ],
    takeaway: '一个下午，其中大部分时间是代理在敲代码。你提供的是：你想要的形态、密钥、仓库设置，以及两次用来证明安全网牢靠的故意失败。'
  };
  const q = stage('quality');
  q.checklist.push(['branchpr', '我在短期分支上工作，main 受必需检查的保护'], ['envs4', '我能解释本地、预览、预发布和生产之间有什么不同，以及什么绝不能不同'],
    ['rollout', '我能针对一次具体的发布在滚动、蓝绿、金丝雀和功能开关之间做出选择，并说出每种怎样回滚'], ['iac1', '我的项目一条命令就能在本地启动，部署则一条命令也不需要'], ['rollback', '我在自己的项目上执行过一次真实的回滚，并计了时']);
  q.quiz.push({ id: 'q5', q: '为什么要把同一个构建好的镜像从预发布晋升到生产，而不是重新构建？', opts: ['重新构建很慢', '这样你测试过的东西恰好就是你上线的东西', '镜像无法重新构建', '为了节省存储空间'], a: 1, why: '重新构建可能拉取到更新的依赖，或者在某个细微之处有所不同。那样生产里的东西就从未被测试过。' },
    { id: 'q6', q: '一次发布先到达 5% 的用户，错误上升，随后被自动撤回。这是哪种策略？', opts: ['蓝绿', '滚动', '金丝雀', '一次性全量'], a: 2, why: '金丝雀先暴露一小部分流量，把它的健康状况与其余部分比较之后再扩大。' },
    { id: 'q7', q: '代理被要求重命名一个数据库列，它写了单独一个迁移来重命名。滚动部署期间会出什么问题？', opts: ['没有问题', '仍在运行的旧代码期待旧的列名，于是失败', '迁移太慢', '测试失败'], a: 1, why: '有几分钟时间两个版本同时运行。这个改动必须分成每个版本都能容忍的步骤：扩展、迁移、收缩。' });

  // ------------------------------------------------------------ glossary
  [['验证闭环（Verified loop）', '一种开发周期，其中每个阶段都留下证据供下一个阶段检查：规格、锁定的测试、流水线运行、评审、部署记录、指标。', 'orientation'],
    ['栈（Stack）', '最后加入的元素最先被移除的集合。用于撤销、嵌套结构和调用栈。', 'algorithms'],
    ['队列（Queue）', '最先加入的元素最先被移除的集合。用于作业、请求和广度优先搜索。', 'algorithms'],
    ['链表（Linked list）', '用指针串起来的元素。在两端插入和删除很便宜，查找很慢。', 'algorithms'],
    ['稳定排序（Stable sort）', '让相等的元素保持原有顺序的排序。', 'algorithms'],
    ['滑动窗口（Sliding window）', '用移动的起点和终点把序列扫描一遍的技巧，而不是尝试每一段。', 'algorithms'],
    ['Dijkstra 算法（Dijkstra\'s algorithm）', '使用优先队列，在边的代价非负的图中找出代价最低的路线。', 'algorithms'],
    ['属性测试（Property test）', '在许多生成的输入上检查一条规则的测试，通常是与一个慢而显然正确的版本做比较。', 'algorithms'],
    ['LRU 缓存（LRU cache）', '有大小上限的缓存，会丢弃最近最少使用的条目。', 'algorithms'],
    ['功能分支（Feature branch）', '为一项改动开的短期工作线，通过 pull request 合并进 main。', 'quality'],
    ['主干开发（Trunk-based development）', '在一两天内就合并进 main 的小分支上工作，使 main 始终可以发布。', 'quality'],
    ['预览环境（Preview environment）', '为一个 pull request 创建的、临时运行的应用副本。', 'quality'],
    ['预发布环境（Staging）', '形态与生产相同的长期环境，用来演练发布。', 'quality'],
    ['蓝绿部署（Blue-green deployment）', '让新版本与旧版本并排运行，一次性切换全部流量，并且可以瞬间切回。', 'quality'],
    ['金丝雀发布（Canary release）', '把一小部分流量发给新版本，只有在它的指标保持健康时才扩大。', 'quality'],
    ['扩展与收缩（Expand and contract）', '用新旧代码都能在其上运行的步骤来修改数据库 schema。', 'quality'],
    ['基础设施即代码（Infrastructure as code）', '用文件描述服务器、数据库和网络，这些文件经过评审，并由流水线应用。', 'quality'],
    ['容器（Container）', '装有应用及其所需一切的包，使它在任何地方都以同样的方式运行。', 'quality']
  ].forEach(g => { if (!G.some(x => x[0].toLowerCase() === g[0].toLowerCase())) G.push(g); });
  { const K = x => ((x.match(/（([^）]+)）/) || [0, x])[1]).toLowerCase(); G.sort((a, b) => K(a[0]).localeCompare(K(b[0]))); }
})();
