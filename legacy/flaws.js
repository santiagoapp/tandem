// The code of the original site, one copy for every language. Its text is in messages/<language>/legacy-flaws.json;
// __(n) looks a text up by number. Not yet rewritten as components.
/* eslint-disable */
export default function install(window, __) {
  const document = window.document, location = window.location, history = window.history, localStorage = window.localStorage, sessionStorage = window.sessionStorage, addEventListener = (...a) => window.addEventListener(...a);
// "Review the agent's work" exercises, keyed "stopId/lessonId".
// code: array of lines. bad: { lineNumber (1-based): explanation }. The learner clicks lines to find every flaw.
(function () {
  const F = {};

  F['foundations/memory'] = {
    ask: __(0),
    code: [
      'def add_tag(tag, tags=[]):',
      '    tags.append(tag)',
      '    return tags',
      '',
      'first = add_tag("python")',
      'second = add_tag("testing")',
      'print(second)'
    ],
    bad: { 1: __(1) },
    takeaway: __(2)
  };

  F['foundations/tests1'] = {
    ask: __(3),
    code: [
      'def test_total_applies_discount():',
      '    cart = Cart(items_cents=[1000, 2000], discount_percent=10)',
      '    expected = cart.total()',
      '    assert cart.total() == expected'
    ],
    bad: { 3: __(4) },
    also: { 4: 3 },
    takeaway: __(5)
  };

  F['algorithms/bigo'] = {
    ask: __(6),
    code: [
      'def active_users(users, banned_ids):',
      '    result = []',
      '    for user in users:',
      '        if user.id not in banned_ids:',
      '            result.append(user)',
      '    return result'
    ],
    bad: { 4: __(7) },
    takeaway: __(8)
  };

  F['algorithms/search'] = {
    ask: __(9),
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
    bad: { 3: __(10) },
    takeaway: __(11)
  };

  F['building/api'] = {
    ask: __(12),
    code: [
      "app.get('/api/users/:id', requireLogin, async (req, res) => {",
      '  const user = await db.users.findById(req.params.id)',
      "  if (!user) return res.status(404).end()",
      '  res.json(user)',
      '})'
    ],
    bad: {
      2: __(13),
      4: __(14)
    },
    takeaway: __(15)
  };

  F['building/data'] = {
    ask: __(16),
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
      3: __(17),
      4: __(18),
      6: __(19)
    },
    takeaway: __(20)
  };

  F['architecture/failure'] = {
    ask: __(21),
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
      4: __(22),
      6: __(23)
    },
    takeaway: __(24)
  };

  F['quality/testing'] = {
    ask: __(25),
    code: [
      "test('signup sends a welcome email', async () => {",
      '  const sendEmail = jest.fn().mockResolvedValue({ ok: true })',
      '  const signup = jest.fn().mockImplementation(() => sendEmail())',
      "  await signup('ana@example.com')",
      '  expect(sendEmail).toHaveBeenCalled()',
      '})'
    ],
    bad: { 3: __(26) },
    takeaway: __(27)
  };

  F['security/input'] = {
    ask: __(28),
    code: [
      "app.get('/preview', requireLogin, async (req, res) => {",
      '  const response = await fetch(req.query.url)',
      '  const html = await response.text()',
      '  res.send(html)',
      '})'
    ],
    bad: {
      2: __(29),
      4: __(30)
    },
    takeaway: __(31)
  };

  F['security/aicode'] = {
    ask: __(32),
    code: [
      'async function login(email, password) {',
      "  logger.info('login attempt', { email, password })",
      '  const user = await db.users.findOne({ email })',
      '  if (!user || user.passwordHash !== md5(password)) return null',
      "  return jwt.sign({ id: user.id }, 'my-secret-key')",
      '}'
    ],
    bad: {
      2: __(33),
      4: __(34),
      5: __(35)
    },
    takeaway: __(36)
  };

  F['security/supply'] = {
    ask: __(37),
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
      1: __(38),
      8: __(39),
      9: __(40)
    },
    takeaway: __(41)
  };

  F['ai/aisec'] = {
    ask: __(42),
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
      2: __(43),
      4: __(44),
      7: __(45)
    },
    takeaway: __(46)
  };

  F['ai/evals'] = {
    ask: __(47),
    code: [
      'for (const doc of testDocs) {',
      '  const summary = await summarise(doc)',
      "  const score = await llm('Rate this summary from 1 to 10: ' + summary)",
      '  total += Number(score)',
      '}',
      "console.log('quality', total / testDocs.length)"
    ],
    bad: {
      3: __(48),
      6: __(49)
    },
    takeaway: __(50)
  };

  F['product/measure'] = {
    ask: __(51),
    code: [
      'SELECT week,',
      '       SUM(COUNT(DISTINCT user_id)) OVER (ORDER BY week) AS total_users',
      'FROM signups',
      'GROUP BY week',
      'ORDER BY week'
    ],
    bad: {
      2: __(52),
      3: __(53)
    },
    takeaway: __(54)
  };

  F['building/concurrency'] = {
    ask: __(55),
    code: [
      'async function claimCoupon(userId, code) {',
      '  const coupon = await db.coupons.findOne({ code })',
      "  if (!coupon || coupon.claimedBy) throw new Error('not available')",
      '  await db.coupons.update({ code }, { claimedBy: userId })',
      '  return coupon',
      '}'
    ],
    also: { 3: 4 },
    bad: { 4: __(56) },
    takeaway: __(57)
  };

  F['quality/gaming'] = {
    ask: __(58),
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
      4: __(59),
      6: __(60),
      12: __(61)
    },
    takeaway: __(62)
  };

  F['building/frontend'] = {
    ask: __(63),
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
      2: __(64),
      3: __(65),
      9: __(66)
    },
    takeaway: __(67)
  };

  window.PATH_FLAWS = F;
})();

}
