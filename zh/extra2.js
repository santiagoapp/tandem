// Algorithm lessons taught by animation, without code: what it does, what it costs, when to choose it.
(function () {
  const P = window.PATH, L = window.PATH_LABS, G = window.PATH_GLOSSARY;
  const st = P.stages.find(s => s.id === 'algorithms');
  const put = (after, lesson) => { const k = after ? st.lessons.findIndex(l => l.id === after) + 1 : 0; st.lessons.splice(k, 0, lesson); };
  const lab = (k, mode, title, steps, prompt, check) => { L['algorithms/' + k] = { mode, title, steps, prompt, check }; };
  const card = (name, does, cost, yes, no) => `<div class="acard"><h4>${name}</h4><dl><dt>它做什么</dt><dd>${does}</dd><dt>代价</dt><dd class="mono">${cost}</dd><dt>什么时候选它</dt><dd>${yes}</dd><dt>什么时候另寻他法</dt><dd>${no}</dd></dl></div>`;

  put('bigo', { id: 'choose', title: '你真正的工作：选择，而不是敲代码', demo: 'chooser', body: `
    <p>代理几秒钟就能用任何语言把这一页上的任何算法写得足够正确。它做不到的，是可靠地注意到你的产品需要其中一个。让它写“一个检查用户名是否已被占用的函数”，你得到的是对一个列表的循环。它在你的笔记本上、五十个用户时能用。没有人告诉过代理将来会有四千万用户。</p>
    <p>所以仍然保值的技能，是你脑子里的一张地图：<strong>每个算法做什么，数据增长时它的代价是多少，以及哪种情形需要它</strong>。有了这张地图，你读一份计划时就能说“那是线性扫描，用 trie”，或者“我们加一台服务器时，这会把整个缓存重新洗牌”。没有它，你只能看着测试通过。</p>
    <p>这改变了这一章的教法。这里的大多数课完全不含代码。每一课给你一个动画，让你摆弄到能预测它会做什么为止，再给一张四行的卡片：它做什么、代价、什么时候选它、什么时候不选。如果你想要生成的代码正确的证明，本章后面的测试先行练习包会展示怎样得到它。</p>
    <p>从下面的选择器开始。挑一个需求，看看什么能满足它。每当你为一个功能写规格时，都回来看看它。</p>
    <div class="worked"><h4>如今“懂一个算法”是什么意思</h4><ol>
    <li><span>识别</span>在产品需求里认出这种情形：“在用户输入的同时”意味着前缀搜索。</li>
    <li><span>命名</span>说出名字，因为名字就是 prompt：“用 trie”“用并查集”。</li>
    <li><span>定价</span>说出代价，以及它在你的规模下意味着什么：20 步还是 2000 万步。</li>
    <li><span>限制</span>知道它的限制：需要有序输入、不能删除、结果是近似的、不允许负代价。</li>
    <li><span>验证</span>知道哪个测试能暴露错误的或缓慢的实现。</li></ol></div>` });
  lab('choose', 'coach', '从需求说出算法的名字',
    ['打开选择器，把二十个需求全部通读一遍。', '关掉它。使用 prompt，凭记忆回答。', '每答错一个，就打开那一课的动画，摆弄两分钟。'],
    `Quiz me on choosing algorithms. Give me one product requirement at a time, written the way a product manager would write it (no technical hints), for example "show suggestions as the user types a city name". I answer with: the algorithm or data structure, its cost, and one catch. Tell me if I'm right, then give the next one. Ten rounds, getting harder. Include two where the right answer is "a plain loop is fine at this size".`,
    '十条答对八条，而且你至少有一次正确地说出了“普通循环就够了”。知道什么时候不去用聪明的办法，也是这项技能的一部分。');

  put('window', { id: 'strings', title: '词与文本：trie 和编辑距离', demo: 'trie', more: [['editDist', '']], body: `
    <p>文本有它自己的两个问题：“什么以这个开头？”和“什么与这个接近？”你用过的每一个搜索框背后都是它们。</p>
    ${card('Trie（前缀树）', '把词存成从同一个根出发的字母路径，所以开头相同的词共享节点。', '查找或插入：O(词的长度)，与存了多少个词无关', '自动补全、边输入边搜索、拼写检查词典、按 URL 或 IP 前缀路由、“有没有哪个违禁词从这里开始？”', '你只需要精确匹配（哈希表更简单也更小），或者内存非常紧张。')}
    <p>在动画里输入一个前缀，看那条路径亮起来。添加你自己的词，注意词典变大时这段路并不会变长。</p>
    ${card('编辑距离', '计算把一个字符串变成另一个字符串所需的最少单字符插入、删除和替换次数，并且能把这些操作列出来。', '长度为 n 和 m 的字符串：O(n × m)', '“你是不是要找……？”、姓名的模糊匹配、diff 工具、比对 DNA、给模型的输出与期望文本之间的差距打分。', '你必须拿一个字符串与几百万个做比较：先用 trie、索引或向量搜索缩小候选范围，再对剩下的少数几个运行编辑距离。')}
    <p>一步一步走完这张表，你同时也在看最朴素形式的<strong>动态规划</strong>：每个格子都由三个已经在那里的更小的答案算出来。</p>
    <p>这两者配合得很好：trie 把“以 <em>san</em> 开头”缩小到几百个城市，然后编辑距离原谅了“san fransisco”里的拼写错误。</p>` });
  lab('strings', 'spar', '为一个搜索框写规格，然后为设计辩护',
    ['为在 200,000 个商品名上边输入边搜索写半页规格：每次按键时、出现拼写错误时、没有匹配时分别发生什么。', '为每个部分说出所用的结构及其代价。', '用 prompt 让它来攻击这份设计。'],
    `Here is my design for search-as-you-type over 200,000 product names: [paste]. Challenge it. Where will it be slow? What happens with a typo in the first letter? With a 1-letter prefix that matches 30,000 names? With names in other alphabets? Don't write code. For each problem, name the technique that fixes it and what it costs.`,
    '你能说出每次按键时系统大约走多少步，以及第一个字母错了的时候它怎么做。');

  put('paths', { id: 'sets', title: '分组与网络：并查集和生成树', demo: 'unionFind', more: [['mst', '']], body: `
    <p>有些数据讲的是归属：哪些东西属于一组。连接一条一条地到来（“这两个账户共用一个电话号码”“这两台服务器现在连通了”），而你不断被问到两个东西是否在同一组里。</p>
    ${card('并查集（不相交集合）', '把元素分组保存。两种操作：合并 A 和 B 所在的组，以及询问 A 和 B 是否在同一组。', '每次操作接近 O(1)，无论有多少元素', '根据共有的信息发现重复客户、在网络中找出簇、检查添加一条连接是否会形成环、把像素分组成区域、“这两个用户之间到底有没有联系？”', '连接还可能被移除（它不能拆分组），或者你需要两个元素之间的实际路线（用图搜索）。')}
    <p>在动画里按“播放一个例子”，然后试试你自己的配对。留意两件事：组的合并是把一棵树挂到另一棵树下面，以及长链在一次查找之后被压平。这两个技巧就是整个算法。</p>
    ${card('最小生成树', '给定一些东西以及连接每一对的代价，选出一组连接，以最低的总代价把所有东西连起来。', 'O(E log E)，主要花在给连接排序上', '铺设电缆、管道或道路；设计网络骨干；对相似的元素聚类（去掉最贵的连接，各个组就自然分开了）。', '你需要的是两个特定点之间的最短路线。生成树最小化的是总和，而不是任何一段单独的行程。')}
    <p>第二个动画是 Kruskal 方法，它用并查集来回答它唯一的问题：“这两个已经连通了吗？”这很典型。这一章里的算法是可以拼装在一起的零件。</p>` });
  lab('sets', 'build', '在一张工单里认出并查集问题',
    ['读 prompt 里的场景，在发送之前先决定你的做法。', '只要一份计划，并检查代理是否选了每来一条新连接就重新搜索一遍的方案。', '如果是，说出该用的结构，再要一次计划。'],
    `Plan only, no code. We have 5 million customer records. Two records are the same person if they share an email, a phone number or a payment card. New records arrive continuously. We need, at any moment, to answer "are record A and record B the same person?" and "how many distinct people do we have?".
Describe the data structures, the cost of handling one new record, and the cost of each query. Then tell me what breaks if a customer asks us to delete one of their records.`,
    '这份计划以接近常数的时间处理一条新记录，而且你能解释为什么删除是难点。');

  put('sets', { id: 'order', title: '顺序与约束：拓扑排序、贪心、回溯', demo: 'topo', more: [['intervals', ''], ['queens', '']], body: `
    <p>有一大类问题是在规则之下安排事物：什么必须在前，什么不能重叠，什么组合是允许的。三种方法覆盖了其中的大部分，从最便宜到最昂贵。</p>
    ${card('拓扑排序', '把任务排成一个顺序，使每个任务都排在它所依赖的任务之后。如果不存在这样的顺序，就报告有环。', 'O(V + E)：每个任务和每条依赖各处理一次', '构建系统、包的安装顺序、流水线作业的排序、数据库迁移顺序、电子表格重算、课程的先修要求。', '依赖关系在设计上就可以成环，或者任务有时长和截止期限需要优化（那是调度，一个更难的问题）。')}
    <p>第一个动画给六个流水线作业排序。注意三个作业同时变成可执行的那一刻：流水线就是在那里并行运行的。</p>
    ${card('贪心法', '做出眼下看起来最好的选择，并且从不回头重新考虑。', '通常是一次排序加一趟扫描：O(n log n)', '某条规则已被证明对这个问题是最优的：预订会议室时选最早结束的、生成树选最便宜的安全连接、普通货币先用面值最大的硬币。', '没有人证明过这条规则。贪心的答案看起来总是合理的，所以错误的答案很难被察觉。')}
    <p>第二个动画为一间会议室安排预订。“谁最早结束就选谁”这条规则胜出；“谁最早开始就选谁”则不行，而两条听起来都很有道理。这就是关于贪心法的教训，也是评审代理使用贪心法的计划时要记住的教训。</p>
    ${card('回溯', '一次做一个选择来构建解，一旦违反规则就撤销上一个选择。', '最坏情况下是指数级；错误的选择早早失败时则少得多', '谜题和游戏、课程表和排班表、座位安排、解决包版本冲突、模式匹配。', '问题规模大而约束松散。这时应该把规则描述给约束求解器或 SAT 求解器，而不是手工搜索。')}
    <p>在第三个动画上按播放，盯着计数器：只有几百次放置，而不是 46,656 种棋盘。然后记住，随着棋盘变大，这个比例会变得更糟，而不是更好。</p>` });
  lab('order', 'adversary', '这条贪心规则真的对吗？',
    ['拿 prompt 里的问题，先自己想一条贪心规则。', '让模型用反例来攻击你的规则。', '如果它找到了，问它哪种方法是稳妥的，以及代价是多少。'],
    `Problem: a delivery van has 8 hours. Each job has a duration and a payment. We want the most money.
My greedy rule: [for example "take the best-paid job first" or "best payment per hour first"].
Find the smallest example where my rule gives a worse result than the best possible. Show both schedules. Then tell me what kind of problem this really is, which method is guaranteed correct, and its cost.`,
    '你对至少一条看似合理的规则有了一个具体的反例，而且你能说出为什么“看起来合理”不是证据。');

  put('order', { id: 'scale', title: '大型系统和 AI 产品里的算法', demo: 'bloom', more: [['ring', ''], ['merkle', ''], ['knn', '']], body: `
    <p>一旦产品有了真实流量或 AI 功能，有四个想法会一再出现。你很少会亲手构建其中任何一个。你常常会因为它们而选择某个数据库、缓存或向量存储，所以你需要知道自己得到的是什么。</p>
    ${card('布隆过滤器（Bloom filter）', '用每个元素几个比特来回答“我见过这个吗？”“没有”永远是对的。“有”偶尔是错的。', '每次询问 O(k) 次哈希计算，1% 的错误率大约每个元素 10 比特', '为多半不存在的东西省掉一次昂贵的查找：这个用户名被占用了吗、这个 URL 抓取过了吗、这个键有可能在磁盘上的这个文件里吗。', '错误的“有”不可接受而且无法复核，或者需要移除元素。')}
    ${card('一致性哈希', '把键分配给服务器，使得增加或移除一台服务器只移动一小部分键。', '找到一个键所在的服务器：O(log n)', '分布式缓存、分片数据库、应当把同一个用户发往同一台服务器的负载均衡器。', '只有一台服务器，或者数据集小到可以整体搬移。')}
    ${card('Merkle 树', '把一个大数据集概括成一个指纹，这个指纹由各部分的指纹构建而成，所以任何改动都能被发现并定位。', '更新或证明某个元素属于其中：O(log n)', '版本控制（git）、校验下载内容和软件包、只发送差异部分来同步副本、防篡改日志。', '数据小到可以直接比较。')}
    ${card('向量索引（最近邻）', '找出嵌入向量与查询最接近的已存元素，而不必与全部元素逐一比较。', '每次查询约 O(log n)，结果是近似的；精确搜索是 O(n)', '语义搜索、为 AI 回答做检索（RAG）、推荐、查找近似重复项、对支持工单聚类。', '你需要精确匹配或按字段过滤（用普通索引），或者你只有几千个元素（精确搜索足够快，而且从不遗漏）。')}
    <p>下面每个都有一个动画。在布隆过滤器里，找出一次误报。在环上，添加一台服务器，把移动的键数与“键对服务器数取模”会造成的结果做比较。在 Merkle 树里，改动一个数据块，数一数有多少指纹更新了。在向量搜索里，打开索引，把问题移到区域边界附近，直到它漏掉一个真正的近邻：这次遗漏就是“近似”的代价，也是 AI 功能检索到错误文档时第一个要度量的东西。</p>` });
  lab('scale', 'coach', '读一个产品的文档，找出底下的算法',
    ['挑两个你在用或可能会用的产品：例如 Redis、Postgres、Cassandra、S3、pgvector、Pinecone、git。', '对每一个，在它的文档里找出它建立在这一章的哪个想法之上。', '用 prompt 检查你读得对不对。'],
    `I think [product] uses [algorithm or structure from: B-tree, hash table, Bloom filter, consistent hashing, Merkle tree, LSM tree, HNSW, heap] for [purpose]. Here is the sentence from its documentation that made me think so: [paste].
Tell me if I've read it correctly. Then ask me two questions about what that choice means for me as a user of the product: what will be fast, what will be slow, and what setting I might need to tune.`,
    '对这两个产品，你都能说出一种因为底下的算法而在使用时可以预期的行为。');

  st.checklist.push(['map20', '给定一条用日常语言写的需求，我能说出一个合适的算法、它的代价和一个限制'], ['trieuf', '我能解释 trie 和并查集各自做什么，并各举一个真实用途'],
    ['greedyproof', '我能举出一个听起来合理的贪心规则是错的例子'], ['approx', '我能解释布隆过滤器和向量索引为了换取速度各放弃了什么']);
  st.quiz.push({ id: 'q7', q: '必须在用户输入的同时从 300,000 个商品名里给出建议。用 trie 时，每次按键花多长时间取决于什么？', opts: ['商品的数量', '已输入内容的长度', '最长商品名的长度', '用户的数量'], a: 1, why: 'trie 每输入一个字母走一个节点。词典的大小与此无关。' },
    { id: 'q8', q: '不断有记录到来，说“A 和 B 是同一位客户”。你必须随时回答“X 和 Y 是同一位客户吗？”哪个合适？', opts: ['给记录排序', '并查集', '布隆过滤器', '二分查找'], a: 1, why: '并查集在连接到来时合并组，并以接近常数的时间回答归属问题，不必重新搜索那些连接。' },
    { id: 'q9', q: '布隆过滤器说某个元素“不存在”。你能有多确定？', opts: ['完全确定', '大约 99%', '取决于哈希函数', '完全不能确定'], a: 0, why: '它可能给出错误的“有”，但绝不会给出错误的“没有”。正是这种不对称，让它适合放在一次昂贵的查找前面。' },
    { id: 'q10', q: '代理为一个调度功能提出“总是选眼下看起来最好的选项”。你应该问什么？', opts: ['它快不快', '这条规则是否已被证明对这个问题最优，或者要一个反例', '它是否使用递归', '什么都不用问；贪心总是没问题'], a: 1, why: '贪心法只对规则可被证明为最优的问题才正确。一条看似合理的贪心规则可能不声不响地出错。' });

  [['Trie（前缀树）', '一棵由字符构成的树，其中从根出发的每条路径拼出一个已存的词。查找时间取决于词的长度。', 'algorithms'],
    ['并查集（Union-find）', '一种记录哪些元素在同一组、并以接近常数的时间合并组的结构。', 'algorithms'],
    ['拓扑排序（Topological sort）', '任务的一种排序，其中每个任务都排在它所依赖的一切之后。', 'algorithms'],
    ['最小生成树（Minimum spanning tree）', '把网络中每个元素连起来的最便宜的一组连接。', 'algorithms'],
    ['贪心算法（Greedy algorithm）', '在每一步做出局部最优选择、并且从不回头重新考虑的方法。', 'algorithms'],
    ['回溯（Backtracking）', '一个选择一个选择地构建解，并在违反规则时撤销最近的选择。', 'algorithms'],
    ['编辑距离（Edit distance）', '把一个字符串变成另一个字符串所需的最少单字符编辑次数。', 'algorithms'],
    ['布隆过滤器（Bloom filter）', '一种紧凑的结构，回答“可能存在”或“肯定不存在”。', 'algorithms'],
    ['一致性哈希（Consistent hashing）', '一种把键分配给服务器的方式，使服务器集合变化时只移动很少的键。', 'algorithms'],
    ['Merkle 树（Merkle tree）', '一棵哈希树，它的根概括了整个数据集，因此可以快速发现并定位改动。', 'algorithms'],
    ['向量索引（Vector index）', '一种索引，不必与每个嵌入向量逐一比较就能找出与查询最接近的那些。通常是近似的。', 'algorithms']
  ].forEach(g => { if (!G.some(x => x[0].toLowerCase() === g[0].toLowerCase())) G.push(g); });
  { const K = x => ((x.match(/（([^）]+)）/) || [0, x])[1]).toLowerCase(); G.sort((a, b) => K(a[0]).localeCompare(K(b[0]))); }
})();
