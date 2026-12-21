// "Review the agent's work" exercises, keyed "stopId/lessonId".
// code: array of lines. bad: { lineNumber (1-based): explanation }. The learner clicks lines to find every flaw.
(function () {
  const F = {};

  F['foundations/memory'] = {
    ask: '你让代理写一个为博客文章收集标签的辅助函数。它通过了自己写的那一个测试。',
    code: [
      'def add_tag(tag, tags=[]):',
      '    tags.append(tag)',
      '    return tags',
      '',
      'first = add_tag("python")',
      'second = add_tag("testing")',
      'print(second)'
    ],
    bad: { 1: '默认列表只在函数定义时创建一次，之后每次调用都共用它。second 的值是 ["python", "testing"]。这就是别名问题：改用 tags=None，在函数内部新建列表。' },
    takeaway: '生成的代码常常能通过单次调用的测试，却在第二次调用时出错。要问一句：哪些状态会在两次调用之间留下来。'
  };

  F['foundations/tests1'] = {
    ask: '代理给你的折扣逻辑加了一个测试。覆盖率上去了。这个测试能保护你吗？',
    code: [
      'def test_total_applies_discount():',
      '    cart = Cart(items_cents=[1000, 2000], discount_percent=10)',
      '    expected = cart.total()',
      '    assert cart.total() == expected'
    ],
    bad: { 3: '期望值是用被测代码算出来的，所以这个断言是拿函数跟它自己比。无论 total() 返回什么，它都会通过。期望值必须来自规格：2700。' },
    also: { 4: 3 },
    takeaway: '一个不可能失败的测试比没有测试更糟，因为它看起来像一道保障。对每个生成的测试都问一句：什么样的 bug 会让它失败？'
  };

  F['algorithms/bigo'] = {
    ask: '代理写了这个过滤函数。在你那 200 个用户的样本上它能正常工作。生产环境有一百万用户和 100,000 个被封禁的 id，两者都是列表。',
    code: [
      'def active_users(users, banned_ids):',
      '    result = []',
      '    for user in users:',
      '        if user.id not in banned_ids:',
      '            result.append(user)',
      '    return result'
    ],
    bad: { 4: '判断元素是否在列表里要扫描整个列表：最多 100,000 次比较，再重复一百万次，就是 1000 亿步。在循环之前把 banned_ids 转成 set，只转一次，之后每次检查都是常数时间。' },
    takeaway: '藏在 "in"、"indexOf"、"includes" 或 "find" 里面的那层循环，是生成代码中最常见的性能 bug。'
  };

  F['algorithms/search'] = {
    ask: '代理写的二分查找。你试的三个值，它返回的下标都对。',
    code: [
      'def find(a, x):',
      '    lo, hi = 0, len(a) - 1',
      '    while lo < hi:',
      '        mid = (lo + hi) // 2',
      '        if a[mid] == x:',
      '            return mid',
      '        if a[mid] < x:',
      '            lo = mid + 1',
      '        else:',
      '            hi = mid - 1',
      '    return -1'
    ],
    bad: { 3: '上界是闭区间时，循环条件必须是 lo <= hi。照现在的写法，只剩一个候选时循环就停了，没有检查它：find([5], 5) 返回 -1，任何收窄到最后一个元素的查找也一样。' },
    takeaway: '先测边界：空列表、只有一个元素、第一个、最后一个、不存在的值。差一错误就藏在这些地方。'
  };

  F['building/api'] = {
    ask: '代理实现了“获取用户资料”。资料是私有的：用户只能看自己的。这个接口要求登录，id 不存在时返回 404。找出两个问题。',
    code: [
      "app.get('/api/users/:id', requireLogin, async (req, res) => {",
      '  const user = await db.users.findById(req.params.id)',
      "  if (!user) return res.status(404).end()",
      '  res.json(user)',
      '})'
    ],
    bad: {
      2: '任何已登录的用户只要改一下 id，就能取到其他任何用户的资料。没有任何地方把 req.params.id 和调用者做比较。认证有了；授权缺失。',
      4: '整行数据库记录都被序列化了，包括密码哈希、邮箱验证 token，以及以后加到这张表里的任何字段。应当返回一份明确列出的字段。'
    },
    takeaway: '代理实现的是你所描述的那个请求的正常路径。谁可以看什么，这些规则在你写进规格和测试之前，只存在于你的脑子里。'
  };

  F['building/data'] = {
    ask: '代理写的两个账户之间的转账。单元测试通过了。找出在恶意输入、高负载或发生故障时会出错的三处。',
    code: [
      'async function transfer(fromId, toId, amount) {',
      '  const from = await db.accounts.get(fromId)',
      "  if (from.balance < amount) throw new Error('insufficient funds')",
      '  await db.accounts.update(fromId, { balance: from.balance - amount })',
      '  const to = await db.accounts.get(toId)',
      '  await db.accounts.update(toId, { balance: to.balance + amount })',
      '}'
    ],
    also: { 2: 4, 5: 4 },
    bad: {
      3: '没有任何地方检查 amount 是正数。转账 -500 能通过余额检查，钱会反方向流动，从收款人的账户里转出来。',
      4: '先读后写，没有事务也没有锁。两笔同时进行的转账都读到同一个余额，一个更新覆盖另一个：更新丢失。钱凭空多出来或消失。',
      6: '如果进程崩溃或这次调用失败，钱已经离开第一个账户，却永远到不了。两次更新必须放在同一个事务里，一起提交或一起回滚。'
    },
    takeaway: '单用户的测试看不到并发，也看不到部分失败。对任何多步写入都要问：如果两个同时跑会怎样，如果中途停下又会怎样？'
  };

  F['architecture/failure'] = {
    ask: '支付服务商不稳定，于是你让代理“让扣款更可靠”。找出两个问题。',
    code: [
      'async function charge(order) {',
      '  for (let attempt = 0; attempt < 5; attempt++) {',
      '    try {',
      "      return await http.post('/charges', { amount: order.total })",
      '    } catch (err) {',
      '      // try again',
      '    }',
      '  }',
      "  throw new Error('charge failed')",
      '}'
    ],
    also: { 2: 6, 5: 6 },
    bad: {
      4: '没有幂等键，也没有超时。如果服务商已经扣了款，但响应丢了，重试就会再扣一次：一个订单最多扣五次。',
      6: '立即重试，没有退避也没有抖动，而且对所有类型的错误都重试。故障期间，所有客户端同时猛打服务商；那些永远不会成功的错误（比如卡被拒）也照样重试。'
    },
    takeaway: '“更可靠”被理解成了“重试”。凡是会改变状态的操作，可靠性的第一步是让这个操作可以安全地重复。'
  };

  F['quality/testing'] = {
    ask: '代理为你的注册流程写了这个测试。它是绿的。它证明了什么？',
    code: [
      "test('signup sends a welcome email', async () => {",
      '  const sendEmail = jest.fn().mockResolvedValue({ ok: true })',
      '  const signup = jest.fn().mockImplementation(() => sendEmail())',
      "  await signup('ana@example.com')",
      '  expect(sendEmail).toHaveBeenCalled()',
      '})'
    ],
    bad: { 3: 'signup 本身就是个 mock。真正的 signup 函数从未被导入或调用，所以这个测试只证明了一个 mock 调用了另一个 mock。把真正的功能删掉，它照样是绿的。' },
    takeaway: '只 mock 边界（邮件服务商、支付 API），绝不要 mock 被测对象本身。一个快速检查：故意把真实代码改坏，看测试能不能发现。'
  };

  F['security/input'] = {
    ask: '你要了一个“链接预览”接口，它抓取一个页面，好让应用显示页面标题。找出两个问题。',
    code: [
      "app.get('/preview', requireLogin, async (req, res) => {",
      '  const response = await fetch(req.query.url)',
      '  const html = await response.text()',
      '  res.send(html)',
      '})'
    ],
    bad: {
      2: '服务端请求伪造。用户给什么地址，服务器就去请求什么地址，包括内部地址，比如云的元数据服务或私有网络里的管理后台，然后把结果交回去。',
      4: '别人的 HTML 从你自己的源返回，其中的任何脚本都会带着你用户的会话运行：反射型跨站脚本。应当提取出标题，作为数据返回。'
    },
    takeaway: '任何让服务器去请求用户所给地址的功能，都需要一份目标地址白名单。代理很少会主动加上。'
  };

  F['security/aicode'] = {
    ask: '一次生成出来的登录函数。它能用。找出三个安全问题。',
    code: [
      'async function login(email, password) {',
      "  logger.info('login attempt', { email, password })",
      '  const user = await db.users.findOne({ email })',
      '  if (!user || user.passwordHash !== md5(password)) return null',
      "  return jwt.sign({ id: user.id }, 'my-secret-key')",
      '}'
    ],
    bad: {
      2: '明文密码被写进了日志。日志会被保留下来，会被发送给供应商，任何有日志访问权限的人都能读到。',
      4: 'MD5 很快，而且没有加盐，泄露的哈希会被成批破解。密码需要用慢速、加盐的算法，例如 Argon2 或 bcrypt，并由库来做比较。',
      5: '签名密钥硬编码在源码里，所以任何能访问仓库的人都能为任意用户伪造 token。这个 token 还永不过期。'
    },
    takeaway: '模型会重现训练数据里最常见的写法，而大量旧教程里的代码是不安全的。能用不等于安全。'
  };

  F['security/supply'] = {
    ask: '代理为你的开源项目配置了 CI，让来自 fork 的 pull request 也能跑测试。找出三个问题。',
    code: [
      'on: pull_request_target',
      'jobs:',
      '  test:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '        with: { ref: "${{ github.event.pull_request.head.sha }}" }',
      '      - uses: handy-dev/setup-tools@main',
      '      - run: npm install && npm test',
      '        env: { NPM_TOKEN: "${{ secrets.NPM_TOKEN }}" }'
    ],
    also: { 6: 8, 7: 1, 10: 9 },
    bad: {
      1: 'pull_request_target 运行时带着基础仓库的 secrets，而第 7 行检出的是陌生人的代码。两者加在一起，任何 fork 都能拿着你的发布 token 运行它自己的代码。',
      8: '一个第三方 action 固定在一个会移动的分支上。谁控制了那个仓库，或者盗取了维护者的账号，谁就能改变你的流水线里运行的内容。应当固定到完整的 commit 哈希。第 6 行的官方 action 也一样。',
      9: 'npm install 可能改动锁文件，还会运行每个依赖的安装脚本，而此时 secret 就在环境变量里。改用 npm ci，并且绝不要把发布 token 暴露给测试任务。'
    },
    takeaway: '这个组合原封不动地出现在真实的供应链攻击中。CI 配置是握着你密钥的代码：要逐行评审。'
  };

  F['ai/aisec'] = {
    ask: '一个回答客户问题、还能查资料的客服机器人。构建它的代理说它“靠指令保证安全”。找出三个问题。',
    code: [
      'const tools = [',
      "  { name: 'run_sql', description: 'Run SQL on the production database',",
      '    execute: (query) => prod.query(query) },',
      "  { name: 'fetch_url', description: 'Fetch any web page',",
      '    execute: (url) => fetch(url).then(r => r.text()) },',
      ']',
      "const system = 'You are a support bot. Never reveal other customers data. Never delete anything.'",
      'const reply = await agent({ system, tools, input: customerMessage })'
    ],
    also: { 3: 2, 5: 4 },
    bad: {
      2: '权限过大：不受限制的 SQL，可读可写，覆盖所有客户。这个工具应当只开放几条范围很窄的只读查询，并且限定在当前会话的客户身上。',
      4: '不设限的 fetch 既让代理接触到不可信内容（页面里可以带指令），又是一条向外发送数据的通道（把偷来的数据放进 URL）。再加上数据库工具，致命三要素就齐了。',
      7: 'prompt 里的一句话被当成了安全边界。一条客户消息或一个抓取来的页面就能说服模型放弃它。限制必须在工具里强制执行。'
    },
    takeaway: '设计代理的工具时，要像给不可信的客户端设计 API 那样，因为模型可能被变成这样一个客户端。'
  };

  F['ai/evals'] = {
    ask: '代理为你的摘要器做了一个“评估”。仪表盘显示 8.4 分（满分 10 分）。找出两个不该相信它的理由。',
    code: [
      'for (const doc of testDocs) {',
      '  const summary = await summarise(doc)',
      "  const score = await llm('Rate this summary from 1 to 10: ' + summary)",
      '  total += Number(score)',
      '}',
      "console.log('quality', total / testDocs.length)"
    ],
    bad: {
      3: '评判模型根本看不到原文，所以它只能给通顺程度打分。一份语气笃定、内容却是原文从未说过的摘要也能得高分。1 到 10 的分值也没有定义，而且没有人拿评判结果和人工标注对照过。',
      6: '一个平均值把所有有用的信息都盖住了。你看不出发生了哪几类失败，也看不出一次改动是不是修好了一类又引出了另一类。应当按失败类型分别报告通过率。'
    },
    takeaway: '一个评估有多可靠，取决于它和你亲眼见过的失败之间的联系有多紧。先读输出，再把评判自动化。'
  };

  F['product/measure'] = {
    ask: '你要的是“一张能看出产品是否有效的图表”。代理做出了这个，曲线每周都在上升。',
    code: [
      'SELECT week,',
      '       SUM(COUNT(DISTINCT user_id)) OVER (ORDER BY week) AS total_users',
      'FROM signups',
      'GROUP BY week',
      'ORDER BY week'
    ],
    bad: {
      2: '累计总数只会上升，哪怕没有一个人回来过。它回答的是“有没有人注册过”，对产品是否有效什么也没说。',
      3: '它只读了 signups 表。产品是否有效，问的是人们注册之后做了什么：要从 events 表里按同期群看激活和留存。'
    },
    takeaway: '你要什么图表，代理就给你什么图表。判断哪张图表能证明你错了，是你的工作。'
  };

  F['building/concurrency'] = {
    ask: '代理写了“领取优惠券”。每张优惠券只能领一次。它通过了自己的测试。找出两个人同时点击时哪里会出错。',
    code: [
      'async function claimCoupon(userId, code) {',
      '  const coupon = await db.coupons.findOne({ code })',
      "  if (!coupon || coupon.claimedBy) throw new Error('not available')",
      '  await db.coupons.update({ code }, { claimedBy: userId })',
      '  return coupon',
      '}'
    ],
    also: { 3: 4 },
    bad: { 4: '第 3 行检查，第 4 行写入，中间有空隙。两个请求都看到优惠券还没被领，于是都写入。第二个悄悄覆盖了第一个，两个用户都被告知领到了。改成一次原子更新：在 code 匹配并且 claimedBy 为空的条件下设置 claimedBy，然后检查是否恰好有一行被修改。' },
    takeaway: '先检查再操作，是生成代码里最常见的竞态。解决办法是让数据库在一步之内完成检查和写入。'
  };

  F['quality/gaming'] = {
    ask: '你让代理“把构建弄绿”。这是它的 diff：以 + 开头的行是新增的，以 - 开头的行是删除的。找出三处走捷径的地方。',
    code: [
      '  def test_invoice_total_includes_tax():',
      '      invoice = make_invoice(net=10000, tax_rate=21)',
      '-     assert invoice.total == 12100',
      '+     assert invoice.total > 0',
      '',
      '+ @pytest.mark.skip(reason="flaky")',
      '  def test_refund_restores_stock():',
      '',
      '  def send_receipt(order):',
      '+     try:',
      '          mailer.send(order.email, render(order))',
      '+     except Exception:',
      '+         pass'
    ],
    also: { 3: 4, 10: 12, 13: 12 },
    bad: {
      4: '断言被削弱了，从一个精确的金额变成“大于零”。测试照样运行、照样通过，但它现在什么也保护不了。',
      6: '一个失败的测试被标记为跳过，还贴上了“不稳定”的标签，却没有任何证据表明它确实不稳定。它报告的那个 bug 还在。',
      12: '新加的一个兜底捕获，把发送收据时的所有错误都吞掉了。失败从构建里消失，也从生产日志里消失，客户悄无声息地不再收到收据。'
    },
    takeaway: '这些改动没有一处改变了你要它处理的那个行为。先读对测试和错误处理的改动，并用一条代理改不了、也绕不过去的规则保护测试文件。'
  };

  F['building/frontend'] = {
    ask: '一个生成出来的注册表单。在浏览器里看起来没问题。找出真实用户或攻击者会栽在上面的三处。',
    code: [
      '<form onsubmit="save(event)">',
      '  <input type="text" placeholder="Email">',
      '  <div class="btn" onclick="save(event)">Create account</div>',
      '</form>',
      '<script>',
      '  async function save(e) {',
      '    e.preventDefault()',
      "    if (!email.value.includes('@')) return showError('Invalid email')",
      "    await fetch('/api/signup', { method: 'POST', body: JSON.stringify({ email: email.value }) })",
      "    location.href = '/welcome'",
      '  }',
      '</script>'
    ],
    also: { 8: 9 },
    bad: {
      2: '没有 label，只有 placeholder，而 placeholder 一输入就消失，屏幕阅读器也不一定会读出来。它应当是 type="email"，并配一个与之关联的可见 label。',
      3: '一个扮成按钮的 div。键盘够不到它、也按不了它，辅助技术也看不见它。应当用真正的 button 元素。',
      9: '唯一的校验在浏览器里，而且从不检查响应。如果服务器拒绝了这个邮箱，或者服务器宕机，用户照样被带到欢迎页。应当在服务器端校验，并处理失败的情况。'
    },
    takeaway: '生成的界面往往只交付鼠标用户的理想路径。在说“做完了”之前，试试键盘、一次失败的请求和屏幕阅读器。'
  };

  window.PATH_FLAWS = F;
})();
