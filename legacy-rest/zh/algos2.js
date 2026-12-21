// More algorithm animations, with no code on screen: what each one does, what it costs,
// and when to choose it. Trie, union-find, topological sort, spanning tree, Bloom filter,
// consistent hashing, backtracking, edit distance, greedy scheduling, nearest neighbours,
// Merkle tree, and the chooser.
(function () {
  const D = window.PATH_DEMOS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const box = (x, y, w, h, t, on, sub, cls) => `<rect class="box${on ? ' on' : ''}${cls ? ' ' + cls : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + (sub ? -1 : 4)}">${esc(t)}</text>${sub ? `<text class="sub" text-anchor="middle" x="${x + w / 2}" y="${y + h / 2 + 12}">${esc(sub)}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, on, cls) => `<line class="edge${on ? ' on' : ''}${cls ? ' ' + cls : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const node = (x, y, t, on, cls) => `<circle class="tn${on ? ' on' : ''}${cls ? ' ' + cls : ''}" cx="${x}" cy="${y}" r="14"/><text text-anchor="middle" x="${x}" y="${y + 4}">${esc(t)}</text>`;
  const PAL = ['var(--l-core)', 'var(--l-build)', 'var(--l-ai)', 'var(--l-product)', 'var(--l-cap)', 'var(--l-sec)'];
  const hash = (str, seed) => { let x = seed >>> 0; for (const c of String(str)) x = (Math.imul(x, 31) + c.charCodeAt(0)) >>> 0; return x; };

  // a step-through: o.frames() returns [{svg, t, m}]
  function stepper(el, o) {
    let F = o.frames(), i = 0, timer = null;
    el.innerHTML = `<div class="hd">${esc(o.hd)}</div>${o.top || ''}<div class="scroll"><svg class="dg" viewBox="0 0 ${o.vb[0]} ${o.vb[1]}" role="img" aria-label="${esc(o.label)}"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一步</button><button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const draw = () => { const f = F[i]; svg.innerHTML = f.svg; cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; out.textContent = `${i + 1} / ${F.length}`; el.querySelector('[data-a=prev]').disabled = i === 0; el.querySelector('[data-a=next]').disabled = i === F.length - 1; };
    const stop = () => { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; };
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); } if (a === 'next') { stop(); i = Math.min(F.length - 1, i + 1); }
      if (a === 'play') { if (timer) { stop(); return; } if (i >= F.length - 1) i = 0; ev.target.textContent = '暂停'; timer = setInterval(() => { if (i >= F.length - 1) { stop(); return; } i++; draw(); }, o.ms || 1500); }
      draw(); });
    draw();
    return { stop, reset() { stop(); F = o.frames(); i = 0; draw(); } };
  }
  // lays out a tree by leaf order; kids(n) returns children
  function layout(root, kids) { const pos = new Map(); let leaf = 0; (function go(nd, d) { const ks = kids(nd); if (!ks.length) { pos.set(nd, [leaf++, d]); return; } ks.forEach(k => go(k, d + 1)); const xs = ks.map(k => pos.get(k)[0]); pos.set(nd, [(xs[0] + xs[xs.length - 1]) / 2, d]); })(root, 0); return { pos, leaves: leaf }; }

  // ---- trie -------------------------------------------------------------------
  D.trie = el => {
    let words = ['car', 'card', 'care', 'cat', 'do', 'dog', 'dot'], prefix = 'ca';
    el.innerHTML = `<div class="hd">字典树（Trie）：共用开头的单词</div><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="一棵字母树，从顶部出发的每条路径拼出一个单词"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>输入前缀 <input type="text" data-p value="ca" maxlength="6" style="width:110px"></label><label>添加单词 <input type="text" data-w maxlength="6" placeholder="cart" style="width:110px"></label><button class="btn" data-a="add">添加</button><button class="btn" data-a="reset">重置</button></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap');
    function draw() {
      const root = { ch: '', c: {}, end: false }; words.forEach(w => { let t = root; for (const ch of w) t = t.c[ch] = t.c[ch] || { ch, c: {}, end: false }; t.end = true; });
      const { pos, leaves } = layout(root, nd => Object.keys(nd.c).sort().map(k => nd.c[k]));
      const XY = nd => { const p = pos.get(nd); return [30 + (p[0] + 0.5) * (660 / leaves), 20 + p[1] * 36]; };
      const path = new Set([root]); let t = root, ok = 0; for (const ch of prefix) { if (!t.c[ch]) { t = null; break; } t = t.c[ch]; path.add(t); ok++; }
      const found = []; if (t) (function go(nd, sofar) { if (nd.end) found.push(sofar); Object.keys(nd.c).sort().forEach(k => go(nd.c[k], sofar + k)); })(t, prefix);
      const under = new Set(); if (t) (function go(nd) { under.add(nd); Object.values(nd.c).forEach(go); })(t);
      let lines = '', dots = ''; (function go(nd) { const [x, y] = XY(nd); Object.values(nd.c).forEach(k => { const [kx, ky] = XY(k); lines += ln(x, y + 14, kx, ky - 14, path.has(k)); go(k); }); dots += node(x, y, nd === root ? '·' : nd.ch, path.has(nd), (nd.end ? 'end' : '') + (under.has(nd) && !path.has(nd) ? ' und' : '')); })(root);
      svg.innerHTML = lines + dots;
      cap.innerHTML = !prefix ? '<b>从顶部出发的每条路径拼出一个单词</b>粗圆圈标出单词结束的位置。“car”“card”和“care”共用 c、a、r 这几个节点，所以相同的开头只存一份。'
        : t ? `<b>“${esc(prefix)}”走了 ${ok} 步${ok > 1 ? '' : ''}：每个字母一步</b>这个节点下面的所有单词都以“${esc(prefix)}”开头：${found.slice(0, 8).map(esc).join(', ') || '无'}。步数取决于你输入的长度，而不是存了多少个单词。就算有 300,000 个商品名，也还是 ${ok} 步。`
          : `<b>没有以“${esc(prefix)}”开头的单词</b>走了 ${ok} 个字母${ok === 1 ? '' : ''}就停了，停在第一个没有分支的字母上。查不到和查得到一样快。`;
    }
    el.querySelector('[data-p]').addEventListener('input', ev => { prefix = ev.target.value.toLowerCase().replace(/[^a-z]/g, ''); draw(); });
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
      if (a === 'add') { const w = el.querySelector('[data-w]').value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6); if (w && !words.includes(w) && words.length < 12) { words.push(w); prefix = w; el.querySelector('[data-p]').value = w; } el.querySelector('[data-w]').value = ''; }
      if (a === 'reset') { words = ['car', 'card', 'care', 'cat', 'do', 'dog', 'dot']; prefix = ''; el.querySelector('[data-p]').value = ''; }
      draw(); });
    draw();
  };

  // ---- union-find -------------------------------------------------------------
  D.unionFind = el => {
    const N = 8; let par, timer = null;
    const init = () => { par = Array.from({ length: N }, (_, k) => k); };
    const root = (p, x) => { while (p[x] !== x) x = p[x]; return x; };
    el.innerHTML = `<div class="hd">并查集（Union-find）：谁和谁是一组？</div><div class="scroll"><svg class="dg" viewBox="0 0 720 220" role="img" aria-label="八个元素被分成几棵树；每棵树是一个分组"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>A <input type="number" data-x value="0" min="0" max="7" style="width:56px"></label><label>B <input type="number" data-y value="1" min="0" max="7" style="width:56px"></label>
      <button class="btn primary" data-a="union">连接 A 和 B</button><button class="btn" data-a="same">同一组吗？</button><button class="btn" data-a="demo">播放一个例子</button><button class="btn" data-a="reset">重置</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw(f) { const p = f.p, top = { id: -1 }, items = p.map((_, k) => ({ id: k }));
      const { pos, leaves } = layout(top, nd => items.filter(it => nd.id === -1 ? p[it.id] === it.id : p[it.id] === nd.id && it.id !== nd.id));
      const XY = it => { const q = pos.get(it); return [40 + (q[0] + 0.5) * (640 / leaves), 34 + (q[1] - 1) * 56]; };
      let o = '', k = ''; items.forEach(it => { const [x, y] = XY(it); if (p[it.id] !== it.id) { const [px, py] = XY(items[p[it.id]]); k += ln(x, y - 14, px, py + 14, f.hi.includes(it.id) && f.hi.includes(p[it.id])); } o += node(x, y, it.id, f.hi.includes(it.id), p[it.id] === it.id ? 'end' : ''); });
      svg.innerHTML = k + o; cap.innerHTML = `<b>${esc(f.t)}</b>${f.m || ''}`; out.textContent = `${p.filter((v, i) => v === i).length} 个分组${p.filter((v, i) => v === i).length === 1 ? '' : ''}`; }
    function run(F) { clearInterval(timer); let i = 0; draw(F[0]); if (F.length > 1) timer = setInterval(() => { i++; draw(F[i]); if (i >= F.length - 1) clearInterval(timer); }, 850); }
    const fr = (hi, t, m) => ({ p: par.slice(), hi, t, m });
    function find(x, F) { const path = [x]; let r = x; while (par[r] !== r) { r = par[r]; path.push(r); } F.push(fr(path, `${x} 在哪一组？顺着箭头往上走${path.length > 1 ? '：' + path.join(' → ') : ''}`, `最顶上的元素 ${r} 就是这一组的名字。`));
      if (path.length > 2) { path.forEach(n => { par[n] = r; }); F.push(fr(path, '走捷径：把这条路径上的元素全部直接指向顶部', '这就是路径压缩。之后再问到其中任何一个，都只要一步。正是它让并查集的每次操作几乎是 O(1)，不管分组变得多大。')); } return r; }
    function size(r) { return par.filter((_, k) => root(par, k) === r).length; }
    function union(a, b, F) { const ra = find(a, F), rb = find(b, F); if (ra === rb) { F.push(fr([a, b], `${a} 和 ${b} 已经在同一组`, '什么都不用做。在网络里这条连接是多余的；在 Kruskal 算法里它会造成环，所以被跳过。')); return; }
      const [big, small] = size(ra) >= size(rb) ? [ra, rb] : [rb, ra]; par[small] = big; F.push(fr([small, big], `合并：把较小的组挂到较大的组下面`, `只改一个箭头，现在 ${size(big)} 个元素同属一组。总是把小的挂到大的下面，树就能保持很浅。`)); }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; const x = Math.min(7, Math.max(0, +el.querySelector('[data-x]').value || 0)), y = Math.min(7, Math.max(0, +el.querySelector('[data-y]').value || 0)), F = [];
      if (a === 'union') union(x, y, F);
      if (a === 'same') { const rx = find(x, F), ry = find(y, F); F.push(fr([x, y, rx, ry], rx === ry ? `是：两个都通向 ${rx}` : `不是：${x} 通向 ${rx}，${y} 通向 ${ry}`, '两次查找加一次比较。不需要在连接关系里搜索，这正是它的意义所在。')); }
      if (a === 'demo') { init(); F.push(fr([], '八个账号，没有已知的关联', '现在关联一条一条地到来：“0 和 1 共用一个邮箱”“2 和 3 共用一个手机号”，等等。')); [[0, 1], [2, 3], [4, 5], [1, 3], [6, 7], [5, 7], [0, 7]].forEach(q => union(q[0], q[1], F)); F.push(fr([], '结果八个账号全属于同一个团伙', '七条关联，每条都在接近常数的时间内处理完。如果每来一条新关联就做一次图搜索，每次都得把整个网络重新走一遍。')); }
      if (a === 'reset') { init(); F.push(fr([], '八个互不相连的元素', '每个元素一开始自己单独成一组。')); }
      if (F.length) run(F); });
    init(); draw(fr([], '八个互不相连的元素', '把元素两两连接，观察分组如何合并。每个分组是一棵树，顶部的元素（粗圆圈）代表整个分组。'));
    return () => clearInterval(timer);
  };

  // ---- topological sort ---------------------------------------------------
  D.topo = el => {
    const P = { install: [70, 110], lint: [240, 34], test: [240, 110], build: [240, 186], image: [420, 186], deploy: [610, 110] };
    const E = [['install', 'lint'], ['install', 'test'], ['install', 'build'], ['build', 'image'], ['lint', 'deploy'], ['test', 'deploy'], ['image', 'deploy']];
    return stepper(el, { hd: '拓扑排序：一个满足所有依赖关系的顺序', vb: [720, 240], label: '六个流水线任务，箭头表示哪个必须先于哪个完成', ms: 2200, frames() {
      const indeg = {}, done = [], F = []; Object.keys(P).forEach(k => { indeg[k] = E.filter(x => x[1] === k).length; });
      const pic = (cur, t, m) => { let o = `<defs><marker id="tpa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
        E.forEach(([a, b]) => { const gone = done.includes(a); o += `<line class="edge${a === cur ? ' on' : ''}${gone && a !== cur ? ' faded' : ''}" x1="${P[a][0] + 50}" y1="${P[a][1]}" x2="${P[b][0] - 57}" y2="${P[b][1]}" marker-end="url(#tpa)"/>`; });
        Object.keys(P).forEach(k => { o += box(P[k][0] - 50, P[k][1] - 21, 100, 42, k, k === cur, done.includes(k) ? '已完成：#' + (done.indexOf(k) + 1) : '还在等：' + indeg[k], done.includes(k) && k !== cur ? 'dim' : ''); });
        F.push({ svg: o, t, m }); };
      pic(null, '六个任务，七条“必须在前”的箭头', '每个方框显示它还在等几个未完成的任务。等待数为 0 的随时可以运行。');
      const ready = Object.keys(P).filter(k => indeg[k] === 0);
      while (ready.length) { const k = ready.shift(); done.push(k); const freed = []; E.forEach(([a, b]) => { if (a === k) { indeg[b]--; if (indeg[b] === 0) { ready.push(b); freed.push(b); } } });
        pic(k, `运行“${k}”：它什么都不用等`, `划掉从它出发的箭头。${freed.length ? '这样就放行了 ' + freed.join('、') + '。' : '暂时没有新的任务被放行。'}${ready.length > 1 ? '' + ready.join('、') + ' 现在都可以运行了，所以流水线可以并行运行它们。' : ''}`); }
      pic(null, '顺序：' + done.join(' → '), '每个任务都排在它依赖的所有任务之后运行。如果有任务一直等不到，说明箭头里有环，构建工具报“循环依赖”（circular dependency）就是这么来的。代价：每个任务和每条箭头各处理一次，O(V + E)。');
      return F; } }).stop;
  };

  // ---- minimum spanning tree (Kruskal) ----------------------------------------
  D.mst = el => {
    const P = { A: [80, 60], B: [260, 34], C: [450, 60], D: [120, 190], E: [320, 170], F: [520, 196], G: [640, 100] };
    const E = [['A', 'B', 4], ['A', 'D', 3], ['B', 'C', 6], ['B', 'E', 2], ['D', 'E', 5], ['C', 'E', 4], ['C', 'G', 3], ['E', 'F', 7], ['F', 'G', 2], ['C', 'F', 5]];
    return stepper(el, { hd: '最小生成树：用最低的代价把一切连起来', vb: [720, 230], label: '七个站点，以及它们之间每条可选线缆的造价', ms: 1900, frames() {
      const grp = {}, kept = [], skipped = [], F = []; Object.keys(P).forEach(k => { grp[k] = k; }); let total = 0;
      const pic = (cur, t, m) => { let o = ''; E.forEach(e => { const key = e[0] + e[1], k = kept.includes(key), s = skipped.includes(key); o += `<line class="edge${k ? ' on' : ''}${s ? ' faded' : ''}${cur === key && !k ? ' try' : ''}" x1="${P[e[0]][0]}" y1="${P[e[0]][1]}" x2="${P[e[1]][0]}" y2="${P[e[1]][1]}"/><text class="elabel${k ? ' on' : ''}" text-anchor="middle" x="${(P[e[0]][0] + P[e[1]][0]) / 2 + 9}" y="${(P[e[0]][1] + P[e[1]][1]) / 2 - 6}">${e[2]}</text>`; });
        const gs = [...new Set(Object.values(grp))]; Object.keys(P).forEach(k => { o += `<circle class="tn" style="fill:color-mix(in srgb, ${PAL[gs.indexOf(grp[k]) % 6]} 35%, var(--surface))" cx="${P[k][0]}" cy="${P[k][1]}" r="15"/><text text-anchor="middle" x="${P[k][0]}" y="${P[k][1] + 4}">${k}</text>`; });
        F.push({ svg: o, t, m }); };
      pic(null, '七个站点，十条可选线缆，各有造价', '你要让任意两个站点之间都能连通，而且尽可能便宜。每种颜色代表一组已经连通的站点。一开始每个站点都是孤立的。');
      E.slice().sort((a, b) => a[2] - b[2]).forEach(e => { const key = e[0] + e[1];
        if (grp[e[0]] === grp[e[1]]) { skipped.push(key); pic(key, `${e[0]}–${e[1]}（造价 ${e[2]}）：跳过`, '两端已经是同一种颜色，说明它们已经连通。这条线缆只会多出一个环。这里“同一组吗？”的检查用的就是并查集。'); }
        else { const from = grp[e[1]], to = grp[e[0]]; Object.keys(grp).forEach(k => { if (grp[k] === from) grp[k] = to; }); kept.push(key); total += e[2]; pic(key, `${e[0]}–${e[1]}（造价 ${e[2]}）：选它`, `剩下的线缆里最便宜的一条，而且它连接了两个不同的组。累计造价：${total}。`); } });
      pic(null, `完成：6 条线缆，总造价 ${total}`, '七个站点永远恰好需要六条线缆。每次都选最便宜且安全的线缆是一种贪心方法，而在这里可以证明贪心是最优的。代价：给线缆排序，O(E log E)。用于铺设网络和管道，也用于把相似的东西聚成簇。');
      return F; } }).stop;
  };

  // ---- Bloom filter -------------------------------------------------------------
  D.bloom = el => {
    const M = 24, seeds = [7, 131, 9173]; let bits, real, last = null;
    const pos = w => seeds.map(sd => hash(w, sd) % M);
    const init = () => { bits = Array(M).fill(0); real = new Set(); ['alice', 'bob', 'carol'].forEach(w => { real.add(w); pos(w).forEach(p => { bits[p] = 1; }); }); last = null; };
    el.innerHTML = `<div class="hd">布隆过滤器（Bloom filter）：几乎不占内存，就能回答“肯定没有”或“可能有”</div><div class="scroll"><svg class="dg" viewBox="0 0 720 120" role="img" aria-label="一排 24 个比特，其中一些被置为 1"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label>名字 <input type="text" data-w value="dave" maxlength="10" style="width:120px"></label><button class="btn primary" data-a="check">被占用了吗？</button><button class="btn" data-a="add">注册它</button><button class="btn" data-a="fp">找一个误报</button><button class="btn" data-a="reset">重置</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function draw(t, m) { let o = ''; bits.forEach((b, k) => { const hit = last && last.includes(k); o += `<rect class="bit${b ? ' set' : ''}${hit ? (b ? ' hit' : ' miss') : ''}" x="${14 + k * 29}" y="40" width="25" height="36" rx="5"/><text text-anchor="middle" x="${26.5 + k * 29}" y="63">${b}</text><text class="sub" text-anchor="middle" x="${26.5 + k * 29}" y="94">${k}</text>`; });
      if (last) last.forEach((p, k) => { o += `<text class="sub" text-anchor="middle" x="${26.5 + p * 29}" y="${30 - (last.indexOf(p) !== k ? 12 : 0)}">h${k + 1}↓</text>`; });
      svg.innerHTML = o; cap.innerHTML = `<b>${esc(t)}</b>${m}`; out.textContent = `${M} 个比特里存了 ${real.size} 个名字`; }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; let w = (el.querySelector('[data-w]').value || 'x').toLowerCase();
      if (a === 'reset') { init(); draw('已注册三个名字：alice、bob、carol', '每个名字把三个比特置为 1，位置由三个不同的哈希函数决定。名字本身并没有存在任何地方。'); return; }
      if (a === 'fp') { const pool = ['dave', 'erin', 'frank', 'grace', 'heidi', 'ivan', 'judy', 'mallory', 'nina', 'oscar', 'peggy', 'quinn', 'rupert', 'sybil', 'trent', 'uma', 'victor', 'wendy', 'xena', 'yuri', 'zed', 'kim', 'lee', 'max', 'noor', 'omar', 'pia', 'raj', 'sam', 'tia']; const hit = pool.find(n => !real.has(n) && pos(n).every(p => bits[p])); if (!hit) { last = null; draw('另外 30 个名字里暂时还没有误报', '过滤器现在还很稀疏。再注册几个名字，然后重试：比特被填满得越多，巧合就越容易出现。'); return; } w = hit; el.querySelector('[data-w]').value = w; }
      last = pos(w);
      if (a === 'add') { real.add(w); last.forEach(p => { bits[p] = 1; }); draw(`已注册“${w}”：比特 ${last.join(', ')} 已置为 1`, '不管过滤器有多大，添加一个名字都只需要三次哈希计算和三次比特写入。任何东西都无法再删除，因为别的名字可能共用这些比特。'); return; }
      const all = last.every(p => bits[p]);
      draw(all ? (real.has(w) ? `“${w}”：可能已被占用（确实如此）` : `“${w}”：可能已被占用，但它其实从没注册过。这是一次误报`) : `“${w}”：肯定没有被占用`,
        all ? (real.has(w) ? `三个比特（${last.join(', ')}）都是 1。过滤器说的是“可能”，所以系统接下来要做一次真正的、更慢的查询来确认。` : `它的三个比特（${last.join(', ')}）碰巧都被别的名字置成了 1。过滤器分辨不出来。这就是代价：有一小部分错误的“有”。但它从不给出错误的“没有”。`)
          : `它的比特里至少有一个（${last.filter(p => !bits[p]).join(', ')}）是 0。如果这个名字被添加过，这个比特就会是 1。所以答案是确定的，而且完全没有碰数据库。`); });
    init(); draw('已注册三个名字：alice、bob、carol', '每个名字把三个比特置为 1，位置由三个不同的哈希函数决定。先问问某个名字是否被占用，再注册几个，然后找一个误报。');
  };

  // ---- consistent hashing ------------------------------------------------------
  D.ring = el => {
    const SA = [20, 140, 260, 80, 200, 320], KA = [5, 35, 60, 95, 120, 150, 185, 215, 240, 275, 300, 335]; let n = 3, moved = [], msg = null;
    const owner = (k, cnt) => { const act = SA.slice(0, cnt).map((a, i) => [a, i]).sort((x, y) => x[0] - y[0]); return (act.find(s => s[0] >= KA[k]) || act[0])[1]; };
    const modOwner = (k, cnt) => (k * 7 + 3) % cnt;
    el.innerHTML = `<div class="hd">一致性哈希：加一台服务器，不用把一切重新洗牌</div><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="服务器和键分布在一个环上；每个键属于顺时针方向的下一台服务器"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><button class="btn primary" data-a="add">加一台服务器</button><button class="btn" data-a="del">减一台服务器</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const xy = (deg, r) => [190 + r * Math.sin(deg * Math.PI / 180), 125 - r * Math.cos(deg * Math.PI / 180)];
    function draw() { let o = `<circle class="frame" cx="190" cy="125" r="92"/>`;
      KA.forEach((a, k) => { const [x, y] = xy(a, 92), ow = owner(k, n); o += `<circle class="kdot${moved.includes(k) ? ' mv' : ''}" style="fill:${PAL[ow]}" cx="${x}" cy="${y}" r="7"/>`; });
      SA.slice(0, n).forEach((a, i) => { const [x, y] = xy(a, 92), [tx, ty] = xy(a, 116); o += `<rect class="srvn" style="fill:${PAL[i]}" x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5"/><text text-anchor="middle" x="${tx}" y="${ty + 4}">S${i + 1}</text>`; });
      o += `<text x="390" y="34">每台服务器的键数</text>`; SA.slice(0, n).forEach((_, i) => { const c = KA.filter((__, k) => owner(k, n) === i).length; o += `<rect class="srvn" style="fill:${PAL[i]}" x="390" y="${48 + i * 28}" width="${14 + c * 22}" height="18" rx="5"/><text class="sub" x="${412 + c * 22}" y="${61 + i * 28}">S${i + 1}: ${c}</text>`; });
      o += `<text class="sub" x="390" y="218">每个圆点是一个缓存项；</text><text class="sub" x="390" y="234">它属于顺时针方向的下一台服务器</text>`;
      svg.innerHTML = o; cap.innerHTML = msg || '<b>十二个缓存项，三台服务器</b>服务器和键都被哈希到同一个环上。一个键属于顺时针方向遇到的第一台服务器。加一台或减一台服务器，数数有多少个键换了归属。'; out.textContent = `${n} 台服务器`; }
    el.addEventListener('click', ev => { const a = ev.target.dataset && ev.target.dataset.a; if (!a) return; const old = n; if (a === 'add' && n < 6) n++; if (a === 'del' && n > 2) n--; if (n === old) return;
      moved = KA.map((_, k) => k).filter(k => owner(k, old) !== owner(k, n)); const naive = KA.filter((_, k) => modOwner(k, old) !== modOwner(k, n)).length;
      msg = `<b>${n > old ? '新增 S' + n : '移除 S' + old}：12 个键里有 ${moved.length} 个换了位置</b>只有紧挨着变动处那段弧上的键换了归属（带圈的）。如果用最直观的方案“键的编号对服务器数量取模”，从 ${old} 台变成 ${n} 台服务器会挪动 <strong>12 个里的 ${naive} 个</strong>，一下子清空大部分缓存，并把这些流量压到数据库上。真实的系统会把每台服务器放在环上的很多个点，让负载更均匀。`; draw(); });
    draw();
  };

  // ---- backtracking ---------------------------------------------------------
  D.queens = el => stepper(el, { hd: '回溯：尝试，走进死胡同，撤销，再试下一个', vb: [720, 236], label: '一个六乘六的棋盘，皇后一行一行地放上去', ms: 170, frames() {
    const N = 6, cols = [], F = []; let tries = 0, backs = 0;
    const clash = (r, c) => cols.findIndex((cc, rr) => cc === c || Math.abs(cc - c) === Math.abs(rr - r));
    const pic = (tr, bad, t, m) => { let o = ''; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const q = cols[r] === c, isTry = tr && tr[0] === r && tr[1] === c; o += `<rect class="sq${(r + c) % 2 ? ' dk' : ''}${isTry ? (bad ? ' bad' : ' good') : ''}${tr && bad && tr[2] === r && q ? ' bad' : ''}" x="${250 + c * 36}" y="${10 + r * 36}" width="36" height="36"/>${q || isTry ? `<text class="qn" text-anchor="middle" x="${268 + c * 36}" y="${35 + r * 36}">♛</text>` : ''}`; }
      o += `<text class="sub" x="20" y="40">尝试的摆法：${tries}</text><text class="sub" x="20" y="60">回退的次数：${backs}</text><text class="sub" x="500" y="40">所有可能的棋盘：</text><text class="sub" x="500" y="60">46,656</text>`; F.push({ svg: o, t, m }); };
    pic(null, false, '放六个皇后，让它们互不攻击', '每行一个皇后。一行一行来：把皇后放在第一个安全的列；如果某一行没有安全的列，就退回去挪动上一个皇后。');
    (function solve(r) { if (r === N) return true; for (let c = 0; c < N; c++) { tries++; const k = clash(r, c); if (k >= 0) { pic([r, c, k], true, `第 ${r + 1} 行，第 ${c + 1} 列：会被攻击`, '立刻否决，连同所有以这种方式开局的棋盘一起否决。尽早砍掉整条分支，叫做剪枝。'); continue; }
        cols[r] = c; pic([r, c], false, `第 ${r + 1} 行，第 ${c + 1} 列：安全，继续`, '暂时留下它，去试下一行。'); if (solve(r + 1)) return true; cols.pop(); backs++; pic(null, false, `第 ${r + 1} 行往下是死胡同：把这个皇后拿回来`, '再往下没有一列行得通，所以这个选择是错的。撤销它，试下一列。'); } return false; })(0);
    pic(null, false, `试了 ${tries} 种摆法就解出来了，而不是 46,656 个棋盘`, '回溯就是带撤销的、有条理的试错。它能解数独、排课表、排座位和依赖版本冲突。最坏情况仍然是指数级的，所以它适合大多数错误选择很快就会失败的问题。遇到大型排程问题，你应该把规则交给约束求解器，它做这件事要聪明得多。');
    return F; } }).stop;

  // ---- edit distance ----------------------------------------------------------
  D.editDist = el => {
    let a = 'kitten', b = 'sitting';
    const st = stepper(el, { hd: '编辑距离：两个单词差多远？', vb: [720, 262], label: '一张逐格填写的表；每一格是把一个单词的开头变成另一个单词的开头所需的代价', ms: 260,
      top: `<div class="ctl"><label>从 <input type="text" data-s="a" value="kitten" maxlength="7" style="width:110px"></label><label>变成 <input type="text" data-s="b" value="sitting" maxlength="7" style="width:110px"></label></div>`,
      frames() { const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : null)), F = [], cw = 46, ch = 28, x0 = 360 - (m + 2) * cw / 2;
        const pic = (ci, cj, path, t, mm) => { let o = ''; for (let j = 0; j <= m; j++) o += `<text text-anchor="middle" x="${x0 + (j + 1.5) * cw}" y="20">${j ? esc(b[j - 1]) : '∅'}</text>`;
          for (let i = 0; i <= n; i++) { o += `<text text-anchor="middle" x="${x0 + cw / 2}" y="${48 + i * ch}">${i ? esc(a[i - 1]) : '∅'}</text>`; for (let j = 0; j <= m; j++) { const cur = i === ci && j === cj, src = ci !== null && ((i === ci - 1 && j === cj) || (i === ci && j === cj - 1) || (i === ci - 1 && j === cj - 1)), onp = path && path.some(p => p[0] === i && p[1] === j);
            o += `<rect class="dp${cur || onp ? ' cur' : src ? ' src' : ''}" x="${x0 + (j + 1) * cw + 2}" y="${30 + i * ch}" width="${cw - 4}" height="${ch - 4}" rx="5"/><text text-anchor="middle" x="${x0 + (j + 1.5) * cw}" y="${47 + i * ch}">${T[i][j] === null ? '' : T[i][j]}</text>`; } } F.push({ svg: o, t, m: mm }); };
        pic(null, null, null, `用最少的单字母编辑把“${a}”变成“${b}”`, '一次编辑是指插入、删除或替换一个字母。第一行和第一列很简单：把空串变成 "sit" 需要三次插入。其余每一格都由它已经能看到的三个邻格算出来。');
        for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const same = a[i - 1] === b[j - 1], d = T[i - 1][j - 1] + (same ? 0 : 1), up = T[i - 1][j] + 1, lf = T[i][j - 1] + 1; T[i][j] = Math.min(d, up, lf);
          pic(i, j, null, `“${a.slice(0, i)}” → “${b.slice(0, j)}” 的代价是 ${T[i][j]}`, same ? `字母相同（${esc(a[i - 1])}），所以直接照抄对角线上的邻格，不加代价。` : `字母不同。取三者中最便宜的：替换（对角线 ${T[i - 1][j - 1]} + 1）、删除（上方 ${T[i - 1][j]} + 1）、插入（左侧 ${T[i][j - 1]} + 1）。`); }
        const path = []; let i = n, j = m; while (i > 0 || j > 0) { path.push([i, j]); if (i > 0 && j > 0 && T[i][j] === T[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { i--; j--; } else if (i > 0 && T[i][j] === T[i - 1][j] + 1) i--; else j--; } path.push([0, 0]);
        pic(null, null, path, `答案：${T[n][m]} 次编辑${T[n][m] === 1 ? '' : ''}`, `右下角那一格就是答案，而一路回到左上角的高亮轨迹就是具体的编辑步骤。这张表有 ${n} × ${m} 格，每格的工作量是常数：O(n·m)。拼写检查器就是这样挑选建议的，<code>git diff</code> 就是这样对齐两个文件的，DNA 序列也是这样比较的。这就是动态规划：每一格都复用了更小问题的答案。`);
        return F; } });
    el.querySelectorAll('[data-s]').forEach(inp => inp.addEventListener('input', () => { const v = inp.value.toLowerCase().replace(/[^a-z]/g, '').slice(0, 7) || 'a'; if (inp.dataset.s === 'a') a = v; else b = v; st.reset(); }));
    return st.stop;
  };

  // ---- greedy interval scheduling -------------------------------------------
  D.intervals = el => stepper(el, { hd: '贪心：一间会议室里安排最多的会议', vb: [720, 236], label: '八个会议申请，在时间轴上画成横条', ms: 1800, frames() {
    const M = [['A', 0, 9], ['B', 1, 3], ['C', 2, 5], ['D', 4, 7], ['E', 6, 9], ['F', 8, 10], ['G', 5, 8], ['H', 9, 12]], F = [], took = [], skip = []; let end = -1;
    const pic = (cur, t, m) => { let o = ''; for (let h = 0; h <= 12; h++) o += `<line class="tick" x1="${70 + h * 50}" y1="14" x2="${70 + h * 50}" y2="212"/><text class="sub" text-anchor="middle" x="${70 + h * 50}" y="228">${h + 8}:00</text>`;
      M.forEach((q, k) => { o += `<rect class="iv${took.includes(q[0]) ? ' take' : skip.includes(q[0]) ? ' skip' : ''}${cur === q[0] ? ' cur' : ''}" x="${70 + q[1] * 50}" y="${18 + k * 24}" width="${(q[2] - q[1]) * 50}" height="19" rx="6"/><text x="${52}" y="${32 + k * 24}">${q[0]}</text>`; });
      if (end >= 0) o += `<line class="edge on" x1="${70 + end * 50}" y1="10" x2="${70 + end * 50}" y2="214"/>`; F.push({ svg: o, t, m }); };
    pic(null, '一间会议室，八个申请。尽可能多地接受', '穷举所有组合，八个会议有 256 种可能，二十个会议就超过一百万种。有一条规则，只扫一遍就能得到正确结果。');
    M.slice().sort((x, y) => x[2] - y[2]).forEach(q => { if (q[1] >= end) { took.push(q[0]); end = q[2]; pic(q[0], `剩下的里面 ${q[0]} 结束得最早：接受`, `会议室现在一直占用到 ${end + 8}:00。每次都选最早把会议室腾出来的那个，给其他会议留下的时间就最多。`); } else { skip.push(q[0]); pic(q[0], `${q[0]} 在会议室空出来之前就开始：拒绝`, '它和一个已经接受的会议重叠。'); } });
    pic(null, `接受了 ${took.length} 个：${took.join(', ')}`, '按结束时间排序，然后扫一遍：O(n log n)。如果改成从最早的申请开始，就会接受 A，它把会议室占了整个上午，只剩下再排两个会议的空间。贪心方法又快又简单，但只有当有人证明过这条规则时才是正确的。用面额古怪的硬币找零，就是贪心规则失效的经典例子。');
    return F; } }).stop;

  // ---- nearest neighbours -------------------------------------------------------
  D.knn = el => {
    const pts = [], names = ['退款问题', '配送问题', '登录问题', '账单问题'], cen = [[150, 70], [470, 60], [210, 185], [560, 180]]; let sd = 11; const rnd = () => { sd = (sd * 1103515245 + 12345) % 2147483648; return sd / 2147483648; };
    cen.forEach((c, g) => { for (let k = 0; k < 11; k++) pts.push([c[0] + (rnd() - 0.5) * 190, c[1] + (rnd() - 0.5) * 100, g]); });
    let q = [300, 120], idx = false; const CS = 100;
    el.innerHTML = `<div class="hd">最近邻：找出意思相近的东西</div><div class="scroll"><svg class="dg" viewBox="0 0 720 250" role="img" aria-label="四十四个圆点分成四簇；点击可以放置一个问题，并找出最近的三个圆点" style="cursor:crosshair"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><label><input type="checkbox" data-idx> 使用索引（近似搜索）</label><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    const d2 = p => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    function draw() { const cx = Math.floor(q[0] / CS), cy = Math.floor(q[1] / CS), inCell = p => Math.abs(Math.floor(p[0] / CS) - cx) <= 1 && Math.abs(Math.floor(p[1] / CS) - cy) <= 1;
      const cand = idx ? pts.filter(inCell) : pts, best = cand.slice().sort((x, y) => d2(x) - d2(y)).slice(0, 3), truth = pts.slice().sort((x, y) => d2(x) - d2(y)).slice(0, 3), missed = truth.filter(p => !best.includes(p)).length;
      let o = ''; if (idx) { for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 3; gy++) o += `<rect class="cell${Math.abs(gx - cx) <= 1 && Math.abs(gy - cy) <= 1 ? ' in' : ''}" x="${gx * CS}" y="${gy * CS}" width="${CS}" height="${CS}"/>`; }
      best.forEach(p => { o += ln(q[0], q[1], p[0], p[1], true); });
      pts.forEach(p => { o += `<circle class="kdot${best.includes(p) ? ' mv' : ''}${idx && !inCell(p) ? ' off' : ''}" style="fill:${PAL[p[2]]}" cx="${p[0]}" cy="${p[1]}" r="6"/>`; });
      cen.forEach((c, g) => { o += `<text class="sub halo" text-anchor="middle" x="${c[0]}" y="${g < 2 ? 13 : 245}">${names[g]}</text>`; });
      o += `<circle class="qpt" cx="${q[0]}" cy="${q[1]}" r="9"/><text class="sub halo" x="${q[0] + 13}" y="${q[1] - 10}">新问题</text>`;
      svg.innerHTML = o; const votes = best.map(p => p[2]), top = votes.sort((x, y) => votes.filter(v => v === y).length - votes.filter(v => v === x).length)[0];
      cap.innerHTML = idx ? `<b>索引：只和 ${pts.length} 项中的 ${cand.length} 项做了比较${missed ? '，漏掉了 ' + missed + ' 个真正的近邻' + (missed > 1 ? '' : '') : ''}</b>空间事先被切成若干区域，只搜索问题附近的区域。${missed ? '有一个更近的项恰好落在区域边界的另一侧。这就是“近似”的含义：用一点点准确度换来大幅度的提速。' : '和全量搜索的答案相同，工作量却只是一小部分。'}真实的索引（HNSW、IVF）把这个思路用在几百个维度上，能在几毫秒内搜索几百万项。`
        : `<b>全量搜索：和全部 ${pts.length} 项做了比较。最近的大多是${best.length ? names[top] : '—'}</b>每个圆点是一篇被转换成数字（embedding）的文档，意思相近的文档会挨得很近。语义搜索、推荐，以及为 AI 回答做的检索，靠的都是找出最近的圆点。逐项检查的结果是精确的，每个问题 O(n)：一万项没问题，一千万项就太慢了。点击任意位置可以移动问题。`;
      out.textContent = `${cand.length} 次距离计算`; }
    svg.addEventListener('click', ev => { const r = svg.getBoundingClientRect(); if (!r.width || ev.clientX === undefined) return; q = [(ev.clientX - r.left) * 720 / r.width, (ev.clientY - r.top) * 250 / r.height]; draw(); });
    el.querySelector('[data-idx]').addEventListener('change', ev => { idx = ev.target.checked; draw(); });
    draw();
  };

  // ---- Merkle tree ----------------------------------------------------------
  D.merkle = el => {
    const ver = [1, 1, 1, 1, 1, 1, 1, 1]; let hot = [], timer = null, msg = null;
    const hx = s2 => ('000' + (hash(s2, 5381) % 65536).toString(16)).slice(-4);
    el.innerHTML = `<div class="hd">默克尔树（Merkle tree）：一大堆数据，只用一个指纹</div><div class="scroll"><svg class="dg" viewBox="0 0 720 240" role="img" aria-label="底部是八个数据块，指纹两两合并，一直到唯一的根" style="cursor:pointer"></svg></div><div class="cap" aria-live="polite"></div>
      <div class="ctl"><span>点击底部任意一个块，可以修改它的内容。</span><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output');
    function levels() { const L = [ver.map((v, k) => hx('block' + k + 'v' + v))]; while (L[L.length - 1].length > 1) { const p = L[L.length - 1]; L.push(p.filter((_, k) => k % 2 === 0).map((h, k) => hx(h + p[2 * k + 1]))); } return L; }
    function draw() { const L = levels(); let o = '', k = ''; const X = (lv, i) => 45 + (i + 0.5) * (630 / L[lv].length), Y = lv => 200 - lv * 52;
      L.forEach((row, lv) => row.forEach((h, i) => { if (lv < L.length - 1) k += ln(X(lv, i), Y(lv) - 16, X(lv + 1, i >> 1), Y(lv + 1) + 16, hot.some(q => q[0] === lv && q[1] === i)); o += `<g data-b="${lv === 0 ? i : ''}">${box(X(lv, i) - 34, Y(lv) - 16, 68, 32, h, hot.some(q => q[0] === lv && q[1] === i), lv === 0 ? '块 ' + (i + 1) : lv === L.length - 1 ? '根' : null)}</g>`; }));
      svg.innerHTML = k + o; out.textContent = `根 ${L[L.length - 1][0]}`;
      cap.innerHTML = msg || '<b>八块数据，一个根指纹</b>每个块被哈希成一个很短的指纹。指纹两两合在一起再哈希，结果再两两哈希，直到只剩一个。如果两份数据的根相同，那么每个块都完全一样，而你比较的只是 4 个字符，不是几个 GB。'; }
    svg.addEventListener('click', ev => { const g = ev.target.closest && ev.target.closest('g[data-b]'); if (!g || g.dataset.b === '') return; const i = +g.dataset.b; ver[i]++; clearInterval(timer); let lv = 0; hot = [[0, i]];
      msg = `<b>块 ${i + 1} 变了，所以它的指纹也变了</b>现在看这个变化如何一路向上传。`; draw();
      timer = setInterval(() => { lv++; hot.push([lv, i >> lv]); if (lv >= 3) { clearInterval(timer); msg = `<b>根不一样了：有东西变了</b>15 个指纹里只重新计算了 4 个，每层一个：O(log n)。要找出两份数据之间<em>哪一个</em>块不同，就从根往下比较子节点，沿着不同的那一侧走：同样大约是 log n 步。Git 用它来判断两个 commit 之间改了什么，包管理器用它来校验下载，区块链用它来证明某笔交易在某个区块里。`; } draw(); }, 700); });
    draw(); return () => clearInterval(timer);
  };

  // ---- the chooser ----------------------------------------------------------
  const PICK = window.PATH_PICKS = [
    ['按精确的键查找某个东西', '哈希表', '平均 O(1)', '查找时间不随数据量增长。', '没有顺序：它回答不了“A 到 F 之间的所有项”。', 'hash'],
    ['在有序数据里找一个值或一个阈值', '二分查找', 'O(log n)', '每一步排除掉剩下的一半。', '数据必须已经排好序。', 'search'],
    ['数据在变化时保持有序；按范围查询', '平衡树 (B 树索引)', 'O(log n)', '插入、查找和“下一个更大的”都一直很快。', '做单纯的精确查找时比哈希表慢。', 'structures'],
    ['总是取出最紧急的那一项，或者前 k 项', '堆 (优先队列)', '每次更新 O(log n)', '最优的那一项永远在顶上。', '没法快速查找任意一项。', 'graphs'],
    ['自动补全，或任何按前缀查找的事', '字典树 (Trie)', 'O(前缀长度)', '速度取决于输入了什么，而不是有多少个单词。', '比普通的单词列表占用更多内存。', 'strings'],
    ['衡量两段文本相差多少', '编辑距离 (动态规划)', 'O(n·m)', '既给出最少的编辑次数，也给出具体的编辑步骤。', '要和几百万个字符串逐一比较时太慢。', 'strings'],
    ['序列里最好的一段，或者“最近 N 分钟”', '滑动窗口', 'O(n)', '每一项只进出窗口各一次。', '需要一条规则来决定窗口何时必须收缩。', 'window'],
    ['从 A 到 B 的最少步数', '广度优先搜索', 'O(V + E)', '一圈一圈地探索，所以第一次到达就是最短的。', '不看代价：每一步都算一样。', 'paths'],
    ['每一步代价不同时的最便宜路线', 'Dijkstra (有启发信息时用 A*)', 'O((V + E) log V)', '总是从已知最便宜的路线继续延伸。', '代价不能为负。', 'paths'],
    ['连接不断到来时，这两个是否连通？', '并查集 (Union-find)', '每次操作接近 O(1)', '合并分组，从不需要重新搜索。', '分组合并后无法再拆开。', 'sets'],
    ['用最低的总代价把一切连起来', '最小生成树', 'O(E log E)', '先选最便宜且安全的连接，可以证明是最优的。', '不给出两点之间的最短路线。', 'sets'],
    ['把任务排成一个满足依赖关系的顺序', '拓扑排序', 'O(V + E)', '还能检测出循环依赖。', '只在没有环的时候才行得通。', 'order'],
    ['选出最多的互不重叠的项', '按最早结束时间贪心', 'O(n log n)', '排一次序，扫一遍。', '贪心规则只有针对该问题被证明过才可靠。', 'order'],
    ['通过尝试各种可能来满足一组规则', '回溯 (或约束求解器)', '最坏情况下指数级', '规则一被打破，就立刻放弃这条错误的路径。', '遇到规模大、约束松的问题仍然可能爆炸。', 'order'],
    ['同一个子问题反复出现', '动态规划 (记忆化)', '不同子问题的数量', '每个子问题只解一次，然后记住。', '那张表需要占用内存。', 'patterns'],
    ['用极少的内存回答“这个我以前见过吗？”', '布隆过滤器 (Bloom filter)', 'O(k) 次哈希，每项几个比特', '从不给出错误的“没有”。', '有一小部分错误的“有”；任何东西都无法删除。', 'scale'],
    ['把数据分散到时增时减的服务器上', '一致性哈希', '定位一个键 O(log n)', '服务器变动时，只有它相邻的键会被挪动。', '每台服务器需要很多个虚拟点才能均衡负载。', 'scale'],
    ['发现一个大数据集里哪些地方变了', '默克尔树 (Merkle tree)', '每次改动 O(log n)', '一个根指纹代表全部数据。', '每次写入都要更新一条路径上的指纹。', 'scale'],
    ['找出意思相近的东西', '向量索引 (最近邻)', '大约 O(log n)，近似', '几毫秒内搜索几百万个 embedding。', '是近似的：可能漏掉真正的近邻。', 'scale'],
    ['不让缓存无限增长', 'LRU 缓存', 'O(1)', '淘汰最久没有用过的项。', '旧的项被随机访问时不适合。', 'aitdd']
  ];
  D.chooser = el => {
    let i = 0, all = false;
    el.innerHTML = `<div class="hd">你需要做什么？</div><div class="chips">${PICK.map((p, k) => `<button class="btn chip" data-k="${k}">${esc(p[0])}</button>`).join('')}</div><div class="pickcard" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="all">用表格显示整张对照图</button></div><div class="tablewrap" data-t hidden><table class="plan"><tr><th>当你需要…</th><th>选择</th><th>代价</th><th>注意</th></tr>${PICK.map(p => `<tr><td>${esc(p[0])}</td><td><b>${esc(p[1])}</b></td><td class="mono">${esc(p[2])}</td><td>${esc(p[4])}</td></tr>`).join('')}</table></div>`;
    const card = el.querySelector('.pickcard');
    function draw() { const p = PICK[i]; el.querySelectorAll('[data-k]').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      card.innerHTML = `<div><span class="eyebrow">选择</span><b class="pk">${esc(p[1])}</b><span class="mono">${esc(p[2])}</span></div><div><span class="eyebrow">为什么合适</span><p>${esc(p[3])}</p></div><div><span class="eyebrow">注意</span><p>${esc(p[4])}</p></div>
        <div><span class="eyebrow">告诉代理</span><p>“这里用${esc(/^[AEIOU]/.test(p[1]) && !/^Union/.test(p[1]) ? '' : '')}${esc(p[1].toLowerCase().replace(/ \(.*\)/, ''))}。数据增长时，它的代价必须保持在：${esc(p[2])}；加一个做不到就会失败的测试。”</p></div>
        <a href="#" data-jump="l-${p[5]}">看动画演示 →</a>`; }
    el.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.k) { i = +b.dataset.k; draw(); } if (b.dataset.a === 'all') { all = !all; el.querySelector('[data-t]').hidden = !all; b.textContent = all ? '隐藏表格' : '用表格显示整张对照图'; } });
    draw();
  };
})();
