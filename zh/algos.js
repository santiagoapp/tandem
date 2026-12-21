// Algorithm and delivery visuals: data-structure lab, sorting, sliding window, grid search,
// Dijkstra, test-first kits that really run, the verified loop, branches, deploy strategies.
(function () {
  const D = window.PATH_DEMOS, flow = window.PATH_FLOW, V = window.PATH_VIS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (id, x, y, label, sub, w) => ({ id, x, y, label, sub, w: w || 124 });
  const e = (from, to, label, extra) => Object.assign({ id: from + '-' + to, from, to, label }, extra || {});
  const s = (title, text, nodes, edges, log, show) => ({ title, text, nodes, edges, log, show });
  const box = (x, y, w, h, t, on, sub) => `<rect class="box${on ? ' on' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + (sub ? -1 : 4)}">${esc(t)}</text>${sub ? `<text class="sub" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + 12}">${esc(sub)}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, on) => `<line class="edge${on ? ' on' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  // plays a list of frames; the last frame is the settled state
  function player(draw, ms) {
    let t = null;
    return { run(frames) { clearInterval(t); let i = 0; draw(frames[0]); if (frames.length < 2) return; t = setInterval(() => { i++; draw(frames[i]); if (i >= frames.length - 1) clearInterval(t); }, ms || 600); }, stop() { clearInterval(t); } };
  }

  // ---- data structure lab ---------------------------------------------------
  D.dsLab = el => {
    const bstFrom = vals => { let r = null; vals.forEach(v => { r = ins(r, v); }); return r; };
    function ins(t, v) { if (!t) return { v, l: null, r: null }; if (v < t.v) t.l = ins(t.l, v); else if (v > t.v) t.r = ins(t.r, v); return t; }
    const S = { arr: [4, 8, 15, 16, 23], stack: [3, 7], queue: [5, 2, 9], list: [12, 7, 30], bst: bstFrom([50, 30, 70, 20, 40, 60]), heap: [2, 5, 3, 9, 8] };
    const T = [
      { id: 'arr', name: '数组', ops: [['read', '按下标读取'], ['insert', '在下标处插入'], ['append', '追加'], ['remove', '删除该下标']], idx: true,
        uses: '用途：几乎无处不在。表格的行、像素、字符串里的字符。按位置读取一步到位；但只要不是插在末尾，后面的元素就都得挪动。', cost: '读取 O(1) · 追加 O(1) · 在中间插入或删除 O(n)' },
      { id: 'stack', name: '栈', ops: [['push', '入栈'], ['pop', '出栈'], ['peek', '查看栈顶']],
        uses: '用途：撤销历史、后退按钮、每个运行中程序的调用栈、检查括号是否配对。后进先出。', cost: '入栈 O(1) · 出栈 O(1) · 查看栈顶 O(1)' },
      { id: 'queue', name: '队列', ops: [['enq', '入队'], ['deq', '出队']],
        uses: '用途：后台任务、打印队列、等待服务器处理的请求、广度优先搜索。先进先出，所以谁都不会永远等下去。', cost: '入队 O(1) · 出队 O(1)' },
      { id: 'list', name: '链表', ops: [['addh', '加到表头'], ['find', '查找值'], ['del', '删除值']],
        uses: '用途：队列和 LRU 缓存的内部实现，以及任何需要频繁在两端插入和删除的地方。每个节点只知道下一个节点，所以没法直接跳到第 5 个位置。', cost: '加到表头 O(1) · 查找 O(n) · 找到后删除 O(1)' },
      { id: 'bst', name: '搜索树', ops: [['tins', '插入'], ['tfind', '查找'], ['walk', '中序遍历'], ['stick', '依次插入 1 到 5'], ['bal', '重置']],
        uses: '用途：数据库索引（以 B 树的形式）、有序映射、自动补全。小的往左，大的往右，所以每比较一次就排除掉半棵树，前提是这棵树一直保持枝繁叶茂。', cost: '平衡时查找、插入 O(log n) · 退化成一根棍子时 O(n)' },
      { id: 'heap', name: '堆', ops: [['hins', '插入'], ['hpop', '取出最小值']],
        uses: '用途：优先队列、调度器、“一百万个里的前 10 名”、Dijkstra 最短路径。最小的元素永远在顶上，而整棵树就存放在一个普通数组里。', cost: '查看最小值 O(1) · 插入 O(log n) · 取出最小值 O(log n)' }
    ];
    let tab = 0;
    el.innerHTML = `<div class="hd">数据结构实验台</div><div class="ctl seg">${T.map((t, k) => `<button class="btn" data-tab="${k}">${t.name}</button>`).join('')}</div>
      <div class="scroll"><svg class="dg" viewBox="0 0 720 236" role="img" aria-label="所选数据结构的示意图"></svg></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>值 <input type="number" data-v value="42" style="width:76px"></label><label data-il>下标 <input type="number" data-i value="1" min="0" style="width:60px"></label><span data-ops class="ctl"></span></div>
      <p class="uses"></p>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    const copy = o => JSON.parse(JSON.stringify(o));
    const R = {
      arr(a, h) { let o = ''; for (let i = 0; i < 8; i++) { const x = 44 + i * 80; o += a[i] === undefined || a[i] === null ? `<rect class="frame" x="${x}" y="80" width="70" height="50" rx="7"/>` : box(x, 80, 70, 50, a[i], h.on && h.on.includes(i)); o += `<text class="sub" text-anchor="middle" x="${x + 35}" y="150">[${i}]</text>`; } return o + `<text class="sub" x="44" y="66">一整块内存，8 个槽位</text>`; },
      stack(a, h) { let o = `<text class="sub" text-anchor="middle" x="360" y="228">栈底</text>`; a.forEach((v, i) => { o += box(300, 180 - i * 34, 120, 30, v, h.on && h.on.includes(i)); }); if (a.length) o += `<text class="sub" x="432" y="${200 - (a.length - 1) * 34}">← 栈顶：唯一能碰的元素</text>`; return o; },
      queue(a, h) { let o = ''; a.forEach((v, i) => { o += box(60 + i * 78, 90, 70, 50, v, h.on && h.on.includes(i)); }); if (a.length) o += `<text class="sub" text-anchor="middle" x="95" y="160">队首：下一个离开</text><text class="sub" text-anchor="middle" x="${95 + (a.length - 1) * 78}" y="78">队尾：从这里加入</text>`; return o + `<defs><marker id="qa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs><line class="edge" x1="690" y1="115" x2="${70 + a.length * 78}" y2="115" marker-end="url(#qa)"/>`; },
      list(a, h) { let o = `<defs><marker id="la" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs><text class="sub" x="30" y="78">表头</text>`; a.forEach((v, i) => { const x = 30 + i * 112; o += box(x, 90, 72, 46, v, h.on && h.on.includes(i), 'next →'); o += `<line class="edge" x1="${x + 72}" y1="113" x2="${x + 105}" y2="113" marker-end="url(#la)"/>`; }); return o + `<text class="sub" x="${36 + a.length * 112}" y="117">null</text>`; },
      bst(t, h) { let o = '', k = ''; (function go(nd, lo, hi, d, px, py) { if (!nd) return; const x = (lo + hi) / 2, y = 22 + d * 46; if (px !== null) k += ln(px, py + 13, x, y - 13, h.on && h.on.includes(nd.v)); o += box(x - 22, y - 14, 44, 28, nd.v, h.on && h.on.includes(nd.v)); go(nd.l, lo, x, d + 1, x, y); go(nd.r, x, hi, d + 1, x, y); })(t, 10, 710, 0, null, null); return k + o; },
      heap(a, h) { let o = '', k = ''; const pos = i => { const d = Math.floor(Math.log2(i + 1)), c = i - (2 ** d - 1), wd = 480 / 2 ** d; return [120 + wd * (c + 0.5), 24 + d * 48]; };
        a.forEach((v, i) => { const [x, y] = pos(i); if (i) { const [px, py] = pos((i - 1) >> 1); k += ln(px, py + 13, x, y - 13, false); } o += box(x - 22, y - 14, 44, 28, v, h.on && h.on.includes(i)); });
        a.forEach((v, i) => { o += box(150 + i * 60, 184, 54, 30, v, h.on && h.on.includes(i)); o += `<text class="sub" text-anchor="middle" x="${177 + i * 60}" y="230">${i}</text>`; });
        return k + o + `<text class="sub" x="150" y="174">同一个堆，按数组存放</text>`; }
    };
    const P = player(f => { svg.innerHTML = R[T[tab].id](f.s, f.h || {}); cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; }, 650);
    const fr = (st, on, t, m) => ({ s: copy(st), h: { on }, t, m });
    function depth(t) { return t ? 1 + Math.max(depth(t.l), depth(t.r)) : 0; }
    function act(op) {
      const v = +el.querySelector('[data-v]').value || 0, ix = Math.max(0, +el.querySelector('[data-i]').value || 0), F = [];
      const a = S.arr, st = S.stack, q = S.queue, L = S.list, h = S.heap;
      if (op === 'read') { if (ix >= a.length) F.push(fr(a, [], '这里没有元素', `下标 ${ix} 已经越过末尾。在大多数语言里这是一个错误，在 C 里则是一个安全漏洞。`)); else F.push(fr(a, [ix], `arr[${ix}] 是 ${a[ix]}`, '计算机直接跳到 起始地址 + 下标 × 元素大小。只要一步，不管数组里有 5 个元素还是 500 万个。这就是 O(1)。')); }
      if (op === 'append') { if (a.length >= 8) F.push(fr(a, [], '满了', '真实的数组这时会分配一块更大的内存，再把所有元素复制过去，所以说追加“通常”是 O(1)。')); else { a.push(v); F.push(fr(a, [a.length - 1], `已追加 ${v}`, '末尾是空的，所以什么都不用挪。O(1)。')); } }
      if (op === 'insert') { if (a.length >= 8) F.push(fr(a, [], '满了', '没有空槽位了。先删掉一个。')); else { const at = Math.min(ix, a.length); a.push(null); for (let j = a.length - 1; j > at; j--) { a[j] = a[j - 1]; a[j - 1] = null; F.push(fr(a, [j], `腾位置：移到 [${j}]`, '空位后面的所有元素都向右挪一格，一次挪一个。')); } a[at] = v; F.push(fr(a, [at], `挪动 ${a.length - 1 - at} 次后，把 ${v} 插入到 [${at}]`, '在一百万个元素的最前面插入，就要挪动一百万个元素。这就是 O(n)，也是为什么“在循环里往位置 0 插入”是一个经典的性能 bug。')); } }
      if (op === 'remove') { if (ix >= a.length) F.push(fr(a, [], '这里没有元素', '下标越界。')); else { const moves = a.length - 1 - ix; a[ix] = null; F.push(fr(a, [ix], `已删除 [${ix}]`, '这里留下了一个空洞。')); for (let j = ix; j < a.length - 1; j++) { a[j] = a[j + 1]; a[j + 1] = null; F.push(fr(a, [j], `填上空位：移到 [${j}]`, '')); } a.pop(); F.push(fr(a, [], `挪动 ${moves} 次后完成`, '从末尾删除不花代价。从最前面删除则要挪动所有元素。O(n)。')); } }
      if (op === 'push') { if (st.length >= 6) F.push(fr(st, [], '栈溢出（Stack overflow）', '真实的调用栈也有上限。失控的递归会撞上它，那个著名的错误就是这么得名的。')); else { st.push(v); F.push(fr(st, [st.length - 1], `已入栈 ${v}`, '新元素总是放在最上面。O(1)。')); } }
      if (op === 'pop') { if (!st.length) F.push(fr(st, [], '空了', '对空栈出栈是一个错误。好的代码会先检查。')); else { F.push(fr(st, [st.length - 1], `出栈取走 ${st[st.length - 1]}`, '只有栈顶能离开：后进先出。')); st.pop(); F.push(fr(st, [], '已出栈', '撤销就是这么实现的：每个操作都入栈，Ctrl+Z 把最新的那个出栈。')); } }
      if (op === 'peek') F.push(fr(st, st.length ? [st.length - 1] : [], st.length ? `栈顶是 ${st[st.length - 1]}` : '空了', '查看栈顶只看不取。'));
      if (op === 'enq') { if (q.length >= 8) F.push(fr(q, [], '队列满了', '有界队列会反过来顶住生产任务的一方。这是一项特性，叫做背压（backpressure）。')); else { q.push(v); F.push(fr(q, [q.length - 1], `${v} 排到队尾`, 'O(1)。它会等着轮到自己。')); } }
      if (op === 'deq') { if (!q.length) F.push(fr(q, [], '空了', '工作进程向空队列要任务时，只会等着。')); else { F.push(fr(q, [0], `轮到 ${q[0]}`, '等得最久的先走：先进先出。')); q.shift(); F.push(fr(q, [], '已出队', '后面的都往前挪一位。任务队列整天都在做这件事：Web 请求把任务入队，工作进程把任务出队。')); } }
      if (op === 'addh') { if (L.length >= 6) F.push(fr(L, [], '这块屏幕放不下更多节点了', '先删掉一个。')); else { L.unshift(v); F.push(fr(L, [0], `${v} 成为新的表头`, '新建一个节点，让它指向原来的表头，再把表头标签移过来。只改两个指针，不用挪动任何元素。O(1)。和在数组最前面插入比一比。')); } }
      if (op === 'find' || op === 'del') { let hit = -1; for (let i = 0; i < L.length; i++) { F.push(fr(L, [i], `${L[i]} 等于 ${v} 吗？`, i === 0 ? '链表没有下标。只能从表头出发，顺着箭头走。' : '顺着箭头走到下一个节点。')); if (L[i] === v) { hit = i; break; } }
        if (hit < 0) F.push(fr(L, [], `${v} 不在链表里`, `把 ${L.length} 个节点全部查过才能确定。O(n)。`)); else if (op === 'find') F.push(fr(L, [hit], `走了 ${hit + 1} 步${hit ? '' : ''}后找到`, '最坏情况下要走完整个链表。O(n)。')); else { L.splice(hit, 1); F.push(fr(L, [], `已摘除 ${v}`, '删除只改一个指针：前一个节点现在直接指向它后面。费劲的是把它找出来。')); } }
      if (op === 'tins' || op === 'tfind') { const path = []; let t = S.bst, found = false; while (t) { path.push(t.v); if (v === t.v) { found = true; break; } F.push(fr(S.bst, path.slice(), `${v} ${v < t.v ? '<' : '>'} ${t.v}：往${v < t.v ? '左' : '右'}走`, '比较一次，剩下的就排除掉一半。')); t = v < t.v ? t.l : t.r; }
        if (op === 'tfind') F.push(fr(S.bst, found ? path : [], found ? `用了 ${path.length} 步${path.length > 1 ? '' : ''}找到 ${v}` : `${v} 不在树里`, `这棵树的层数是 ${depth(S.bst)}。任何一次查找最多只需要比较这么多次。`));
        else if (found) F.push(fr(S.bst, path, `${v} 已经在树里了`, '当作集合使用的搜索树会忽略重复值。'));
        else if (path.length >= 5) F.push(fr(S.bst, path, '这条分支已经有五层深', '看看它的形状。如果它已经变成一根棍子，每次查找都要把整根走完。按“重置”，再换一种打乱的顺序插入。'));
        else { S.bst = ins(S.bst, v); F.push(fr(S.bst, path.concat(v), `${v} 作为新叶子插入`, `比较了 ${path.length} 次${path.length === 1 ? '' : ''}。`)); } }
      if (op === 'walk') { const seen = []; (function go(t) { if (!t) return; go(t.l); seen.push(t.v); F.push(fr(S.bst, seen.slice(), '先左子树，再节点本身，再右子树', '目前已访问：' + seen.join(', ') + '。中序遍历不花额外代价，就能按从小到大的顺序读出搜索树。')); go(t.r); })(S.bst); }
      if (op === 'stick') { S.bst = null; [1, 2, 3, 4, 5].forEach(x => { S.bst = ins(S.bst, x); F.push(fr(S.bst, [x], `插入 ${x}`, '每个新值都比之前所有的值大，所以总是往右走。')); }); F.push(fr(S.bst, [], '是一根棍子，不是一棵树', '有序的输入会把普通搜索树变成一条链表：所有操作都是 O(n)。数据库和标准库使用自平衡树（B 树、红黑树），所以不会出现这种情况。这些树你拿来用就行，不用自己写。')); }
      if (op === 'bal') { S.bst = bstFrom([50, 30, 70, 20, 40, 60]); F.push(fr(S.bst, [], '重新平衡了', '六个值，三层。')); }
      if (op === 'hins') { if (h.length >= 7) F.push(fr(h, [], '这块屏幕放七个就够了', '先把最小值取出来。')); else { h.push(v); let i = h.length - 1; F.push(fr(h, [i], `${v} 放进下一个空槽位`, '最底下一行、最靠左的空位：这样树始终排得紧凑，它才能存放在数组里。')); while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; F.push(fr(h, [i, p], `${h[i]} 比它的父节点 ${h[p]} 小：交换`, '这叫“上浮”（sift up）。槽位 i 的父节点是槽位 (i − 1) ÷ 2，向下取整。')); [h[p], h[i]] = [h[i], h[p]]; i = p; } F.push(fr(h, [i], '堆的规则恢复了', '每个父节点都比它的子节点小。每层最多交换一次：O(log n)。')); } }
      if (op === 'hpop') { if (!h.length) F.push(fr(h, [], '空了', '')); else { const top = h[0]; F.push(fr(h, [0], `最小值是 ${top}，永远在堆顶`, '读取它是 O(1)。')); const last = h.pop(); if (h.length) { h[0] = last; F.push(fr(h, [0], `把最后一个元素（${last}）移到堆顶`, '形状仍然紧凑，但顺序现在不对了。')); let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; F.push(fr(h, [i, m], `${h[i]} 比子节点 ${h[m]} 大：和较小的子节点交换`, '这叫“下沉”（sift down）。')); [h[m], h[i]] = [h[i], h[m]]; i = m; } } F.push(fr(h, [], `取出了 ${top}。堆的规则恢复了`, '反复取出最小值，元素就按顺序出来了。这就是堆排序，调度器也是靠它随时知道下一个该运行什么。')); } }
      if (F.length) P.run(F);
    }
    function show() {
      const t = T[tab];
      el.querySelectorAll('[data-tab]').forEach((b, k) => b.setAttribute('aria-pressed', k === tab));
      el.querySelector('[data-ops]').innerHTML = t.ops.map(o => `<button class="btn" data-op="${o[0]}">${o[1]}</button>`).join('');
      el.querySelector('[data-il]').style.display = t.idx ? '' : 'none';
      el.querySelector('.uses').innerHTML = `${esc(t.uses)}<br><span class="mono">${esc(t.cost)}</span>`;
      P.run([{ s: copy(S[t.id]), h: {}, t: t.name, m: '输入一个值，再点一个操作。看看有多少东西需要挪动。' }]);
    }
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.tab) { tab = +b.dataset.tab; show(); } else if (b.dataset.op) act(b.dataset.op); });
    show();
    return () => P.stop();
  };

  // ---- sorting ----------------------------------------------------------------
  D.sortViz = el => {
    const N = 16, ALG = {
      bubble: ['冒泡排序', '比较相邻两项，顺序不对就交换，如此反复。O(n²)。生产环境里没人用它；放在这里是因为它最容易看懂，也最适合拿来和其他算法做对比。'],
      insertion: ['插入排序', '取出下一项，向左滑到合适的位置，就像整理手里的扑克牌。一般情况是 O(n²)，但在几乎有序的数据上接近线性，所以真实的库在处理小片段时会切换到它。'],
      merge: ['归并排序', '对半拆开，分别排好两半，再把两段有序的结果合并。始终是 O(n log n)，而且稳定（相等的元素保持原有顺序）。Python、Java 和 JavaScript 里给数组排序的就是它的变体。'],
      quick: ['快速排序', '选一个基准（pivot），把较小的元素移到左边、较大的移到右边，再对两边重复。平均 O(n log n)，原地进行，实际运行非常快。在有序输入上选到坏的基准，会退化到 O(n²)。']
    };
    let alg = 'bubble', base = [], frames = [], i = 0, timer = null;
    const shuffle = kind => { base = Array.from({ length: N }, (_, k) => k + 1); if (kind === 'rev') base.reverse(); else if (kind === 'near') { [base[3], base[4]] = [base[4], base[3]]; [base[10], base[12]] = [base[12], base[10]]; } else for (let k = N - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [base[k], base[j]] = [base[j], base[k]]; } };
    function build() {
      const a = base.slice(); let c = 0, w = 0; frames = [];
      const f = (cmp, extra, note) => frames.push(Object.assign({ a: a.slice(), cmp: cmp || [], c, w, note }, extra || {}));
      f([], {}, '尚未排序。');
      if (alg === 'bubble') for (let end = N - 1; end > 0; end--) { let sw = false; for (let j = 0; j < end; j++) { c++; if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; w += 2; sw = true; } f([j, j + 1], { done: end + 1 }, '未排序部分中最大的柱子冒泡到右边。'); } if (!sw) break; }
      if (alg === 'insertion') for (let k = 1; k < N; k++) { let j = k; while (j > 0) { c++; if (a[j - 1] <= a[j]) { f([j - 1, j], { range: [0, k] }, '已经到位：停止滑动。'); break; } [a[j - 1], a[j]] = [a[j], a[j - 1]]; w += 2; f([j - 1, j], { range: [0, k] }, '向左滑，直到左边的柱子比它小。'); j--; } }
      if (alg === 'merge') (function ms(lo, hi) { if (hi - lo < 1) return; const mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi); const L = a.slice(lo, mid + 1), R = a.slice(mid + 1, hi + 1); let x = 0, y = 0, k = lo; while (x < L.length || y < R.length) { if (y >= R.length || (x < L.length && (c++, L[x] <= R[y]))) a[k] = L[x++]; else a[k] = R[y++]; w++; f([k], { range: [lo, hi] }, `把两段有序序列合并到位置 ${lo} 到 ${hi}。`); k++; } })(0, N - 1);
      if (alg === 'quick') (function qs(lo, hi) { if (lo >= hi) return; const p = a[hi]; let m = lo; for (let j = lo; j < hi; j++) { c++; if (a[j] < p) { [a[m], a[j]] = [a[j], a[m]]; w += 2; m++; } f([j, m], { range: [lo, hi], pivot: hi }, `基准是这一段的最后一根柱子。较小的柱子被移到它左边。`); } [a[m], a[hi]] = [a[hi], a[m]]; w += 2; f([m], { range: [lo, hi], pivot: m }, '基准落到它的最终位置。'); qs(lo, m - 1); qs(m + 1, hi); })(0, N - 1);
      f([], { done: 0, all: true }, '已排好序。'); i = 0;
    }
    el.innerHTML = `<div class="hd">排序，一根柱子一根柱子地看</div><div class="ctl seg">${Object.keys(ALG).map(k => `<button class="btn" data-alg="${k}">${ALG[k][0]}</button>`).join('')}</div>
      <div class="scroll"><svg class="dg" viewBox="0 0 720 220" role="img" aria-label="正在排序的柱子"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">单步</button><button class="btn" data-a="play">播放</button>
      <button class="btn" data-in="rand">打乱</button><button class="btn" data-in="near">几乎有序</button><button class="btn" data-in="rev">逆序</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() {
      const f = frames[i]; let o = '';
      if (f.range) o += `<rect class="frame" x="${28 + f.range[0] * 42}" y="6" width="${(f.range[1] - f.range[0] + 1) * 42 - 4}" height="206" rx="8"/>`;
      f.a.forEach((v, k) => { const h = 12 + v * 11, cls = f.all || (f.done && k >= f.done) ? 'bar ok' : f.pivot === k ? 'bar pv' : f.cmp.includes(k) ? 'bar cmp' : 'bar'; o += `<rect class="${cls}" x="${32 + k * 42}" y="${206 - h}" width="30" height="${h}" rx="4"/><text class="sub" text-anchor="middle" x="${47 + k * 42}" y="${200 - h}">${v}</text>`; });
      svg.innerHTML = o;
      cap.innerHTML = `<b>${ALG[alg][0]}: ${esc(f.note)}</b>${ALG[alg][1]}`;
      out.textContent = `第 ${i} / ${frames.length - 1} 步 · 比较 ${f.c} 次 · 写入 ${f.w} 次`;
      el.querySelectorAll('[data-alg]').forEach(b => b.setAttribute('aria-pressed', b.dataset.alg === alg));
    }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.alg) { stop(); alg = b.dataset.alg; build(); }
      if (b.dataset.in) { stop(); shuffle(b.dataset.in); build(); }
      if (b.dataset.a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (b.dataset.a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (b.dataset.a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; b.textContent = '暂停'; timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 110); }
      draw(); });
    shuffle('rand'); build(); draw();
    return stop;
  };

  // ---- sliding window ---------------------------------------------------------
  D.slideWin = el => {
    let str = 'pwwkewabc', frames = [], i = 0, timer = null;
    function build() { frames = []; let l = 0, best = [0, 0]; const seen = new Set();
      frames.push({ l: 0, r: -1, best, note: '找出没有重复字符的最长一段。', why: '慢的做法是把每一段都检查一遍：一共 O(n²) 段。而窗口对每个字符最多访问两次。' });
      for (let r = 0; r < str.length; r++) { while (seen.has(str[r])) { frames.push({ l, r, best, clash: r, note: `“${str[r]}”已经在窗口里了`, why: '从左边收缩，直到重复的字符被移出。右边界从不后退。' }); seen.delete(str[l]); l++; }
        seen.add(str[r]); if (r - l + 1 > best[1] - best[0]) best = [l, r + 1]; frames.push({ l, r, best, note: `收下“${str[r]}”。窗口是“${str.slice(l, r + 1)}”`, why: `目前最长：“${str.slice(best[0], best[1])}”（${best[1] - best[0]}）。` }); }
      frames.push({ l: best[0], r: best[1] - 1, best, end: true, note: `答案：“${str.slice(best[0], best[1])}”，长度 ${best[1] - best[0]}`, why: '只扫一遍。同样的思路可以解决“日志里最繁忙的 5 分钟”、最近一分钟内的限流，以及图表上的移动平均。' }); i = 0; }
    el.innerHTML = `<div class="hd">滑动窗口</div><div class="scroll"><svg class="dg" viewBox="0 0 720 130" role="img" aria-label="一个在字符串上滑动的窗口"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>你的文本 <input type="text" data-s value="${str}" maxlength="14" style="width:170px"></label><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">单步</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { const f = frames[i]; let o = ''; const x0 = 360 - str.length * 24;
      [...str].forEach((c, k) => { o += box(x0 + k * 48, 44, 42, 42, c, k >= f.l && k <= f.r) + `<text class="sub" text-anchor="middle" x="${x0 + k * 48 + 21}" y="104">${k}</text>`; });
      if (f.r >= f.l) o += `<rect class="win" x="${x0 + f.l * 48 - 5}" y="36" width="${(f.r - f.l + 1) * 48 + 4}" height="58" rx="10"/><text class="sub" text-anchor="middle" x="${x0 + f.l * 48 + 21}" y="26">左</text><text class="sub" text-anchor="middle" x="${x0 + f.r * 48 + 21}" y="${f.r === f.l ? 122 : 26}">右</text>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.note)}</b>${esc(f.why)}`; out.textContent = `${i} / ${frames.length - 1}`; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; ev.target.textContent = '暂停'; timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 800); }
      draw(); });
    el.querySelector('[data-s]').addEventListener('input', ev => { stop(); str = (ev.target.value || 'a').slice(0, 14); build(); draw(); });
    build(); draw(); return stop;
  };

  // ---- grid search --------------------------------------------------------------
  D.gridPath = el => {
    const W = 18, H = 9, C = 38, A = 4 * W + 1, B = 4 * W + 16; let walls = new Set(), timer = null;
    const preset = () => { walls = new Set(); for (let y = 1; y < 8; y++) if (y !== 6) walls.add(y * W + 6); for (let y = 0; y < 7; y++) if (y !== 2) walls.add(y * W + 11); };
    el.innerHTML = `<div class="hd">找一条路线：广度优先对比深度优先</div><div class="scroll"><svg class="dg grid" viewBox="0 0 ${W * C + 4} ${H * C + 4}" role="img" aria-label="一个有墙、有起点和终点的网格"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn primary" data-a="bfs">运行广度优先</button><button class="btn" data-a="dfs">运行深度优先</button><button class="btn" data-a="clear">清除墙</button><button class="btn" data-a="reset">重置墙</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    let cells = [];
    function base() { let o = ''; for (let k = 0; k < W * H; k++) o += `<rect data-c="${k}" class="gc${walls.has(k) ? ' wall' : ''}${k === A ? ' a' : ''}${k === B ? ' b' : ''}" x="${2 + (k % W) * C}" y="${2 + Math.floor(k / W) * C}" width="${C - 2}" height="${C - 2}" rx="5"/>`;
      o += `<text text-anchor="middle" x="${2 + (A % W) * C + 18}" y="${2 + 4 * C + 23}">A</text><text text-anchor="middle" x="${2 + (B % W) * C + 18}" y="${2 + 4 * C + 23}">B</text>`; svg.innerHTML = o; cells = [...svg.querySelectorAll('rect')]; }
    const nb = k => { const x = k % W, y = Math.floor(k / W), r = []; if (x < W - 1) r.push(k + 1); if (y < H - 1) r.push(k + W); if (x > 0) r.push(k - 1); if (y > 0) r.push(k - W); return r.filter(q => !walls.has(q)); };
    function run(kind) { clearInterval(timer); base(); const prev = new Map([[A, -1]]), order = [], bag = [A]; let found = false;
      while (bag.length) { const cur = kind === 'bfs' ? bag.shift() : bag.pop(); if (kind === 'dfs') { if (order.includes(cur)) continue; } order.push(cur); if (cur === B) { found = true; break; }
        for (const q of nb(cur)) { if (kind === 'bfs') { if (!prev.has(q)) { prev.set(q, cur); bag.push(q); } } else if (!order.includes(q)) { prev.set(q, cur); bag.push(q); } } }
      const path = []; if (found) for (let k = B; k !== -1; k = prev.get(k)) path.unshift(k);
      let t = 0; cap.innerHTML = kind === 'bfs' ? '<b>广度优先：用队列</b>它先探索所有一步能到的格子，然后两步、三步，像水波一样扩散。它第一次碰到 B 的时候，就不可能存在更短的路线。' : '<b>深度优先：用栈</b>它沿着一条通道一直走到头，走不通才退回来。它用很少的内存就能找到<em>一条</em>路线，但完全不知道这条路线短不短。';
      timer = setInterval(() => { for (let z = 0; z < 3 && t < order.length; z++, t++) { const k = order[t]; if (k !== A && k !== B) cells[k].setAttribute('class', 'gc seen'); }
        out.textContent = `已探索 ${Math.min(t, order.length)} 格`;
        if (t >= order.length) { clearInterval(timer); path.forEach(k => { if (k !== A && k !== B) cells[k].setAttribute('class', 'gc path'); }); out.textContent = found ? `已探索 ${order.length} 格 · 路线长 ${path.length - 1} 步` : '没有路线：B 被墙围住了'; } }, 40); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a, c = ev.target.dataset && ev.target.dataset.c;
      if (c !== undefined) { const k = +c; if (k === A || k === B) return; clearInterval(timer); walls.has(k) ? walls.delete(k) : walls.add(k); base(); out.textContent = ''; return; }
      if (a === 'bfs' || a === 'dfs') run(a); if (a === 'clear') { clearInterval(timer); walls = new Set(); base(); } if (a === 'reset') { clearInterval(timer); preset(); base(); } });
    preset(); base(); cap.innerHTML = '<b>点击格子来砌墙或拆墙</b>然后在同一个迷宫上运行两种搜索，比较路线长度和各自探索了多少格。地图、游戏角色、网络数据包和“谁和我隔着三层关系”，都是这个问题。';
    return () => clearInterval(timer);
  };

  // ---- Dijkstra ---------------------------------------------------------------
  D.dijkstra = el => {
    const P = { A: [60, 120], B: [220, 40], C: [220, 200], D: [420, 40], E: [420, 200], F: [600, 120] };
    const E = [['A', 'B', 4], ['A', 'C', 2], ['C', 'B', 1], ['B', 'D', 5], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]];
    const frames = []; (function () { const dist = { A: 0 }, prev = {}, done = [], pq = [['A', 0]];
      const f = (cur, edge, t, m) => frames.push({ cur, edge, dist: Object.assign({}, dist), prev: Object.assign({}, prev), done: done.slice(), pq: pq.map(x => x.slice()), t, m });
      f(null, null, '从 A 到 F 的最低代价路线', '每条路都有代价：分钟、钱、延迟。广度优先数的是跳数，所以它会选 A-B-D-F（三跳，代价 15）。Dijkstra 维护一个优先队列，按到达各个地点的已知最低代价排序。');
      while (pq.length) { pq.sort((a, b) => a[1] - b[1]); const [u, d] = pq.shift(); if (done.includes(u)) continue; done.push(u);
        f(u, null, `取出代价最低的未完成地点：${u}（代价 ${d}）`, `之后不可能有更便宜的走法到达 ${u}，因为其他候选的代价都已经不比它低。所以 ${u} 的结果就定下来了。`);
        if (u === 'F') break;
        E.forEach(([a, b, w]) => { const v = a === u ? b : b === u ? a : null; if (!v || done.includes(v)) return; const nd = d + w;
          if (dist[v] === undefined || nd < dist[v]) { const old = dist[v]; dist[v] = nd; prev[v] = u; pq.push([v, nd]); f(u, [a, b], `${u} → ${v} 的代价是 ${d} + ${w} = ${nd}`, old === undefined ? `这是第一条已知能到 ${v} 的路。把它放进队列。` : `比原来的 ${old} 更好。更新它。这一步叫做对边做松弛（relax）。`); }
          else f(u, [a, b], `${u} → ${v} 的代价会是 ${nd}`, `我们已经能用 ${dist[v]} 到达 ${v}。忽略。`); }); }
      const path = []; for (let k = 'F'; k; k = prev[k]) path.unshift(k);
      frames.push({ cur: 'F', path, dist: Object.assign({}, dist), prev, done, pq: [], t: `最低代价路线：${path.join(' → ')}，代价 ${dist.F}`, m: '五跳，却比三跳的路线便宜。地图、网络路由，以及一切要问“从这里到那里怎么走最便宜”的地方都在用它。它要求代价永远不为负，队列要用堆来实现：O((V + E) log V)。' }); })();
    let i = 0, timer = null;
    el.innerHTML = `<div class="hd">Dijkstra 最短路径</div><div class="scroll"><svg class="dg" viewBox="0 0 680 240" role="img" aria-label="一张有六个地点的带权图"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="scroll"><table class="dtab"></table></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一步</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), tab = el.querySelector('table'), out = el.querySelector('output');
    function draw() { const f = frames[i]; let o = '';
      E.forEach(([a, b, w]) => { const on = (f.edge && f.edge[0] === a && f.edge[1] === b) || (f.path && Math.abs(f.path.indexOf(a) - f.path.indexOf(b)) === 1 && f.path.includes(a) && f.path.includes(b)); o += ln(P[a][0], P[a][1], P[b][0], P[b][1], on) + `<text class="elabel${on ? ' on' : ''}" text-anchor="middle" x="${(P[a][0] + P[b][0]) / 2 + (P[a][0] === P[b][0] ? 12 : 0)}" y="${(P[a][1] + P[b][1]) / 2 - 7}">${w}</text>`; });
      Object.keys(P).forEach(k => { o += box(P[k][0] - 24, P[k][1] - 20, 48, 40, k, k === f.cur || (f.path && f.path.includes(k)), f.dist[k] === undefined ? '∞' : String(f.dist[k])); });
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.t)}</b>${esc(f.m)}`;
      tab.innerHTML = `<tr><th>地点</th>${Object.keys(P).map(k => `<th>${k}</th>`).join('')}<th>队列，代价低的在前</th></tr><tr><td>已知最低代价</td>${Object.keys(P).map(k => `<td class="${f.done.includes(k) ? 'fin' : ''}">${f.dist[k] === undefined ? '∞' : f.dist[k]}${f.done.includes(k) ? ' ✓' : ''}</td>`).join('')}<td class="mono">${f.pq.slice().sort((a, b) => a[1] - b[1]).map(x => x[0] + ':' + x[1]).join('  ') || '—'}</td></tr>`;
      out.textContent = `${i + 1} / ${frames.length}`; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(frames.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= frames.length - 1) i = 0; ev.target.textContent = '暂停'; timer = setInterval(() => { if (i >= frames.length - 1) { stop(); return; } i++; draw(); }, 1800); }
      draw(); });
    draw(); return stop;
  };

  // ---- test-first kits: the tests really run, in this page ------------------
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const K = window.PATH_KITS = {
    bsearch: { name: '二分查找', uses: [['数据库索引', '大约 30 步就能从十亿行里找到一行'], ['git bisect', '找出是哪个 commit 弄坏了构建'], ['自动补全和词典', '第一个以“pre”开头的单词'], ['任何“是/否”的分界点', '服务器还能接受的最大上传大小']],
      prompt: 'Implement binarySearch(sortedArray, target) in JavaScript. Return the index of target, or -1 if it is absent. The array is sorted ascending and may be empty.\n\nBefore writing the function, write the tests: empty array, one element (present and absent), target at the first and last index, target smaller and larger than everything, and a property test that compares against indexOf for 200 random sorted arrays. Show me the tests failing, then implement. Do not change the tests afterwards.',
      v1: function binarySearch(a, t) {
        let lo = 0, hi = a.length - 1;
        while (lo < hi) {            // stops one step too early
          const mid = (lo + hi) >> 1;
          if (a[mid] === t) return mid;
          if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      },
      v2: function binarySearch(a, t) {
        let lo = 0, hi = a.length - 1;
        while (lo <= hi) {
          const mid = (lo + hi) >> 1;
          if (a[mid] === t) return mid;
          if (a[mid] < t) lo = mid + 1; else hi = mid - 1;
        }
        return -1;
      },
      bug: '循环条件是 lo < hi，所以当范围缩小到只剩一个元素时，这个元素从来没有被检查。拿 [1, 3, 5, 7, 9] 手算找 5，结果是对的，这正是它能混过一次简单手工检查的原因。',
      tests: [['finds a value in the middle', f => f([1, 3, 5, 7, 9], 5) === 2], ['empty array returns -1', f => f([], 4) === -1], ['single element, present', f => f([4], 4) === 0], ['finds the last element', f => f([1, 3, 5, 7], 7) === 3], ['finds the first element', f => f([1, 3, 5, 7], 1) === 0], ['absent value returns -1', f => f([1, 3, 5, 7], 4) === -1],
        ['agrees with indexOf on 200 random arrays', f => { for (let r = 0; r < 200; r++) { const a = [...new Set(Array.from({ length: r % 12 }, (_, k) => (k * 7 + r * 3) % 23))].sort((x, y) => x - y); for (let t = 0; t < 24; t++) if (f(a, t) !== a.indexOf(t)) return false; } return true; }]] },
    mergesort: { name: '归并排序', uses: [['你所用语言的内置排序', 'Python、Java 和 JavaScript 用的都是基于归并的排序'], ['按两列给表格排序', '需要稳定排序：先按姓名排，再按日期排'], ['内存放不下的大文件', '分块排序，再把各块归并'], ['合并两路有序的数据流', '时间线、两台服务器的日志']],
      prompt: 'Implement mergeSort(items, key) in JavaScript: returns a new array sorted ascending by key(item), and must be stable (items with equal keys keep their original order). Do not use Array.prototype.sort.\n\nTests first: empty, one item, already sorted, reversed, duplicates, a stability test with records that share a key, a check that the input is not modified, and a comparison against the built-in sort on 100 random arrays.',
      v1: function mergeSort(xs, key) {
        if (xs.length < 2) return xs.slice();
        const mid = xs.length >> 1;
        const L = mergeSort(xs.slice(0, mid), key), R = mergeSort(xs.slice(mid), key);
        const out = []; let i = 0, j = 0;
        while (i < L.length && j < R.length)
          out.push(key(L[i]) < key(R[j]) ? L[i++] : R[j++]);   // ties take from the right
        return out.concat(L.slice(i), R.slice(j));
      },
      v2: function mergeSort(xs, key) {
        if (xs.length < 2) return xs.slice();
        const mid = xs.length >> 1;
        const L = mergeSort(xs.slice(0, mid), key), R = mergeSort(xs.slice(mid), key);
        const out = []; let i = 0, j = 0;
        while (i < L.length && j < R.length)
          out.push(key(L[i]) <= key(R[j]) ? L[i++] : R[j++]);
        return out.concat(L.slice(i), R.slice(j));
      },
      bug: '相等时它取右半边的元素，于是相等的元素互换了顺序。数字排出来仍然是有序的，所以只给数字排序的测试看不出问题。稳定性测试能看出来。',
      tests: [['sorts numbers', f => same(f([3, 1, 2], x => x), [1, 2, 3])], ['empty and single', f => same(f([], x => x), []) && same(f([7], x => x), [7])], ['handles duplicates', f => same(f([2, 1, 2, 1], x => x), [1, 1, 2, 2])], ['does not modify the input', f => { const a = [3, 1, 2]; f(a, x => x); return same(a, [3, 1, 2]); }],
        ['is stable: equal keys keep their order', f => same(f([{ n: 'Ana', d: 2 }, { n: 'Bo', d: 1 }, { n: 'Cy', d: 2 }, { n: 'Di', d: 1 }], x => x.d).map(x => x.n), ['Bo', 'Di', 'Ana', 'Cy'])],
        ['agrees with the built-in sort on 100 arrays', f => { for (let r = 0; r < 100; r++) { const a = Array.from({ length: r % 15 }, (_, k) => (k * 11 + r * 5) % 17); if (!same(f(a, x => x), a.slice().sort((x, y) => x - y))) return false; } return true; }]] },
    twosum: { name: '哈希表查找', uses: [['去重', '这个邮箱我以前见过吗？'], ['关联两个列表', '按 id 把订单和客户对应起来'], ['缓存', '按输入查找已经算好的结果'], ['计数', '每个单词出现了多少次']],
      prompt: 'Implement pairWithSum(numbers, target) in JavaScript: return the indices [i, j] (i < j) of two different elements that add up to target, or null. It must run in one pass, O(n), using a Map.\n\nTests first: a simple hit, no hit, negative numbers, the same value used twice ([3, 3] with target 6), and the trap where one element is exactly half the target ([3, 1] with target 6 must be null).',
      v1: function pairWithSum(nums, target) {
        const seen = new Map();
        nums.forEach((x, i) => seen.set(x, i));          // fills the map first
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) return [Math.min(i, j), Math.max(i, j)];
        }
        return null;
      },
      v2: function pairWithSum(nums, target) {
        const seen = new Map();
        for (let i = 0; i < nums.length; i++) {
          const j = seen.get(target - nums[i]);
          if (j !== undefined) return [j, i];
          seen.set(nums[i], i);
        }
        return null;
      },
      bug: '它先把 map 填满再查找，所以一个元素可能和自己配成一对：[3, 1]、target 为 6 时返回 [0, 0]。先检查再插入就能修好，同时也让它成为真正的单遍扫描。',
      tests: [['finds a pair', f => same(f([2, 7, 11, 15], 9), [0, 1])], ['returns null when there is none', f => f([1, 2, 3], 99) === null], ['works with negatives', f => same(f([-4, 10, 4], 0), [0, 2])], ['two equal values', f => same(f([3, 3], 6), [0, 1])], ['never pairs an element with itself', f => f([3, 1], 6) === null]] },
    brackets: { name: '栈：括号匹配', uses: [['编译器和 linter', '每个 { 都闭合了吗？'], ['编辑器', '高亮配对的括号'], ['撤销和重做', '两个栈'], ['解析 HTML、JSON、数学表达式', '任何有嵌套的东西']],
      prompt: 'Implement isBalanced(text) in JavaScript: true if every (, [ and { is closed by the right bracket in the right order. Ignore all other characters.\n\nTests first: empty string, simple pairs, nested, wrong order "(]", a closer with nothing open ")", an opener never closed "((", and real code with other characters in it.',
      v1: function isBalanced(text) {
        const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
        for (const c of text) {
          if ('([{'.includes(c)) stack.push(c);
          else if (pair[c] && stack.pop() !== pair[c]) return false;
        }
        return true;                 // forgets what is still open
      },
      v2: function isBalanced(text) {
        const pair = { ')': '(', ']': '[', '}': '{' }, stack = [];
        for (const c of text) {
          if ('([{'.includes(c)) stack.push(c);
          else if (pair[c] && stack.pop() !== pair[c]) return false;
        }
        return stack.length === 0;
      },
      bug: '它在结尾直接返回 true，没有检查栈是否为空，所以 "((" 能通过。忘记处理剩下的状态，是最常见的栈 bug。',
      tests: [['empty string is balanced', f => f('') === true], ['simple pairs', f => f('()[]{}') === true], ['nested', f => f('{[()]}') === true], ['wrong order', f => f('(]') === false], ['closer with nothing open', f => f(')') === false], ['opener never closed', f => f('((') === false], ['real code', f => f('if (a[0]) { run(b); }') === true]] },
    window: { name: '滑动窗口', uses: [['限流', '最近 60 秒内的请求数'], ['监控', '最近 5 分钟的错误率'], ['图表', '移动平均'], ['文本', '没有重复字符的最长一段']],
      prompt: 'Implement longestUnique(text) in JavaScript: the length of the longest substring with no repeated character, in O(n) with a sliding window.\n\nTests first: empty string, all the same character, all different, a repeat at the start, and "abba" (the left edge must never move backwards).',
      v1: function longestUnique(text) {
        const last = new Map(); let left = 0, best = 0;
        for (let r = 0; r < text.length; r++) {
          if (last.has(text[r])) left = last.get(text[r]) + 1;   // can jump backwards
          last.set(text[r], r);
          best = Math.max(best, r - left + 1);
        }
        return best;
      },
      v2: function longestUnique(text) {
        const last = new Map(); let left = 0, best = 0;
        for (let r = 0; r < text.length; r++) {
          if (last.has(text[r])) left = Math.max(left, last.get(text[r]) + 1);
          last.set(text[r], r);
          best = Math.max(best, r - left + 1);
        }
        return best;
      },
      bug: '遇到 "abba" 时，第二个 "a" 一到，左边界就跳回下标 1，退到了它原来位置的后面，窗口于是错误地把两个 b 都包了进去。这是教科书式的滑动窗口 bug，而 "abba" 就是教科书式的测试用例。',
      tests: [['empty string', f => f('') === 0], ['all the same', f => f('aaaa') === 1], ['all different', f => f('abcd') === 4], ['classic example', f => f('abcabcbb') === 3], ['left edge never moves back', f => f('abba') === 2], ['longer case', f => f('pwwkewabc') === 6]] },
    bfs: { name: '广度优先最短路径', uses: [['地图和游戏', '从 A 到 B 最少走几步'], ['社交图谱', '中间隔了几层关系？'], ['网页爬虫', '点击 3 次以内能到的页面'], ['构建系统', '哪些东西依赖这个模块？']],
      prompt: 'Implement shortestHops(graph, from, to) in JavaScript, where graph is an object mapping a node to an array of neighbours. Return the smallest number of edges between from and to, or -1 if unreachable. Use breadth-first search with a queue.\n\nTests first: from equals to (0), direct neighbour (1), a graph with a short and a long route, a cycle (must terminate), and an unreachable node.',
      v1: function shortestHops(graph, from, to) {
        const stack = [[from, 0]], seen = new Set([from]);
        while (stack.length) {
          const [node, d] = stack.pop();          // pop takes the newest: depth-first
          if (node === to) return d;
          for (const nb of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); stack.push([nb, d + 1]); }
        }
        return -1;
      },
      v2: function shortestHops(graph, from, to) {
        const queue = [[from, 0]], seen = new Set([from]);
        while (queue.length) {
          const [node, d] = queue.shift();
          if (node === to) return d;
          for (const nb of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); queue.push([nb, d + 1]); }
        }
        return -1;
      },
      bug: '只差一个词：用了 pop() 而不是 shift()。队列因此变成了栈，搜索变成了深度优先，它能找到一条路线，但不是最短的。凡是只存在一条路线的测试，它全都能通过。',
      tests: [['same node is 0 hops', f => f({ a: ['b'], b: ['a'] }, 'a', 'a') === 0], ['direct neighbour', f => f({ a: ['b'], b: ['a'] }, 'a', 'b') === 1], ['unreachable', f => f({ a: ['b'], b: ['a'], z: [] }, 'a', 'z') === -1], ['cycle terminates', f => f({ a: ['b'], b: ['c'], c: ['a'] }, 'a', 'c') === 2],
        ['picks the short route over the long one', f => f({ a: ['e', 'b'], b: ['c'], c: ['d'], d: ['e'], e: [] }, 'a', 'e') === 1 && f({ s: ['x', 'p'], p: ['q'], q: ['t'], x: ['t'], t: [] }, 's', 't') === 2]] },
    topk: { name: '堆：前 k 个', uses: [['排行榜', '500 万玩家里的前 10 名'], ['搜索结果', '最匹配的 20 条'], ['调度器', '下一个运行哪个任务'], ['监控', '这一小时里最慢的 5 个请求']],
      prompt: 'Implement topK(numbers, k) in JavaScript: the k largest values, largest first. Do not sort the whole input; keep a min-heap of size k so it works on a stream too large to hold in memory.\n\nTests first: k of 0, k larger than the input, duplicates, negative numbers, and a comparison with sort-and-slice on 100 random arrays.',
      v1: function topK(nums, k) {
        const heap = [];                           // kept sorted ascending, heap[0] is smallest
        for (const x of nums) {
          if (heap.length < k) { heap.push(x); heap.sort((a, b) => a - b); }
          else if (x > heap[0]) { heap[0] = x; }   // replaces but does not restore order
        }
        return heap.sort((a, b) => b - a);
      },
      v2: function topK(nums, k) {
        const heap = [];
        for (const x of nums) {
          if (heap.length < k) { heap.push(x); heap.sort((a, b) => a - b); }
          else if (k > 0 && x > heap[0]) { heap[0] = x; heap.sort((a, b) => a - b); }
        }
        return heap.sort((a, b) => b - a);
      },
      bug: '替换掉最小值之后它没有恢复顺序，于是 heap[0] 不再是最小的，后来的值会把不该淘汰的元素挤掉。（真正的堆会用 O(log k) 做下沉；这里用排序代替，只是为了让例子短一些。）',
      tests: [['three largest', f => same(f([5, 1, 9, 3, 7], 3), [9, 7, 5])], ['k of 0', f => same(f([1, 2], 0), [])], ['k larger than input', f => same(f([2, 1], 5), [2, 1])], ['duplicates', f => same(f([4, 4, 4, 1], 2), [4, 4])], ['negatives', f => same(f([-5, -1, -3], 2), [-1, -3])],
        ['agrees with sort-and-slice on 100 arrays', f => { for (let r = 0; r < 100; r++) { const a = Array.from({ length: 4 + r % 14 }, (_, q) => (q * 13 + r * 7) % 31), k = 1 + r % 4; if (!same(f(a, k), a.slice().sort((x, y) => y - x).slice(0, k))) return false; } return true; }]] },
    coins: { name: '动态规划：最少硬币数', uses: [['找零', '以及任何“最少几步凑出某个总数”的问题'], ['diff 工具', '两个文件之间最小的改动'], ['拼写检查', '单词之间的编辑距离'], ['规划', '预算之内的最大价值']],
      prompt: 'Implement fewestCoins(coins, amount) in JavaScript: the smallest number of coins that add up to amount, or -1 if impossible. Coins may be reused. Use bottom-up dynamic programming.\n\nTests first: amount 0, a single coin, an impossible amount, and coins [1, 3, 4] with amount 6, where taking the biggest coin first gives the wrong answer.',
      v1: function fewestCoins(coins, amount) {
        let count = 0;                           // greedy: always the biggest coin that fits
        for (const c of coins.slice().sort((a, b) => b - a))
          while (amount >= c) { amount -= c; count++; }
        return amount === 0 ? count : -1;
      },
      v2: function fewestCoins(coins, amount) {
        const best = Array(amount + 1).fill(Infinity);
        best[0] = 0;
        for (let a = 1; a <= amount; a++)
          for (const c of coins)
            if (c <= a && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
        return best[amount] === Infinity ? -1 : best[amount];
      },
      bug: '模型写了一个贪心解法。贪心对普通货币是对的，一般情况下却是错的：硬币为 1、3、4，金额为 6 时，它拿 4 + 1 + 1（三枚），而 3 + 3 只要两枚。一个看起来合理、在显而易见的例子上都正确的算法，是靠读代码最难发现的那类 bug。',
      tests: [['amount 0 needs no coins', f => f([1, 2], 0) === 0], ['ordinary coins', f => f([1, 5, 10, 25], 30) === 2], ['impossible amount', f => f([5, 10], 3) === -1], ['greedy gives the wrong answer here', f => f([1, 3, 4], 6) === 2], ['greedy dead-ends here', f => f([4, 3], 6) === 2]] },
    lru: { name: 'LRU 缓存', uses: [['浏览器和 CDN 缓存', '留下最近用过的，其余的丢掉'], ['数据库缓冲池', '哪些页留在内存里'], ['记忆化慢速调用', '加一个上限，内存就不会无限增长'], ['LLM 应用', '缓存 embedding 和重复的回答']],
      prompt: 'Implement makeLRU(capacity) in JavaScript, returning { get(key), set(key, value) }. When full, set evicts the least recently used key. Both get and set count as use. get returns undefined for a missing key. Both operations must be O(1); you may rely on Map keeping insertion order.\n\nTests first: basic get and set, eviction of the oldest, a get that saves a key from eviction, and overwriting an existing key (must not evict anything and must refresh it).',
      v1: function makeLRU(capacity) {
        const m = new Map();
        return {
          get(k) { return m.get(k); },               // reading does not count as use
          set(k, v) {
            if (m.size >= capacity && !m.has(k)) m.delete(m.keys().next().value);
            m.delete(k); m.set(k, v);
          }
        };
      },
      v2: function makeLRU(capacity) {
        const m = new Map();
        return {
          get(k) { if (!m.has(k)) return undefined; const v = m.get(k); m.delete(k); m.set(k, v); return v; },
          set(k, v) {
            if (m.size >= capacity && !m.has(k)) m.delete(m.keys().next().value);
            m.delete(k); m.set(k, v);
          }
        };
      },
      bug: 'get 没有把 key 标记为最近使用过，所以这其实是一个贴着 LRU 标签的先进先出缓存。它能缓存，能淘汰，演示时看起来没问题，却会把你最热的那一项扔掉。',
      tests: [['stores and returns', f => { const c = f(2); c.set('a', 1); return c.get('a') === 1 && c.get('zz') === undefined; }], ['evicts the oldest', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.set('c', 3); return c.get('a') === undefined && c.get('c') === 3; }],
        ['a read saves a key from eviction', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3); return c.get('a') === 1 && c.get('b') === undefined; }],
        ['overwriting refreshes and evicts nothing', f => { const c = f(2); c.set('a', 1); c.set('b', 2); c.set('a', 9); c.set('c', 3); return c.get('a') === 9 && c.get('b') === undefined; }]] },
    dijkstra: { name: 'Dijkstra', uses: [['地图', '最快的路线，而不是转弯最少的'], ['网络路由', '数据中心之间延迟最低的路径'], ['物流', '最便宜的运输路线'], ['游戏', '在混合地形上的移动代价']],
      prompt: 'Implement cheapest(graph, from, to) in JavaScript, where graph maps a node to an array of [neighbour, cost] pairs and costs are never negative. Return the lowest total cost, or Infinity if unreachable. Use Dijkstra\'s algorithm.\n\nTests first: from equals to, a single edge, unreachable, and a graph where the route with the fewest edges is NOT the cheapest. Also assert that the function throws on a negative cost.',
      v1: function cheapest(graph, from, to) {
        const queue = [[from, 0]], seen = new Set([from]);
        while (queue.length) {
          const [node, cost] = queue.shift();        // plain queue: breadth-first, ignores cost
          if (node === to) return cost;
          for (const [nb, w] of graph[node] || [])
            if (!seen.has(nb)) { seen.add(nb); queue.push([nb, cost + w]); }
        }
        return Infinity;
      },
      v2: function cheapest(graph, from, to) {
        const dist = { [from]: 0 }, done = new Set(), queue = [[from, 0]];
        while (queue.length) {
          queue.sort((a, b) => a[1] - b[1]);
          const [node, cost] = queue.shift();
          if (done.has(node)) continue;
          done.add(node);
          if (node === to) return cost;
          for (const [nb, w] of graph[node] || []) {
            if (w < 0) throw new Error('negative cost');
            if (dist[nb] === undefined || cost + w < dist[nb]) { dist[nb] = cost + w; queue.push([nb, dist[nb]]); }
          }
        }
        return Infinity;
      },
      bug: '这是把沿途代价加起来的广度优先搜索。它返回的是边数最少的那条路线的代价，只有当这条路线碰巧也是最便宜的时候才对。它也从不拒绝负的代价。',
      tests: [['same node costs 0', f => f({ a: [] }, 'a', 'a') === 0], ['single edge', f => f({ a: [['b', 4]], b: [] }, 'a', 'b') === 4], ['unreachable is Infinity', f => f({ a: [], b: [] }, 'a', 'b') === Infinity],
        ['cheapest is not the fewest edges', f => f({ a: [['f', 15], ['c', 2]], c: [['b', 1]], b: [['f', 3]], f: [] }, 'a', 'f') === 6],
        ['rejects a negative cost', f => { try { f({ a: [['b', -1]], b: [] }, 'a', 'b'); return false; } catch (err) { return true; } }]] }
  };
  const src = fn => { const lines = fn.toString().split('\n'); const pad = Math.min(...lines.slice(1).filter(l => l.trim()).map(l => l.match(/^ */)[0].length)); return lines.map((l, k) => k ? l.slice(pad) : l).join('\n'); };
  D.kit = el => {
    const k = K[el.dataset.key]; if (!k) { el.remove(); return; }
    let ver = 'v1', timer = null, ran = false;
    el.classList.add('kit');
    el.innerHTML = `<div class="hd">和 AI 一起实现，测试先行 · ${esc(k.name)}</div>
      <div class="kuses">${k.uses.map(u => `<div><b>${esc(u[0])}</b><span>${esc(u[1])}</span></div>`).join('')}</div>
      <div class="prompt"><div class="prompt-bar"><span>1 · Prompt：先写测试，再写代码</span><button class="btn copy" data-copy>复制</button></div><pre>${esc(k.prompt)}</pre></div>
      <div class="kgrid"><div><h5 data-ih></h5><pre class="kcode" data-impl></pre></div>
      <div><h5>3 · 测试，就在本页运行</h5><ul class="ktests">${k.tests.map(t => `<li><i></i><span>${esc(t[0])}</span></li>`).join('')}</ul></div></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn primary" data-a="run">运行测试</button><button class="btn" data-a="fix" disabled>应用修复并重新运行</button><button class="btn" data-a="src">显示测试代码</button><output></output></div>
      <pre class="kcode" data-tsrc hidden>${esc(k.tests.map(t => `test(${JSON.stringify(t[0])}, ${t[1].toString()});`).join('\n'))}</pre>`;
    const cap = el.querySelector('.cap'), out = el.querySelector('output'), lis = [...el.querySelectorAll('.ktests li')];
    function paint() { el.querySelector('[data-ih]').textContent = ver === 'v1' ? '2 · 模型最初写的代码' : '2 · 修复之后'; el.querySelector('[data-impl]').textContent = src(k[ver]); }
    function run() { clearInterval(timer); lis.forEach(li => { li.className = ''; }); let i = 0, pass = 0; out.textContent = '运行中…';
      const one = () => { if (i >= k.tests.length) { clearInterval(timer); ran = true; const all = pass === k.tests.length; out.textContent = `通过 ${pass} / ${k.tests.length}`;
          cap.innerHTML = all ? (ver === 'v2' ? '<b>全绿，而且这次的绿是有意义的</b>测试是在代码之前写的，并且先失败过，所以通过它们才算证据。你做的部分是 prompt 和用例清单。把测试留在仓库里：不管下一次是谁来改，它们都会保护这个函数。' : '<b>全绿</b>')
            : `<b>${k.tests.length - pass} 个测试${k.tests.length - pass > 1 ? '' : ''}失败：代码看起来是对的，其实不对</b>${esc(k.bug)}`;
          el.querySelector('[data-a=fix]').disabled = all; return; }
        let ok = false; try { ok = k.tests[i][1](k[ver]) === true; } catch (err) { ok = false; }
        lis[i].className = ok ? 'ok' : 'no'; if (ok) pass++; i++; };
      timer = setInterval(one, 260); one(); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'run') run();
      if (a === 'fix') { ver = 'v2'; paint(); run(); }
      if (a === 'src') { const p = el.querySelector('[data-tsrc]'); p.hidden = !p.hidden; ev.target.textContent = p.hidden ? '显示测试代码' : '隐藏测试代码'; } });
    paint(); cap.innerHTML = '<b>先读代码。你会批准它吗？</b>然后运行测试。这些测试是真的：左边的函数会在你的浏览器里针对每个用例实际执行。';
    return () => clearInterval(timer);
  };

  // ---- the verified loop ------------------------------------------------------
  const LOOP = [
    ['规格', 0, 'required', '你写下想要什么', '给谁用、用可检验的陈述说明“完成”是什么样子，以及哪些不在范围内。这些任何模型都给不了，因为这是关于你想要什么的决定。', '仓库里一份简短的规格'],
    ['计划', 1, '', '代理提出计划', '它阅读代码，列出要改的文件、要写的测试，以及哪些地方还不清楚。这时还没有改动任何东西。', '一份两分钟能读完的计划'],
    ['契约', 0, 'required', '你批准计划和测试', '代理根据你的规格起草测试，并让你看到它们失败。你检查这些测试描述的是不是你要的东西。从这里开始，它们对代理是只读的：它们就是契约。', '失败的测试，已提交并锁定'],
    ['构建', 1, '', '代理实现', '它写代码，循环运行测试直到通过，每次提交都很小。这一段它可以独立工作，因为通过和失败没有歧义。', '小的 commit，测试在本地通过'],
    ['关卡', 2, '', '流水线把一切重新检查一遍', '在一台干净的机器上：测试、类型、lint、依赖和密钥扫描，再加一道守卫：只要测试被删除或削弱就失败。谁说的都不算数，包括代理。', '一次关联到该 commit 的绿色流水线运行'],
    ['AI 评审', 1, '', '第二个模型评审 diff', '一个从没见过这项任务的全新会话，专门找 bug、安全漏洞和偷工减料的地方。第一个代理的那些假设，它一个都不带。', 'pull request 上的评审意见'],
    ['人工评审', 0, 'by risk', '你评审可能造成损害的部分', '登录、资金、个人数据和任何无法撤销的东西，逐行看。其余的浏览一遍。你的注意力花在这里最值。', '你在 pull request 上的批准'],
    ['发布', 2, '', '分阶段发布', '先给分支一个预览环境，然后放 5% 的流量，再到全部用户；错误增多时自动回滚。', '一条部署记录和一条退路'],
    ['观测', 2, '', '生产环境说真话', '对照目标监视错误率、延迟和产品指标。对 AI 功能，在真实流量上运行 eval。', '仪表盘和告警'],
    ['决策', 0, 'required', '你决定接下来怎么办', '保留、修改还是移除。出过的每个问题都变成一条新测试，或者代理指令文件里新的一行，于是这个循环每转一圈就更严格一些。', '一个决定，外加一条新规则']
  ];
  D.aiCycle = el => {
    let i = 0, timer = null; const X = k => 92 + k * 66, Y = l => 60 + l * 62, LN = ['你', 'AI 代理', '自动化'];
    el.innerHTML = `<div class="hd">验证闭环：一个可以信任的开发周期</div>
      <p class="goal">生成代码又快又便宜，所以现在的周期是围绕“证明”来组织的。每个阶段都留下证据，供下一个阶段检查。有三个环节必须由人完成，还有一个环节由人按风险评审。</p>
      <div class="scroll"><svg class="dg" viewBox="0 0 760 244" role="img" aria-label="十个阶段分布在三条泳道上：你、AI 代理和自动化"></svg></div>
      <div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一阶段</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw() { let o = `<defs><marker id="cya" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      LN.forEach((t, l) => { o += `<rect class="frame" x="6" y="${Y(l) - 26}" width="748" height="52" rx="10"/><text class="sub" x="14" y="${Y(l) + 4}">${t}</text>`; });
      LOOP.forEach((st, k) => { if (k < LOOP.length - 1) { const nx = LOOP[k + 1]; o += `<line class="edge${k === i - 1 ? ' on' : ''}" x1="${X(k) + (st[1] === nx[1] ? 31 : 0)}" y1="${Y(st[1]) + (st[1] === nx[1] ? 0 : nx[1] > st[1] ? 17 : -17)}" x2="${X(k + 1) - (st[1] === nx[1] ? 34 : 12)}" y2="${Y(nx[1]) + (st[1] === nx[1] ? 0 : nx[1] > st[1] ? -21 : 21)}" marker-end="url(#cya)"/>`; } });
      LOOP.forEach((st, k) => { o += `<rect class="box${k === i ? ' on' : ''}${st[2] ? ' hum' : ''}" x="${X(k) - 31}" y="${Y(st[1]) - 17}" width="62" height="34" rx="8"/><text text-anchor="middle" class="sub" x="${X(k)}" y="${Y(st[1]) + 4}">${st[0]}</text>`; });
      o += `<path class="edge" d="M${X(9)} ${Y(0) - 17} V10 H${X(0)} V${Y(0) - 21}" marker-end="url(#cya)"/><text class="sub" text-anchor="middle" x="400" y="26">学到的教训变成一条新测试或一条新规则</text>`;
      svg.innerHTML = o; const st = LOOP[i];
      cap.innerHTML = `<b>${i + 1}. ${esc(st[3])}</b>${esc(st[4])}<span class="evi"><span class="pill${st[2] ? ' solid' : ''}">${st[2] === 'required' ? '必须由人完成' : st[2] ? '由人按风险评审' : st[1] === 1 ? 'AI 完成' : '自动完成'}</span> 留下的证据： ${esc(st[5])}</span>`;
      out.textContent = `${i + 1} / ${LOOP.length}`; el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === LOOP.length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(LOOP.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= LOOP.length - 1) i = 0; ev.target.textContent = '暂停'; timer = setInterval(() => { if (i >= LOOP.length - 1) { stop(); return; } i++; draw(); }, 4200); }
      draw(); });
    draw(); return stop;
  };

  // ---- feature branches ---------------------------------------------------------
  D.branchFlow = el => {
    const ST = [
      ['main 随时可以发布', 'main 上的每个 commit 都通过了流水线，现在就可以上生产。这一课里其余的一切，都是为了让这一点始终成立。'],
      ['为一个小改动拉出分支', '<code>git switch -c feat/payment-links</code>。分支是历史的一份私有副本。一项任务一个分支；多个代理并行工作时，每个代理一个分支（或 worktree）。'],
      ['小步提交', '每做好一块，你或代理就提交一次。小的 commit 容易评审，也容易撤销。'],
      ['推送并发起 pull request', 'pull request 就是一份提议：“把这个合并进 main”。发起它会自动启动两件事：流水线，以及一个有独立 URL 的预览环境。'],
      ['与此同时，main 在前进', '有同事合并了东西。你的分支活得越久，偏离得就越远，最后的冲突也越严重。每天把 main 拉进你的分支。'],
      ['把 main 合进来，解决冲突', '两处改动碰到了同样的几行。Git 停下来问你。代理可以提出解决方案；但你要读一遍，因为一次错误的合并照样能编译通过。'],
      ['检查通过，评审批准', '流水线全绿，一次 AI 冷评审，再加一次与风险相称的人工批准。有了分支保护，缺少其中任何一项，main 都会拒绝。'],
      ['合并、部署、删除分支', '一个 squash 后的 commit 落到 main 上，流水线再跑一遍并把它部署出去。分支被删除。整个寿命：最好不到两天。没做完的功能藏在开关（flag）后面，而不是待在一条长期分支上。']
    ];
    let i = 0, timer = null;
    el.innerHTML = `<div class="hd">一个改动，从分支到 main</div><div class="scroll"><svg class="dg" viewBox="0 0 740 210" role="img" aria-label="一段 Git 历史，包含一条 main 主线和一条功能分支"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一步</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const dot = (x, y, t, on, cls) => `<circle class="cm${on ? ' on' : ''}${cls ? ' ' + cls : ''}" cx="${x}" cy="${y}" r="11"/>${t ? `<text class="sub" text-anchor="middle" x="${x}" y="${y + (y < 100 ? -18 : 26)}">${t}</text>` : ''}`;
    function draw() { let o = `<text x="14" y="64">main</text><line class="edge" x1="70" y1="60" x2="${i >= 7 ? 700 : i >= 4 ? 470 : 240}" y2="60"/>`;
      o += dot(100, 60, 'a1', false) + dot(200, 60, 'a2', i === 0);
      if (i >= 4) o += dot(430, 60, '同事', i === 4);
      if (i >= 1) { o += `<text x="14" y="154">feat/links</text><path class="edge${i === 1 ? ' on' : ''}" d="M200 71 C 200 150, 240 150, 280 150"/><line class="edge" x1="280" y1="150" x2="${i >= 5 ? 560 : i >= 2 ? 390 : 290}" y2="150"/>`; }
      if (i >= 2) o += dot(300, 150, '测试', i === 2) + dot(380, 150, '代码', i === 2);
      if (i >= 3 && i < 7) o += `<rect class="box${i === 3 || i === 6 ? ' on' : ''}" x="596" y="118" width="134" height="64" rx="8"/><text text-anchor="middle" x="663" y="138">Pull request</text><text class="sub" text-anchor="middle" x="663" y="154">流水线：${i >= 6 ? '已通过 ✓' : i === 5 ? '重新运行' : '运行中'}</text><text class="sub" text-anchor="middle" x="663" y="170">${i >= 6 ? '已批准 ✓' : 'preview-142.app'}</text>`;
      if (i >= 5) o += `<path class="edge${i === 5 ? ' on' : ''}" d="M430 71 C 430 130, 470 150, 500 150"/>` + dot(520, 150, '合入 main', i === 5);
      if (i >= 7) o += `<path class="edge on" d="M531 150 C 590 150, 600 60, 629 60"/>` + dot(640, 60, 'squash', true) + `<text class="sub" text-anchor="middle" x="640" y="92">已部署</text>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(ST[i][0])}</b>${ST[i][1]}`; out.textContent = `${i + 1} / ${ST.length}`;
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === ST.length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(ST.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= ST.length - 1) i = 0; ev.target.textContent = '暂停'; timer = setInterval(() => { if (i >= ST.length - 1) { stop(); return; } i++; draw(); }, 3200); }
      draw(); });
    draw(); return stop;
  };

  // ---- deploy strategies ----------------------------------------------------
  D.deployViz = el => {
    const o6 = 'oooooo', F = (srv, pct, err, t, m, idle) => ({ srv, pct, err, t, m, idle });
    const PLAN = {
      rolling: { name: '滚动发布', good: [F(o6, 0, 0, '六台服务器都是版本 1', '所有流量都在旧版本上。'), F('nnoooo', 33, 0, '替换两台', '两台服务器被摘下、更新，健康检查通过后再放回去。'), F('nnnnoo', 67, 0, '再替换两台', '新旧版本并排运行，所以新版本必须能应付旧的数据库 schema，反过来也一样。'), F('nnnnnn', 100, 0, '完成', '不需要额外的服务器，也没有停机。大多数平台默认就是这种方式。')],
        bad: [F(o6, 0, 0, '六台服务器都是版本 1', '所有流量都在旧版本上。'), F('nnoooo', 33, 33, '替换两台：出现错误', '现在有三分之一的请求打到了有问题的版本上。'), F('oooooo', 0, 0, '健康检查失败，发布回退', '平台停止发布，把旧版本放回去。大约三分之一的用户在几分钟内看到了错误。')] },
      bluegreen: { name: '蓝绿发布', good: [F(o6, 0, 0, '蓝环境在线上', '六台服务器运行版本 1。', 'xxxxxx'), F(o6, 0, 0, '在旁边启动绿环境', '完整的第二套服务器，运行版本 2，不接收任何用户。对它运行冒烟测试。', 'nnnnnn'), F('nnnnnn', 100, 0, '切换开关', '负载均衡器一次把所有人都送到绿环境。', 'oooooo'), F('nnnnnn', 100, 0, '把蓝环境保留一小时', '一旦发现不对劲，切回去只要几秒。代价：发布期间服务器数量翻倍。', 'oooooo')],
        bad: [F(o6, 0, 0, '蓝环境在线上', '六台服务器运行版本 1。', 'xxxxxx'), F(o6, 0, 0, '在旁边启动绿环境', '冒烟测试通过。这个 bug 只在真实流量下才出现。', 'nnnnnn'), F('nnnnnn', 100, 100, '切换：所有人都遇到 bug', '所有用户同时受到影响。这就是一次性全量切换的弱点。', 'oooooo'), F(o6, 0, 0, '切回去', '几秒钟后所有人又回到蓝环境。恢复很快，但没有一个人幸免。', 'nnnnnn')] },
      canary: { name: '金丝雀发布', good: [F(o6, 0, 0, '到处都是版本 1', ''), F('nooooo', 5, 0, '一台服务器，5% 的流量', '一小部分真实用户用上版本 2。把它的错误率和延迟与其余部分做比较。'), F('nnnooo', 50, 0, '指标看起来一样：扩大范围', '只要金丝雀和基线一样健康，就自动放量。'), F('nnnnnn', 100, 0, '所有人', '比其他方式慢，但对任何无法事先充分测试的东西来说最安全。')],
        bad: [F(o6, 0, 0, '到处都是版本 1', ''), F('nooooo', 5, 5, '一台服务器，5% 的流量：出错', '金丝雀的错误率远高于基线。'), F(o6, 0, 0, '自动回滚', '金丝雀被撤下，不需要呼叫任何人。二十个用户里有一个短暂地遇到了这个 bug。这就是每天部署很多次的团队使用金丝雀的原因。')] },
      flag: { name: '功能开关', good: [F('nnnnnn', 0, 0, '新代码已部署，开关关着', '版本 2 已经在每台服务器上，但新功能藏在一个关着的开关后面。部署和发布现在是两件分开的事。'), F('nnnnnn', 5, 0, '先对员工打开，再放到 5%', '不需要部署：开关服务按用户逐个决定。'), F('nnnnnn', 50, 0, '一半用户', '你可以比较这两半用户，等于白得一次 A/B 测试。'), F('nnnnnn', 100, 0, '所有人，然后删掉开关', '旧开关是会掩盖 bug 的杂物。功能固定下来之后就把它们删掉。')],
        bad: [F('nnnnnn', 0, 0, '新代码已部署，开关关着', '对用户来说什么都没变。'), F('nnnnnn', 5, 5, '对 5% 打开：出错', '用上这个功能的用户遇到了异常行为。'), F('nnnnnn', 0, 0, '把开关关掉', '点一下，几秒钟，不用部署也不用回滚。修复之后再放在同一个开关后面上线。')] }
    };
    let strat = 'canary', bad = false, i = 0, timer = null;
    el.innerHTML = `<div class="hd">发布新版本的四种方式</div><div class="ctl seg">${Object.keys(PLAN).map(k => `<button class="btn" data-s="${k}">${PLAN[k].name}</button>`).join('')}<label><input type="checkbox" data-bad> 新版本有一个 bug</label></div>
      <div class="scroll"><svg class="dg" viewBox="0 0 720 200" role="img" aria-label="运行新旧版本的服务器，以及各自接收的流量占比"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一步</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const fr = () => PLAN[strat][bad ? 'bad' : 'good'];
    function draw() { const f = fr()[i]; let o = `<text class="sub" x="20" y="24">线上服务器</text>`;
      [...f.srv].forEach((c, k) => { o += `<rect class="srv ${c === 'n' ? 'new' : 'old'}" x="${20 + k * 76}" y="34" width="66" height="44" rx="8"/><text text-anchor="middle" x="${53 + k * 76}" y="61">${c === 'n' ? 'v2' : 'v1'}</text>`; });
      if (f.idle) { o += `<text class="sub" x="500" y="24">${f.idle[0] === 'x' ? '' : '待命中，没有流量'}</text>`; [...f.idle].forEach((c, k) => { if (c !== 'x') o += `<rect class="srv idle" x="${500 + (k % 3) * 70}" y="${34 + Math.floor(k / 3) * 26}" width="62" height="20" rx="5"/><text class="sub" text-anchor="middle" x="${531 + (k % 3) * 70}" y="${48 + Math.floor(k / 3) * 26}">${c === 'n' ? 'v2' : 'v1'}</text>`; }); }
      o += `<text class="sub" x="20" y="112">用上新${strat === 'flag' ? '功能' : '版本'}的用户：${f.pct}%</text><rect class="srv old" x="20" y="120" width="680" height="18" rx="9"/><rect class="srv new" x="20" y="120" width="${6.8 * f.pct}" height="18" rx="9"/>`;
      o += `<text class="sub" x="20" y="166">失败的请求：${f.err}%</text><rect class="srv old" x="20" y="174" width="680" height="14" rx="7"/><rect class="srv err" x="20" y="174" width="${6.8 * f.err}" height="14" rx="7"/>`;
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(f.t)}</b>${esc(f.m)}`; out.textContent = `${i + 1} / ${fr().length}`;
      el.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === strat));
      el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === fr().length - 1; }
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (b.dataset.s) { stop(); strat = b.dataset.s; i = 0; }
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(fr().length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= fr().length - 1) i = 0; b.textContent = '暂停'; timer = setInterval(() => { if (i >= fr().length - 1) { stop(); return; } i++; draw(); }, 2400); }
      draw(); });
    el.querySelector('[data-bad]').addEventListener('change', ev => { stop(); bad = ev.target.checked; i = 0; draw(); });
    draw(); return stop;
  };

  // ---- step-through diagrams --------------------------------------------------
  D.vEnvs = el => flow(el, {
    w: 760, h: 240, label: '一个改动依次经过本地、流水线、预览、预发布和生产环境',
    nodes: [n('local', 14, 40, '本地', '你的机器'), n('ci', 162, 40, '流水线', '干净的机器'), n('prev', 310, 40, '预览', '每个分支一个'), n('stage', 458, 40, '预发布', '生产环境的副本'), n('prod', 606, 40, '生产', '真实用户'),
      n('img', 162, 160, '一份构建产物', '从头到尾同一个镜像', 270), n('cfg', 458, 160, '配置', '每个环境不同', 272)],
    edges: [e('local', 'ci', '推送'), e('ci', 'prev'), e('prev', 'stage', '合并'), e('stage', 'prod', '晋升'), e('ci', 'img', '构建')],
    steps: [
      s('本地：快，而且是假的', '你的笔记本电脑，或者一个云端开发容器。应用、一个装着假数据的一次性数据库，以及所有要花钱或会发邮件的东西的桩（stub）。一条命令就应该把这些全部启动。你的编码代理也在这里工作。', ['local']),
      s('流水线：一台干净的机器', '每次 push 都在一台什么都没装的机器上从零构建和测试。“在我机器上能跑”的问题在这里见分晓。构建产出一份产物，通常是一个容器镜像，用 commit 打上标签。', ['ci', 'img'], ['local-ci', 'ci-img']),
      s('预览：每个 pull request 一个', '流水线把分支部署到一个临时环境，它有自己的 URL 和一个空数据库。评审者、设计师和做冷评审的代理点的是真东西，而不是对着 diff 去想象。分支合并后它就被销毁。', ['prev'], ['ci-prev']),
      s('预发布：一次彩排', '一个长期存在的环境，形态和生产一样：同样的服务、同样的基础设施代码，数据贴近真实但经过匿名化。数据库迁移和有风险的集成在这里彩排。', ['stage'], ['prev-stage']),
      s('生产：真实用户，真实数据', '只能通过流水线到达，绝不手工操作。逐步放量，有人盯着，并且可以回退。', ['prod'], ['stage-prod']),
      s('晋升同一份产物', '在预发布通过的那个镜像，就是在生产运行的那一个，一模一样。每个环境重新构建一次，意味着你测试的东西和你上线的东西不是同一个。', ['img']),
      s('变的只有配置', '数据库地址、API 密钥、功能开关、日志级别。这些来自环境，绝不来自代码。生产环境的密钥放在密钥管理服务里，你的笔记本电脑和你的代理都读不到。', ['cfg'])
    ]
  });
  D.vIac = el => flow(el, {
    w: 760, h: 240, label: '整个体系都用仓库里的文件来描述：容器、流水线、基础设施，以及对它们的改动如何被应用',
    frames: [{ x: 8, y: 8, w: 232, h: 224, label: '在你的仓库里' }],
    nodes: [n('dock', 24, 34, 'Dockerfile', '如何构建和运行', 200), n('pipe', 24, 98, '流水线文件', '检查和部署步骤', 200), n('iac', 24, 162, '基础设施代码', '服务器、数据库、DNS', 200),
      n('image', 310, 34, '镜像', '在镜像仓库里', 150), n('run', 310, 98, '流水线运行', '每次 push 都跑', 150), n('plan', 310, 162, 'Plan', '会改动什么', 150), n('envs', 560, 98, '环境', '预览、预发布、生产', 190)],
    edges: [e('dock', 'image', '构建'), e('pipe', 'run'), e('iac', 'plan'), e('image', 'envs'), e('run', 'envs', '部署'), e('plan', 'envs', '应用')],
    steps: [
      s('一切都是受评审的文件', '如果你的环境是在云控制台里一下一下点出来的，就没有人能重建它们，没法评审对它们的改动，也没法回滚。写成文件之后，它们和你的代码一样有分支、pull request 和历史。', ['dock', 'pipe', 'iac']),
      s('容器：应用以及它需要的一切', 'Dockerfile 列出基础系统、依赖和启动命令。构建出来的镜像在你的笔记本电脑上、在流水线里、在生产环境里运行起来完全一样。', ['dock', 'image'], ['dock-image']),
      s('流水线即代码', '一个文件写明每次 push 要跑什么：安装、lint、类型检查、测试、构建镜像、扫描镜像、部署预览。因为它就在仓库里，修改这些检查本身也是一次受评审的改动。', ['pipe', 'run'], ['pipe-run']),
      s('基础设施即代码', 'Terraform 或 Pulumi 这类工具描述服务器、数据库、网络和 DNS。<code>plan</code> 会在任何事情发生之前，确切地显示将要创建、修改或销毁什么。', ['iac', 'plan'], ['iac-plan']),
      s('通过流水线来应用', '合并后的基础设施改动由流水线用它自己的凭证来应用。预发布和生产用同一份代码构建，只是规格不同，所以它们不会悄悄地走样。', ['plan', 'envs'], ['plan-envs', 'run-envs', 'image-envs']),
      s('和代理一起做', '代理很擅长写 Dockerfile、流水线文件和基础设施代码，因为这方面有几百万个例子。每一份 <code>plan</code> 在应用之前你都要亲自读一遍：如果有一行说某个数据库将被<em>替换</em>（replaced），那就意味着它的数据会被销毁。代理也从不持有生产凭证。持有凭证的是流水线。', ['plan'])
    ]
  });
  D.vTddAi = el => flow(el, {
    w: 760, h: 240, label: '和 AI 模型一起做的测试先行循环：用例、失败的测试、实现、隐藏用例、变异检查',
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: '由你决定' }, { x: 8, y: 128, w: 744, h: 104, label: '由模型来做' }],
    nodes: [n('cases', 20, 36, '列出用例', '边界、陷阱、规模', 150), n('lock', 250, 36, '批准测试', '从此只读', 150), n('hid', 480, 36, '隐藏用例', '它从没见过', 130), n('ok', 640, 36, '接受', null, 100),
      n('tests', 130, 160, '编写测试', '必须先失败', 140), n('impl', 330, 160, '实现', '直到全绿', 140), n('mut', 530, 160, '故意改坏它', '测试必须能发现', 170)],
    edges: [e('cases', 'tests'), e('tests', 'lock'), e('lock', 'impl'), e('impl', 'hid'), e('hid', 'mut'), e('mut', 'ok')],
    steps: [
      s('1. 你列出用例', '在写任何代码之前：普通输入、空输入、单个元素、重复值、最大规模，以及这个算法特有的陷阱。这份清单是需要理解力的部分，而且它很短。', ['cases']),
      s('2. 模型编写测试，测试失败', '它把你的用例变成可运行的测试，并加上一个属性测试：在几百个随机输入上，与一个很慢但明显正确的版本比较。运行它们。全红，因为什么都还没实现。', ['tests'], ['cases-tests']),
      s('3. 你批准并锁定测试', '把测试浏览一遍：它们表达的是你的意思吗？提交它们，并告诉模型它们是只读的。一个可以改测试的模型，总有办法变绿。', ['lock'], ['tests-lock']),
      s('4. 模型实现，直到全绿', '现在它可以自己循环了。它用的是教科书算法还是某种古怪的写法，不像以前那么要紧，因为行为已经被钉死了。', ['impl'], ['lock-impl']),
      s('5. 你运行它从没见过的用例', '留两三个用例不给它看。如果代码能通过看得见的测试，却过不了你留的这几个，说明它是在迎合测试，而不是在解决问题。', ['hid'], ['impl-hid']),
      s('6. 故意把代码改坏', '让模型做五处小的错误改动，一次一处（把 <code>&lt;</code> 改成 <code>&lt;=</code>、删掉一行），每次都运行测试。每处改动都应该让某个测试变红。如果某处改动活了下来，就说明你的测试有一个漏洞。', ['mut'], ['hid-mut']),
      s('7. 接受，并把测试留下', '最后检查代价：分别在 1,000、10,000 和 100,000 个元素上计时。输入变成十倍，O(n) 的耗时应该大约变成十倍，O(n²) 大约变成一百倍。然后把代码和测试一起合并。', ['ok'], ['mut-ok'])
    ]
  });
})();
