// Interactive demos. Each entry takes (el, ctx) and may return a cleanup function.
// ctx = { state, save } so a demo can keep a learner's input between visits.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 0;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- generic step-through diagram -------------------------------------
  // cfg: { w, h, nodes:[{id,x,y,w,h,label,sub}], edges:[{id,from,to,label}],
  //        steps:[{title,text,nodes:[],edges:[],show:[],log}] , frames:[{x,y,w,h,label}] }
  function flow(el, cfg) {
    const id = 'fl' + (++uid);
    let i = 0, timer = null;
    el.innerHTML = `<div class="scroll"><svg class="dg" viewBox="0 0 ${cfg.w} ${cfg.h}" role="img" aria-label="${esc(cfg.label)}"></svg></div>
      <div class="cap" aria-live="polite"></div>
      ${cfg.steps.some(s => s.log) ? '<div class="tracelog"></div>' : ''}
      <div class="ctl"><button class="btn" data-a="prev">上一步</button><button class="btn primary" data-a="next">下一步</button>
      <button class="btn" data-a="play">播放</button><output></output></div>`;
    const svg = el.querySelector('svg'), cap = el.querySelector('.cap'), out = el.querySelector('output'), log = el.querySelector('.tracelog');
    const N = Object.fromEntries(cfg.nodes.map(n => [n.id, Object.assign({ w: 110, h: 44 }, n)]));
    function anchor(a, b) {
      const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
      const dx = bx - ax, dy = by - ay;
      if (Math.abs(dx) * (a.h + b.h) >= Math.abs(dy) * (a.w + b.w)) {
        return dx > 0 ? [a.x + a.w, ay, b.x - 7, by] : [a.x, ay, b.x + b.w + 7, by];
      }
      return dy > 0 ? [ax, a.y + a.h, bx, b.y - 7] : [ax, a.y, bx, b.y + b.h + 7];
    }
    function draw() {
      const s = cfg.steps[i];
      const vis = n => !s.show || s.show.includes(n);
      let h = `<defs><marker id="${id}a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker>
        <marker id="${id}b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk-on" d="M0 0L10 5L0 10z"/></marker></defs>`;
      (cfg.frames || []).forEach(f => {
        if (f.show && !f.show.includes(i)) return;
        h += `<rect class="frame" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="10"/><text class="sub" x="${f.x + 10}" y="${f.y + 16}">${esc(f.label)}</text>`;
      });
      cfg.edges.forEach(e => {
        if (!vis(e.from) || !vis(e.to)) return;
        const on = (s.edges || []).includes(e.id);
        if (e.elbow) { // leave the side of `from`, travel level, then turn up or down into `to`
          const a = N[e.from], b = N[e.to], ay = a.y + a.h / 2, bx = b.x + b.w / 2, left = bx < a.x;
          const sx = left ? a.x : a.x + a.w, ty = ay > b.y ? b.y + b.h + 7 : b.y - 7;
          h += `<path class="edge${on ? ' on' : ''}" d="M${sx} ${ay} H${bx} V${ty}" marker-end="url(#${id}${on ? 'b' : 'a'})"/>`;
          if (e.label) h += `<text class="elabel${on ? ' on' : ''}" text-anchor="middle" x="${(sx + bx) / 2}" y="${ay - 6}">${esc(e.label)}</text>`;
          return;
        }
        const [x1, y1, x2, y2] = anchor(N[e.from], N[e.to]);
        const off = e.off || 0, horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1);
        const p = horiz ? [x1, y1 + off, x2, y2 + off] : [x1 + off, y1, x2 + off, y2];
        h += `<line class="edge${on ? ' on' : ''}" x1="${p[0]}" y1="${p[1]}" x2="${p[2]}" y2="${p[3]}" marker-end="url(#${id}${on ? 'b' : 'a'})"/>`;
        if (e.label) h += `<text class="elabel${on ? ' on' : ''}" text-anchor="${horiz ? 'middle' : 'start'}" x="${(p[0] + p[2]) / 2 + (horiz ? 0 : 6)}" y="${(p[1] + p[3]) / 2 + (horiz ? (off > 0 ? 14 : -6) : 4)}">${esc(e.label)}</text>`;
      });
      cfg.nodes.forEach(n0 => {
        const n = N[n0.id]; if (!vis(n.id)) return;
        const on = (s.nodes || []).includes(n.id);
        h += `<rect class="box${on ? ' on' : ''}" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8"/>
          <text text-anchor="middle" x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + (n.sub ? -2 : 4)}">${esc(n.label)}</text>`;
        if (n.sub) h += `<text class="sub" text-anchor="middle" x="${n.x + n.w / 2}" y="${n.y + n.h / 2 + 13}">${esc(n.sub)}</text>`;
      });
      svg.innerHTML = h;
      cap.innerHTML = `<b>${esc(s.title)}</b>${s.text}`;
      out.textContent = `${i + 1} / ${cfg.steps.length}`;
      if (log) log.innerHTML = cfg.steps.slice(0, i + 1).filter(x => x.log).map(x => `<div>${esc(x.log)}</div>`).join('');
      el.querySelector('[data-a=prev]').disabled = i === 0;
      el.querySelector('[data-a=next]').disabled = i === cfg.steps.length - 1;
    }
    function stop() { clearInterval(timer); timer = null; el.querySelector('[data-a=play]').textContent = '播放'; }
    el.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      if (a === 'prev') { stop(); i = Math.max(0, i - 1); }
      if (a === 'next') { stop(); i = Math.min(cfg.steps.length - 1, i + 1); }
      if (a === 'play') {
        if (timer) { stop(); return; }
        if (i === cfg.steps.length - 1) i = 0;
        e.target.textContent = '暂停';
        timer = setInterval(() => { if (i >= cfg.steps.length - 1) { stop(); return; } i++; draw(); }, 2200);
      }
      draw();
    });
    draw();
    return stop;
  }

  const D = {};

  // ---- stage 0 ------------------------------------------------------------
  D.spacing = el => {
    let mode = 'spaced';
    const W = 640, H = 240, L = 44, B = 200, T = 18, R = 620, days = 30;
    const x = d => L + (R - L) * d / days, y = r => B - (B - T) * r;
    function curve(reviews) {
      let pts = [], S = 1.6, last = 0, rv = reviews.slice(), end = 0;
      for (let d = 0; d <= days; d += 0.25) {
        if (rv.length && d >= rv[0]) { last = rv.shift(); S *= 2.3; }
        end = Math.exp(-(d - last) / S);
        pts.push(`${x(d).toFixed(1)},${y(end).toFixed(1)}`);
      }
      return { pts: pts.join(' '), end };
    }
    function draw() {
      const cram = curve([]), sp = curve([1, 4, 10, 21]);
      const a = mode === 'spaced' ? sp : cram;
      el.innerHTML = `<div class="hd">试一试：一次长时间学习，还是四次短的提取练习</div>
        <div class="ctl"><button class="btn" data-m="cram" aria-pressed="${mode === 'cram'}">集中猛学一次</button>
        <button class="btn" data-m="spaced" aria-pressed="${mode === 'spaced'}">在第 1、4、10、21 天做提取练习</button></div>
        <div class="scroll"><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="一次集中学习与四次间隔提取练习在 30 天内的记忆保持对比">
        <line class="edge" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="edge" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>
        <text class="sub" x="${L - 6}" y="${T + 4}" text-anchor="end">100%</text><text class="sub" x="${L - 6}" y="${B + 4}" text-anchor="end">0</text>
        ${[0, 10, 20, 30].map(d => `<text class="sub" x="${x(d)}" y="${B + 18}" text-anchor="middle">第 ${d} 天</text>`).join('')}
        <polyline points="${(mode === 'spaced' ? cram : sp).pts}" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>
        <polyline points="${a.pts}" fill="none" stroke="var(--line)" stroke-width="3"/>
        <circle cx="${x(days)}" cy="${y(a.end)}" r="5" fill="var(--line)"/>
        <text x="${x(days) - 10}" y="${y(a.end) - 10}" text-anchor="end">第 30 天还剩 ${Math.round(a.end * 100)}%</text>
        </svg></div>
        <figcaption>间隔效应的示意模型，按指数遗忘曲线绘制，每次成功的提取都会让之后的遗忘变慢。曲线的形状有研究支持；具体的百分比不是测量值。</figcaption>`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; draw(); } });
    draw();
  };

  D.radar = (el, ctx) => {
    const axes = ctx.axes;
    const lv = ['从没接触过', '知道这些词', '在帮助下做过', '能独立完成', '能教别人'];
    const sk = ctx.state.skill;
    el.innerHTML = `<div class="hd">你现在处在什么水平？</div><div class="two"><div class="sliders">${axes.map(a =>
      `<label for="sk-${a.id}">${esc(a.label)}<output id="sko-${a.id}"></output><input type="range" id="sk-${a.id}" min="0" max="4" step="1" value="${sk[a.id] ?? 1}"></label>`).join('')}</div>
      <svg class="dg" style="min-width:0" viewBox="0 0 320 300" role="img" aria-label="你在各个领域自评水平的雷达图"></svg></div>
      <div class="verdict" aria-live="polite"></div>
      <figcaption>你的评分会和学习进度一起保存。请按不打开 AI 助手时你能做到的程度来评。</figcaption>`;
    const svg = el.querySelector('svg'), verdict = el.querySelector('.verdict');
    function draw() {
      const cx = 160, cy = 150, R = 105, n = axes.length;
      const pt = (k, v) => { const a = -Math.PI / 2 + k * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
      let h = '';
      [0.25, 0.5, 0.75, 1].forEach(r => h += `<polygon points="${axes.map((_, k) => pt(k, r).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="currentColor" opacity=".18"/>`);
      const vals = axes.map(a => +(document.getElementById('sk-' + a.id).value));
      axes.forEach((a, k) => {
        const [lx, ly] = pt(k, 1.17);
        h += `<line x1="${cx}" y1="${cy}" x2="${pt(k, 1)[0]}" y2="${pt(k, 1)[1]}" stroke="currentColor" opacity=".18"/>
          <text class="sub" x="${lx}" y="${ly + 4}" text-anchor="middle">${esc(a.short)}</text>`;
        document.getElementById('sko-' + a.id).textContent = lv[vals[k]];
      });
      h += `<polygon points="${vals.map((v, k) => pt(k, Math.max(v, 0.15) / 4).map(z => z.toFixed(1)).join(',')).join(' ')}" fill="var(--signal)" fill-opacity=".22" stroke="var(--signal)" stroke-width="2.5"/>`;
      svg.innerHTML = h;
      const first = axes.findIndex((a, k) => vals[k] < 3);
      verdict.innerHTML = first < 0
        ? '你在每个领域都给自己评了“能独立完成”。直接去<a href="#capstone">结业项目</a>，用一个已经上线的产品来证明。'
        : `建议从这一章开始：<a href="#${axes[first].id}"><b>${esc(axes[first].label)}</b></a>，这是第一个你还不能独立完成的领域。前面的各章快速浏览一遍，并做它们的自测来确认。`;
    }
    el.addEventListener('input', e => {
      if (!e.target.id.startsWith('sk-')) return;
      sk[e.target.id.slice(3)] = +e.target.value; ctx.save(); draw();
    });
    draw();
  };

  // ---- stage 1 ------------------------------------------------------------
  D.callstack = el => {
    const steps = [
      { st: ['fact(4)'], ln: 1, t: 'main 调用 fact(4)。压入一个栈帧：里面保存着 n = 4 以及返回到哪里。' },
      { st: ['fact(4)', 'fact(3)'], ln: 3, t: 'fact(4) 要先知道 fact(3) 才能算完。它停在第 3 行，一个新的栈帧被压入。' },
      { st: ['fact(4)', 'fact(3)', 'fact(2)'], ln: 3, t: '又是同样的过程。每个栈帧有自己的 n。到现在还没有做任何乘法。' },
      { st: ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'], ln: 2, t: '基本情形：n 是 1，所以这次调用直接返回 1，不再递归。没有这一行，栈会一直增长，直到溢出。' },
      { st: ['fact(4)', 'fact(3)', 'fact(2) → 2 × 1 = 2'], ln: 3, t: 'fact(1) 被弹出。fact(2) 从暂停的地方继续，返回 2。' },
      { st: ['fact(4)', 'fact(3) → 3 × 2 = 6'], ln: 3, t: 'fact(2) 被弹出。fact(3) 返回 6。' },
      { st: ['fact(4) → 4 × 6 = 24'], ln: 3, t: 'fact(3) 被弹出。fact(4) 把 24 返回给 main，栈又空了。' }
    ];
    const code = ['function fact(n) {', '  if (n <= 1) return 1;', '  return n * fact(n - 1);', '}'];
    let i = 0;
    function draw() {
      const s = steps[i];
      el.innerHTML = `<div class="hd">单步执行一次递归调用</div><div class="stackwrap">
        <pre>${code.map((c, k) => k === s.ln - 1 ? `<b style="color:var(--line)">${esc(c)}   ◀</b>` : esc(c)).join('\n')}</pre>
        <div><div class="sub mono" style="margin-bottom:6px">调用栈（最上面的正在运行）</div><div class="stack">${s.st.map(f => `<div>${esc(f)}</div>`).join('')}</div></div></div>
        <div class="cap" aria-live="polite">${esc(s.t)}</div>
        <div class="ctl"><button class="btn" data-a="p" ${i === 0 ? 'disabled' : ''}>上一步</button><button class="btn primary" data-a="n" ${i === steps.length - 1 ? 'disabled' : ''}>下一步</button><output>${i + 1} / ${steps.length}</output></div>
        <figcaption>调用栈跟踪就是把这幅图打印出来：出错的栈帧、它的调用者、调用者的调用者。有些语言把最新的栈帧打印在最前面；Python 把它打印在最后。</figcaption>`;
    }
    el.addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'p') i--; if (a === 'n') i++; if (a) draw(); });
    draw();
  };

  // ---- stage 2 ------------------------------------------------------------
  D.bigO = el => {
    const rows = [
      ['O(1)', '哈希查找', n => 0],
      ['O(log n)', '二分查找', n => Math.log10(Math.max(1, Math.log2(n)))],
      ['O(n)', '遍历一次', n => Math.log10(n)],
      ['O(n log n)', '好的排序', n => Math.log10(n * Math.max(1, Math.log2(n)))],
      ['O(n²)', '嵌套循环', n => 2 * Math.log10(n)],
      ['O(2ⁿ)', '所有子集', n => n * 0.30103]
    ];
    const fmtT = l => { // l = log10(seconds)
      if (l > 17.6) return '比宇宙存在的时间还长';
      const s = Math.pow(10, l);
      if (s < 1e-6) return '不到 1 微秒';
      if (s < 1e-3) return (s * 1e6).toFixed(0) + ' µs';
      if (s < 1) return (s * 1e3).toFixed(0) + ' ms';
      if (s < 120) return s.toFixed(1) + ' s';
      if (s < 7200) return (s / 60).toFixed(0) + ' 分钟';
      if (s < 172800) return (s / 3600).toFixed(0) + ' 小时';
      if (s < 3.15e7 * 2) return (s / 86400).toFixed(0) + ' 天';
      return Number((s / 3.15e7).toPrecision(2)).toLocaleString('en-US') + ' 年';
    };
    el.innerHTML = `<div class="hd">拖动 n，看各条曲线怎样拉开差距</div>
      <div class="ctl"><label for="bigo-n">输入规模 n <input type="range" id="bigo-n" min="0" max="60" value="30"></label><output></output></div>
      <div class="bigo">${rows.map(r => `<div class="r"><b>${r[0]}</b><div class="tr"><i></i></div><span></span></div>`).join('')}</div>
      <figcaption>条形使用对数刻度：每向右一格，工作量是原来的 10 倍。时间按每秒 1 亿次简单操作估算。在 n = 1,000,000 时，n log n 与 n² 的差别，就是一眨眼与几个小时的差别。</figcaption>`;
    const out = el.querySelector('output'), rs = [...el.querySelectorAll('.r')];
    function draw() {
      const n = Math.round(Math.pow(10, el.querySelector('input').value / 10));
      out.textContent = 'n = ' + n.toLocaleString('en-US');
      rows.forEach((r, k) => {
        const l = r[2](n);
        rs[k].querySelector('i').style.width = Math.max(1.5, Math.min(100, l / 18 * 100)) + '%';
        rs[k].querySelector('span').textContent = r[1] + ' · ' + fmtT(l - 8);
      });
    }
    el.addEventListener('input', draw); draw();
  };

  D.searchRace = el => {
    const arr = Array.from({ length: 32 }, (_, k) => k * 3 + 2);
    let tgt = 27, timer = null;
    el.innerHTML = `<div class="hd">点任意一个数字把它设为目标，然后比一比</div>
      <div><div class="mono" style="margin-bottom:4px">线性查找：从左边起逐格检查 <output id="sr-lo"></output></div><div class="cells" data-r="lin"></div></div>
      <div><div class="mono" style="margin-bottom:4px">二分查找：每次把有序区间减半 <output id="sr-bo"></output></div><div class="cells" data-r="bin"></div></div>
      <div class="ctl"><button class="btn primary">开始比</button></div>
      <figcaption>对 32 个有序元素，二分查找最多需要 5 到 6 次检查；对一百万个元素大约需要 20 次。它之所以可行，只因为数据是有序的，数据库索引保持有序也是出于同一个原因。</figcaption>`;
    const lin = el.querySelector('[data-r=lin]'), bin = el.querySelector('[data-r=bin]');
    function paint(row, seen, cur, hit) {
      row.innerHTML = arr.map((v, k) => `<b data-k="${k}" class="${k === tgt ? 'tgt ' : ''}${hit === k ? 'hit' : cur === k ? 'cur' : seen.has(k) ? 'seen' : ''}">${v}</b>`).join('');
    }
    function reset() { clearInterval(timer); paint(lin, new Set(), -1, -1); paint(bin, new Set(), -1, -1); el.querySelector('#sr-lo').textContent = ''; el.querySelector('#sr-bo').textContent = ''; }
    function run() {
      reset();
      let li = 0, lo = 0, hi = arr.length - 1, ls = new Set(), bs = new Set(), ld = false, bd = false, lc = 0, bc = 0;
      const tick = () => {
        if (!ld) { lc++; if (li === tgt) { ld = true; paint(lin, ls, -1, li); } else { paint(lin, ls, li, -1); ls.add(li); li++; } el.querySelector('#sr-lo').textContent = `· ${lc} 次检查`; }
        if (!bd) {
          bc++; const mid = (lo + hi) >> 1;
          if (mid === tgt) { bd = true; paint(bin, bs, -1, mid); }
          else { paint(bin, bs, mid, -1); if (arr[mid] < arr[tgt]) { for (let k = lo; k <= mid; k++) bs.add(k); lo = mid + 1; } else { for (let k = mid; k <= hi; k++) bs.add(k); hi = mid - 1; } }
          el.querySelector('#sr-bo').textContent = `· ${bc} 次检查`;
        }
        if (ld && bd) clearInterval(timer);
      };
      tick(); timer = setInterval(tick, reduced() ? 0 : 380);
    }
    el.addEventListener('click', e => {
      if (e.target.dataset.k) { tgt = +e.target.dataset.k; reset(); }
      else if (e.target.classList.contains('btn')) run();
    });
    reset();
    return () => clearInterval(timer);
  };

  D.graphWalk = el => {
    const C = 17, Rw = 9, S = [4, 1], G = [4, 15];
    const walls = new Set();
    [[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [2, 9], [3, 9], [4, 9], [5, 9], [6, 9], [7, 9], [0, 12], [1, 12], [2, 12], [3, 12], [5, 12], [6, 12], [6, 13]].forEach(([r, c]) => walls.add(r * C + c));
    let mode = 'bfs', timer = null;
    el.innerHTML = `<div class="hd">同一个迷宫，两种探索方式</div>
      <div class="ctl"><button class="btn" data-m="bfs" aria-pressed="true">广度优先（队列）</button><button class="btn" data-m="dfs" aria-pressed="false">深度优先（栈）</button><button class="btn primary" data-a="run">开始探索</button></div>
      <div class="gridw"></div><div class="cap" aria-live="polite">绿色是起点，红色是终点，深色格子是墙。</div>
      <figcaption>广度优先像水波一样扩散，在无权图中保证找到最短路径。深度优先沿一条通道走到头再回退：占用内存更少，但不保证路径最短。依赖解析、路线规划和“你可能认识的人”，用的都是这两种遍历之一。</figcaption>`;
    const grid = el.querySelector('.gridw'), cap = el.querySelector('.cap');
    function paint(vis, path) {
      let h = '';
      for (let r = 0; r < Rw; r++) for (let c = 0; c < C; c++) {
        const k = r * C + c;
        h += `<i class="${walls.has(k) ? 'w' : r === S[0] && c === S[1] ? 's' : r === G[0] && c === G[1] ? 'g' : path.has(k) ? 'p' : vis.has(k) ? 'v' : ''}"></i>`;
      }
      grid.innerHTML = h;
    }
    function run() {
      clearInterval(timer);
      const start = S[0] * C + S[1], goal = G[0] * C + G[1];
      const prev = new Map([[start, -1]]), order = [], fr = [start], done = new Set();
      const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
      while (fr.length) {
        const cur = mode === 'bfs' ? fr.shift() : fr.pop();
        if (mode === 'dfs') { if (done.has(cur)) continue; done.add(cur); }
        order.push(cur); if (cur === goal) break;
        const r = (cur / C) | 0, c = cur % C;
        for (const [dr, dc] of dirs) {
          const nr = r + dr, nc = c + dc, k = nr * C + nc;
          if (nr < 0 || nc < 0 || nr >= Rw || nc >= C || walls.has(k)) continue;
          if (mode === 'bfs') { if (!prev.has(k)) { prev.set(k, cur); fr.push(k); } }
          else if (!done.has(k)) { prev.set(k, cur); fr.push(k); }
        }
      }
      const path = []; for (let k = goal; k !== -1 && k !== undefined; k = prev.get(k)) path.push(k);
      let i = 0; const vis = new Set();
      const fin = () => { paint(new Set(order), new Set(path)); cap.innerHTML = `<b>${mode === 'bfs' ? '广度优先' : '深度优先'}</b>探索了 ${order.length} 个格子，找到一条 ${path.length - 1} 步的路径${mode === 'bfs' ? '，这是最短的路径。' : '。再运行广度优先来对比。'}`; };
      if (reduced()) { fin(); return; }
      timer = setInterval(() => { if (i >= order.length) { clearInterval(timer); fin(); return; } vis.add(order[i++]); paint(vis, new Set()); }, 28);
    }
    el.addEventListener('click', e => {
      if (e.target.dataset.m) { mode = e.target.dataset.m; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode)); run(); }
      if (e.target.dataset.a === 'run') run();
    });
    paint(new Set(), new Set());
    return () => clearInterval(timer);
  };

  D.hashing = el => {
    const NB = 8, buckets = Array.from({ length: NB }, () => []);
    const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100003, 7);
    ['ana', 'li', 'omar', 'zoe', 'raj'].forEach(k => buckets[hash(k) % NB].push(k));
    let hot = -1, hotKey = '', msg = '已经存了五个键。存入你自己的键，或者查找一个。';
    function draw() {
      const n = buckets.reduce((a, b) => a + b.length, 0);
      el.querySelector('.buckets').innerHTML = buckets.map((b, k) => `<div class="b${k === hot ? ' on' : ''}"><b>${k}</b><div class="ch">${b.map(x => `<span class="chip${k === hot && x === hotKey ? ' on' : ''}">${esc(x)}</span>`).join('') || '<span class="sub mono" style="color:var(--muted)">空</span>'}</div></div>`).join('');
      el.querySelector('.cap').innerHTML = msg;
      el.querySelector('output').textContent = `${NB} 个桶中共 ${n} 个键 · 负载因子 ${(n / NB).toFixed(2)}`;
    }
    el.innerHTML = `<div class="hd">一个有八个桶的哈希表</div>
      <form class="ctl"><label for="hash-key">键 <input type="text" id="hash-key" maxlength="14" value="maya" autocomplete="off"></label>
      <button class="btn primary" data-a="add">存入</button><button class="btn" data-a="find" type="button">查找</button><output></output></form>
      <div class="buckets"></div><div class="cap" aria-live="polite"></div>
      <figcaption>哈希函数把键变成一个数字，这个数字选定一个桶，所以查找时直接跳到一个很短的列表，不必扫描全部。负载因子升高时，链会变长，查找会变慢；真实的哈希表会在这之前扩容。</figcaption>`;
    const inp = el.querySelector('input');
    function act(kind) {
      const k = inp.value.trim().toLowerCase(); if (!k) return;
      const h = hash(k), b = h % NB; hot = b; hotKey = k;
      const at = buckets[b].indexOf(k);
      if (kind === 'add') {
        if (at < 0) buckets[b].push(k);
        msg = `<b>hash("${esc(k)}") = ${h}</b>${h} mod ${NB} = ${b}，所以放进 ${b} 号桶${at >= 0 ? '（已经在里面了）' : buckets[b].length > 1 ? `。这个桶里原本已有 ${buckets[b].length - 1} 个键：这是一次冲突，用链表法解决。` : '。'}`;
      } else {
        msg = `<b>hash("${esc(k)}") = ${h} → ${b} 号桶</b>${at >= 0 ? `比较了 ${at + 1} 个键${at ? '' : ''}就找到了，而总共存了 ${buckets.reduce((a, x) => a + x.length, 0)} 个键。` : `没找到，只比较了那个桶里的 ${buckets[b].length} 个键${buckets[b].length === 1 ? '' : ''}。`}`;
      }
      draw();
    }
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); act('add'); });
    el.querySelector('[data-a=find]').addEventListener('click', () => act('find'));
    draw();
  };

  // ---- stage 3 ------------------------------------------------------------
  D.requestTrip = el => flow(el, {
    w: 760, h: 250, label: '一次网页请求从浏览器到数据库再返回的路径',
    nodes: [
      { id: 'br', x: 10, y: 100, w: 100, label: '浏览器' }, { id: 'dns', x: 150, y: 16, w: 110, label: 'DNS', sub: '域名 → IP' },
      { id: 'cdn', x: 300, y: 100, w: 110, label: 'CDN / 边缘', sub: 'TLS 在此终止' }, { id: 'app', x: 460, y: 100, w: 120, label: '应用服务器', sub: '你的代码' },
      { id: 'cache', x: 630, y: 16, w: 110, label: '缓存', sub: '内存' }, { id: 'db', x: 630, y: 180, w: 110, label: '数据库', sub: '磁盘' }
    ],
    edges: [
      { id: 'e1', from: 'br', to: 'dns', label: '查询' }, { id: 'e2', from: 'br', to: 'cdn', label: 'TCP + TLS，再 HTTP', off: -8 }, { id: 'e3', from: 'cdn', to: 'app', label: '转发', off: -8 },
      { id: 'e4', from: 'app', to: 'cache', label: 'get' }, { id: 'e5', from: 'app', to: 'db', label: 'SQL' },
      { id: 'e6', from: 'app', to: 'cdn', label: '响应', off: 8 }, { id: 'e7', from: 'cdn', to: 'br', label: 'HTML / JSON', off: 8 }
    ],
    steps: [
      { title: '1. 你按下回车', text: '浏览器把 URL 解析成协议（https）、主机名和路径。之后的一切，都是为了把这个名字变成屏幕上的字节。', nodes: ['br'] },
      { title: '2. DNS：找到地址', text: '解析器把主机名变成 IP 地址，通常直接取自缓存。DNS 应答慢了或错了，站点在你的代码运行之前就已经坏了。', nodes: ['br', 'dns'], edges: ['e1'] },
      { title: '3. 建立连接并加密', text: 'TCP 建立一条可靠、有序的数据流；TLS 证明服务器的身份并对数据流加密。这些握手要花几次往返，所以连接会被复用。', nodes: ['br', 'cdn'], edges: ['e2'] },
      { title: '4. HTTP 请求', text: '一个方法（GET、POST）、一个路径、若干请求头，可能还有请求体。HTTP 是无状态的：服务器只能从这次请求携带的东西（例如 cookie 或 token）知道你是谁。', nodes: ['cdn', 'app'], edges: ['e2', 'e3'] },
      { title: '5. 你的代码开始运行', text: '路由选出一个处理函数。它先做认证、校验输入，再去取数据。缓存能命中时，不到一毫秒就从内存里给出答案。', nodes: ['app', 'cache'], edges: ['e4'] },
      { title: '6. 数据库承担最难的部分', text: '缓存未命中时，查询进入数据库，数据库用索引避免读取每一行。大多数慢页面都慢在这里。', nodes: ['app', 'db'], edges: ['e5'] },
      { title: '7. 响应与渲染', text: '状态码、响应头和响应体原路返回。浏览器解析内容、再请求更多资源、运行 JavaScript 并绘制页面。用户感受到的是总时间，而不是其中某一跳。', nodes: ['app', 'cdn', 'br'], edges: ['e6', 'e7'] }
    ]
  });

  D.indexScan = el => {
    let key = 42, timer = null;
    const leaves = Array.from({ length: 16 }, (_, k) => [k * 4 + 1, k * 4 + 4]);
    el.innerHTML = `<div class="hd">在 64 行中找出一行，每个磁盘页存四行</div>
      <div class="ctl"><label for="ix-key">查找 id <input type="range" id="ix-key" min="1" max="64" value="42"></label><output></output>
      <button class="btn" data-a="scan">全表扫描</button><button class="btn primary" data-a="idx">使用索引</button></div>
      <div class="tree"><div class="lv" data-l="0" style="grid-template-columns:1fr;max-width:200px"></div><div class="lv" data-l="1" style="grid-template-columns:repeat(4,1fr)"></div><div class="lv" data-l="2" style="grid-template-columns:repeat(16,1fr)"></div></div>
      <div class="cap" aria-live="polite">上面两排是索引（一棵 B 树）。最下面一排是这张表的 16 个数据页。</div>
      <figcaption>每个方框是数据库必须读取的一个页。扫描会一页一页地读，直到找到那一行；B 树每一层只读一个页。64 行时是 3 次读取对最多 16 次。1 亿行时大约是 4 次读取对几百万次，所以缺少索引是查询慢最常见的原因。</figcaption>`;
    const out = el.querySelector('output'), cap = el.querySelector('.cap');
    function paint(on, hit) {
      el.querySelector('[data-l="0"]').innerHTML = `<div class="nd${on.has('r') ? ' on' : ''}">根：17 | 33 | 49</div>`;
      el.querySelector('[data-l="1"]').innerHTML = [0, 1, 2, 3].map(k => `<div class="nd${on.has('i' + k) ? ' on' : ''}">${k * 16 + 1}–${k * 16 + 16}</div>`).join('');
      el.querySelector('[data-l="2"]').innerHTML = leaves.map((l, k) => `<div class="nd${hit === k ? ' hit' : on.has('l' + k) ? ' on' : ''}">${l[0]}<br>${l[1]}</div>`).join('');
      out.textContent = 'id = ' + key;
    }
    function run(kind) {
      clearInterval(timer);
      const leaf = (key - 1) >> 2, seq = kind === 'idx' ? ['r', 'i' + ((key - 1) >> 4), 'l' + leaf] : Array.from({ length: leaf + 1 }, (_, k) => 'l' + k);
      const on = new Set(); let i = 0;
      const fin = () => { seq.forEach(s => on.add(s)); paint(on, leaf); cap.innerHTML = `<b>${kind === 'idx' ? '索引查找' : '全表扫描'}：读取 ${seq.length} 个页${seq.length > 1 ? '' : ''}</b>${kind === 'idx' ? '根节点、一个分支节点、一个叶子节点。代价随树的高度增长，而不是随表的大小增长。' : '命中之前的每一个页都被读出来又丢掉。表大一倍，工作量也大一倍。'}`; };
      if (reduced()) { fin(); return; }
      timer = setInterval(() => { if (i >= seq.length) { clearInterval(timer); fin(); return; } on.add(seq[i++]); paint(on, -1); }, kind === 'idx' ? 480 : 150);
    }
    el.addEventListener('input', e => { key = +e.target.value; clearInterval(timer); paint(new Set(), -1); });
    el.addEventListener('click', e => { if (e.target.dataset.a) run(e.target.dataset.a); });
    paint(new Set(), -1);
    return () => clearInterval(timer);
  };

  // ---- stage 4 ------------------------------------------------------------
  D.archStyles = el => {
    const mods = ['订单', '计费', '商品目录', '用户'];
    const info = {
      mono: ['大泥球', '一个可部署单元、一个数据库，任何代码都可以调用其他任何代码。起步很快。之后改起来越来越慢，因为每次改动都可能弄坏很远的地方。问题在于缺少边界，而不在于只有一个可部署单元。'],
      modular: ['模块化单体', '仍然是一个可部署单元和一台数据库服务器，但每个模块拥有自己的表，只能通过它的公开接口访问。你得到清晰的边界，同时保留进程内调用、单次部署和普通的事务。对新产品来说，这是合理的默认选择。'],
      micro: ['微服务', '每个服务独立部署，并拥有自己的数据。团队可以各自发布，各部分可以分别扩展。代价是每次调用都可能失败或变慢，数据一致性成了你的工作，还需要追踪和自动化才能看清发生了什么。当团队规模或扩展上的压力是测量出来的，而不是预测出来的，才值得这样做。']
    };
    let m = 'modular';
    function svg() {
      const x = k => 60 + k * 165;
      let h = `<defs><marker id="asm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      if (m !== 'micro') {
        h += `<rect class="frame" x="30" y="20" width="700" height="${m === 'mono' ? 130 : 130}" rx="12"/><text class="sub" x="42" y="38">一个可部署的进程</text>`;
        mods.forEach((n, k) => h += `<rect class="box${m === 'modular' ? ' on' : ''}" x="${x(k)}" y="62" width="125" height="50" rx="8"/><text x="${x(k) + 62}" y="91" text-anchor="middle">${n}</text>`);
        if (m === 'mono') {
          [[0, 1], [1, 2], [2, 3]].forEach(([a, b]) => h += `<line class="edge" x1="${x(a) + 125}" y1="78" x2="${x(b) - 6}" y2="78" marker-end="url(#asm)"/><line class="edge" x1="${x(b)}" y1="98" x2="${x(a) + 131}" y2="98" marker-end="url(#asm)"/>`);
          h += `<path class="edge" d="M${x(0) + 62} 62 C ${x(0) + 62} 34, ${x(2) + 62} 34, ${x(2) + 62} 56" marker-end="url(#asm)"/><path class="edge" d="M${x(3) + 62} 112 C ${x(3) + 62} 142, ${x(1) + 62} 142, ${x(1) + 62} 118" marker-end="url(#asm)"/>`;
          h += `<text class="sub" x="380" y="170" text-anchor="middle">所有代码都读写所有的表</text>`;
        } else {
          [[0, 1], [1, 3], [0, 2]].forEach(([a, b], q) => q < 2 ? h += `<line class="edge" x1="${x(a) + 125}" y1="87" x2="${x(b) - 6}" y2="87" marker-end="url(#asm)"/>` : h += `<path class="edge" d="M${x(a) + 62} 62 C ${x(a) + 62} 40, ${x(b) + 62} 40, ${x(b) + 62} 56" marker-end="url(#asm)"/>`);
          h += `<text class="sub" x="380" y="170" text-anchor="middle">调用只走公开接口；每个模块拥有自己的 schema</text>`;
        }
        h += `<rect class="box" x="230" y="190" width="300" height="40" rx="8"/><text x="380" y="214" text-anchor="middle">${m === 'mono' ? '一个共享数据库' : '一个数据库 · orders.* · billing.* · catalog.* · users.*'}</text>`;
        mods.forEach((_, k) => h += `<line class="edge" x1="${x(k) + 62}" y1="112" x2="${330 + k * 34}" y2="184" marker-end="url(#asm)"/>`);
      } else {
        mods.forEach((n, k) => {
          h += `<rect class="frame" x="${x(k) - 12}" y="20" width="149" height="210" rx="12"/><rect class="box on" x="${x(k)}" y="42" width="125" height="50" rx="8"/><text x="${x(k) + 62}" y="71" text-anchor="middle">${n}</text>
            <rect class="box" x="${x(k) + 12}" y="170" width="100" height="40" rx="8"/><text x="${x(k) + 62}" y="194" text-anchor="middle">独立数据库</text>
            <line class="edge" x1="${x(k) + 62}" y1="92" x2="${x(k) + 62}" y2="164" marker-end="url(#asm)"/>`;
          if (k < 3) h += `<line class="edge on" x1="${x(k) + 125}" y1="67" x2="${x(k + 1) - 6}" y2="67" marker-end="url(#asm)"/><text class="elabel on" x="${x(k) + 145}" y="58" text-anchor="middle">网络</text>`;
        });
        h += `<text class="sub" x="380" y="250" text-anchor="middle">服务之间的每个箭头都是一次可能超时的网络调用</text>`;
      }
      return h;
    }
    function draw() {
      el.innerHTML = `<div class="hd">同样四个模块的三种组织方式</div>
        <div class="ctl">${[['mono', '没有边界'], ['modular', '模块化单体'], ['micro', '微服务']].map(([k, l]) => `<button class="btn" data-m="${k}" aria-pressed="${k === m}">${l}</button>`).join('')}</div>
        <div class="scroll"><svg class="dg" viewBox="0 0 760 262" role="img" aria-label="${esc(info[m][0])}架构图">${svg()}</svg></div>
        <div class="cap" aria-live="polite"><b>${info[m][0]}</b>${info[m][1]}</div>
        <figcaption>三者之间的区别在于边界在哪里、跨越边界的是什么：一次函数调用、一个接口，还是网络。</figcaption>`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { m = e.target.dataset.m; draw(); } });
    draw();
  };

  D.scaleUp = el => flow(el, {
    w: 760, h: 300, label: '一个系统从一台服务器成长为可扩展的架构，每次解决一个瓶颈',
    nodes: [
      { id: 'u', x: 10, y: 120, w: 80, label: '用户' }, { id: 'cdn', x: 120, y: 20, w: 100, label: 'CDN', sub: '静态文件' },
      { id: 'lb', x: 130, y: 120, w: 100, label: '负载均衡器' }, { id: 'a1', x: 280, y: 80, w: 100, label: '应用 1' }, { id: 'a2', x: 280, y: 160, w: 100, label: '应用 2' },
      { id: 'c', x: 440, y: 20, w: 100, label: '缓存' }, { id: 'db', x: 440, y: 120, w: 110, label: '主库', sub: '写' },
      { id: 'rr', x: 620, y: 120, w: 120, label: '只读副本', sub: '读' }, { id: 'q', x: 440, y: 230, w: 100, label: '队列' }, { id: 'w', x: 620, y: 230, w: 120, label: 'Worker', sub: '邮件、报表' }
    ],
    edges: [
      { id: 'u-a1', from: 'u', to: 'a1' }, { id: 'u-lb', from: 'u', to: 'lb' }, { id: 'u-cdn', from: 'u', to: 'cdn' }, { id: 'lb-a1', from: 'lb', to: 'a1' }, { id: 'lb-a2', from: 'lb', to: 'a2' },
      { id: 'a1-db', from: 'a1', to: 'db' }, { id: 'a2-db', from: 'a2', to: 'db' }, { id: 'a1-c', from: 'a1', to: 'c' }, { id: 'db-rr', from: 'db', to: 'rr', label: '复制' },
      { id: 'a2-q', from: 'a2', to: 'q', label: '入队' }, { id: 'q-w', from: 'q', to: 'w' }
    ],
    steps: [
      { title: '1. 一台服务器', text: '应用和数据库在同一台机器上。它能服务的用户比多数人以为的要多，也是正确的起点：没有什么要协调，也没有什么要保持一致。', show: ['u', 'a1'], nodes: ['a1'], edges: ['u-a1'] },
      { title: '2. 把数据库拆出去', text: '<i>压力：</i>应用和数据库争抢同一份 CPU 和内存。<i>做法：</i>给数据库一台自己的机器。<i>新的代价：</i>现在每次查询都要过一次网络。', show: ['u', 'a1', 'db'], nodes: ['db'], edges: ['a1-db'] },
      { title: '3. 负载均衡器和第二台应用服务器', text: '<i>压力：</i>只有一台应用服务器，就是单点故障。<i>做法：</i>在负载均衡器后面运行多台。<i>新的代价：</i>服务器必须无状态，所以会话要移出进程内存。', show: ['u', 'lb', 'a1', 'a2', 'db'], nodes: ['lb', 'a2'], edges: ['u-lb', 'lb-a1', 'lb-a2'] },
      { title: '4. 缓存热点读取', text: '<i>压力：</i>同样昂贵的查询要跑成千上万次。<i>做法：</i>把结果留在内存里。<i>新的代价：</i>数据会过期，还要决定什么时候让缓存失效，这是公认的难题之一。', show: ['u', 'lb', 'a1', 'a2', 'db', 'c'], nodes: ['c'], edges: ['a1-c'] },
      { title: '5. 只读副本', text: '<i>压力：</i>读远多于写，主库已经饱和。<i>做法：</i>把数据复制到副本上，从副本读取。<i>新的代价：</i>复制延迟，用户可能有一小会儿看不到自己刚写入的内容。', show: ['u', 'lb', 'a1', 'a2', 'db', 'c', 'rr'], nodes: ['rr'], edges: ['db-rr'] },
      { title: '6. 把慢的工作放进队列', text: '<i>压力：</i>请求要等邮件、导出或模型调用完成。<i>做法：</i>把任务入队，立刻应答；worker 稍后完成它。<i>新的代价：</i>任务可能执行两次，所以处理函数必须幂等。', show: ['u', 'lb', 'a1', 'a2', 'db', 'c', 'rr', 'q', 'w'], nodes: ['q', 'w'], edges: ['a2-q', 'q-w'] },
      { title: '7. 边缘的 CDN', text: '<i>压力：</i>远处的用户要等图片和脚本。<i>做法：</i>从离他们近的节点提供静态文件。到这里，每一步都消除了一个测量出来的瓶颈，也带来了一项权衡；把这两者配成对，就是系统设计的全部功夫。', nodes: ['cdn'], edges: ['u-cdn'] }
    ]
  });

  // ---- stage 5 ------------------------------------------------------------
  D.pipeline = el => {
    const stages = ['Commit', 'Lint + 类型', '单元测试', '集成测试', '部署 5%', '生产环境'];
    let timer = null;
    el.innerHTML = `<div class="hd">让一个 commit 走一遍流水线</div>
      <div class="ctl"><label for="pl-bug"><input type="checkbox" id="pl-bug" checked> 这个 commit 有 bug</label>
      <label for="pl-tests"><input type="checkbox" id="pl-tests" checked> 流水线会运行自动化测试</label><button class="btn primary">推送</button></div>
      <div class="scroll"><div class="pipe">${stages.map(s => `<div>${s}</div>`).join('')}</div></div>
      <div class="cap" aria-live="polite">先推送这个 commit，然后关掉测试再推送一次。</div>
      <figcaption>流水线是发现错误代价最低的地方。AI 写的代码越来越多，正是这道自动检查让你能快速接受变更，而不把其中的 bug 一起接受下来。</figcaption>`;
    const cells = [...el.querySelectorAll('.pipe div')], cap = el.querySelector('.cap');
    function run() {
      clearInterval(timer);
      const bug = el.querySelector('#pl-bug').checked, tests = el.querySelector('#pl-tests').checked;
      cells.forEach(c => c.className = ''); let i = 0;
      const step = () => {
        if (i > 0) cells[i - 1].className = 'ok';
        if (i >= cells.length) { clearInterval(timer);
          cap.innerHTML = !bug && !tests ? '<b>上线了，但没有测试过</b>这次变更没有跑任何测试。这一回碰巧没问题。你是在生产环境里才知道结果的，而那是知道结果代价最高的地方。' : bug ? '<b>bug 进了生产环境</b>一路上没有任何东西检查过它。用户发现了它，它变成一次事故，你的变更失败率和恢复时间都变差了。光靠人工评审，跟不上这么大的变更量。' : '<b>几分钟内上线</b>变更很小，每道关卡都是绿的，先发布给 5% 的用户，再发布给所有人。高部署频率加上低变更失败率，就是这个样子。';
          if (bug) cells[cells.length - 1].className = 'fail'; return; }
        const skip = !tests && (i === 2 || i === 3);
        if (bug && tests && i === 2) { cells[i].className = 'fail'; clearInterval(timer); cap.innerHTML = '<b>在单元测试处被拦下</b>推送大约两分钟后，一个失败的测试抓住了它。没有人被叫起来处理，也没有用户看到它。作者趁上下文还在脑子里就把它修掉。这个 bug 恰好有测试覆盖。测试只能抓住它所描述的情况，所以先发布给 5% 以及背后的监控仍然重要。'; return; }
        cells[i].className = skip ? '' : 'run'; if (skip) cells[i].style.opacity = .35; else cells[i].style.opacity = 1;
        i++;
      };
      cells.forEach(c => c.style.opacity = 1);
      if (reduced()) { while (timer !== 0 && i <= cells.length) { const before = i; step(); if (i === before) break; } return; }
      step(); timer = setInterval(step, 520);
    }
    el.querySelector('.btn').addEventListener('click', run);
    return () => clearInterval(timer);
  };

  // ---- stage 6 ------------------------------------------------------------
  D.tokens = el => {
    el.innerHTML = `<div class="hd">随便输入点什么，看看模型大致读到的是什么</div>
      <label for="tok-in" class="src">你的文字</label><textarea id="tok-in">The deployment failed because the migration wasn't idempotent.</textarea>
      <div class="toks"></div><div class="stats"></div>
      <figcaption>这是帮助建立直觉的近似：真实的分词器使用学习得到的子词片段，而且各个模型并不相同。不会变的事实是：模型按 token 读取和计费，常见词是一个 token，罕见词会被拆成几个，英文平均每个 token 大约四个字符。</figcaption>`;
    const ta = el.querySelector('textarea'), toks = el.querySelector('.toks'), stats = el.querySelector('.stats');
    function draw() {
      const parts = ta.value.match(/\s?[A-Za-zÀ-ÿ]+|\s?\d+|\s?[^\sA-Za-zÀ-ÿ\d]/g) || [];
      const out = [];
      parts.forEach(p => { const w = p.trim(); if (w.length > 7 && /[A-Za-z]/.test(w)) { const lead = p.length - w.length; out.push(p.slice(0, lead + 4)); for (let k = 4; k < w.length; k += 4) out.push(w.slice(k, k + 4)); } else out.push(p); });
      toks.innerHTML = out.map(t => `<span>${esc(t)}</span>`).join('');
      const n = out.length, ch = ta.value.length;
      stats.innerHTML = `<div><b>${ch}</b><small>字符</small></div><div><b>≈ ${n}</b><small>token</small></div><div><b>${n ? (ch / n).toFixed(1) : '0'}</b><small>每个 token 的字符数</small></div><div><b>≈ ${Math.round(1e6 / Math.max(n, 1)).toLocaleString('en-US')}</b><small>份这段文字能放进 100 万 token 的上下文</small></div>`;
    }
    ta.addEventListener('input', draw); draw();
  };

  D.agentLoop = el => flow(el, {
    w: 720, h: 240, label: '代理循环：模型选择一个工具，运行框架执行它，结果追加到上下文，如此反复',
    nodes: [
      { id: 'ctx', x: 20, y: 100, w: 150, h: 50, label: '上下文窗口', sub: '目标 + 历史' }, { id: 'm', x: 250, y: 100, w: 130, h: 50, label: '模型', sub: '决定下一步' },
      { id: 't', x: 480, y: 30, w: 130, h: 50, label: '工具调用', sub: '运行、读取、编辑' }, { id: 'r', x: 480, y: 170, w: 130, h: 50, label: '工具结果', sub: '输出、错误' },
      { id: 'done', x: 250, y: 4, w: 130, h: 50, label: '最终回答', sub: '不再调用工具' }
    ],
    edges: [
      { id: 'c-m', from: 'ctx', to: 'm', label: '读取全部' }, { id: 'm-t', from: 'm', to: 't', label: '请求' }, { id: 't-r', from: 't', to: 'r', label: '运行框架执行' },
      { id: 'r-c', from: 'r', to: 'ctx', label: '追加到上下文', elbow: true }, { id: 'm-d', from: 'm', to: 'done', label: '停止' }
    ],
    steps: [
      { title: '目标进入上下文', text: '你说：“the cart total test is failing, fix it”。模型只能看到上下文窗口里的东西：你的消息、项目指令和工具描述。', nodes: ['ctx'], log: 'user: the cart total test is failing, fix it' },
      { title: '模型选择一个动作', text: '它不去猜怎么修。它请求运行测试，因为失败信息是它现在还看不到的信息。', nodes: ['m', 't'], edges: ['c-m', 'm-t'], log: 'model → tool: run `npm test`' },
      { title: '运行框架执行它；结果返回', text: '模型自己从不运行任何东西。包在它外面的程序执行工具，并把输出追加到上下文。', nodes: ['r', 'ctx'], edges: ['t-r', 'r-c'], log: 'result: 1 failed: cart.total expected 2700, got 2430' },
      { title: '先读取，再编辑', text: '有了新的信息，它读取 <code>cart.js</code>，发现折扣被应用了两次，于是请求做一次编辑。每一轮都是同一个循环。', nodes: ['m', 't'], edges: ['c-m', 'm-t'], log: 'model → tool: read cart.js · edit line 14' },
      { title: '用同一个检查来验证', text: '它重新运行测试。有一个代理自己能运行的检查，“看起来说得通”才会变成“通过了”。没有这样的检查，你就是那套测试。', nodes: ['t', 'r', 'ctx'], edges: ['t-r', 'r-c'], log: 'result: 12 passed, 0 failed' },
      { title: '停止', text: '不再有工具调用：循环以一段总结结束。注意有一样东西一直在增长：上下文。长会话会把它填满，花费更多，还会跑偏，所以上下文是你要管理的资源。', nodes: ['m', 'done'], edges: ['c-m', 'm-d'], log: 'model: fixed. The discount was applied twice in total()' }
    ]
  });

  D.ragFlow = el => flow(el, {
    w: 760, h: 240, label: '检索增强生成：先给文档建一次索引，之后每次提问时检索相关的分块',
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: '事先做一次：建立索引' }, { x: 8, y: 122, w: 744, h: 110, label: '每次提问时' }],
    nodes: [
      { id: 'docs', x: 30, y: 36, w: 110, label: '文档' }, { id: 'chunk', x: 200, y: 36, w: 110, label: '分块' }, { id: 'emb', x: 370, y: 36, w: 130, label: '嵌入模型' }, { id: 'vs', x: 580, y: 36, w: 140, label: '向量索引' },
      { id: 'q', x: 30, y: 160, w: 110, label: '问题' }, { id: 'ret', x: 200, y: 160, w: 130, label: '检索前 k 个', sub: '+ 关键词、重排序' }, { id: 'p', x: 400, y: 160, w: 130, label: 'Prompt', sub: '问题 + 分块' }, { id: 'llm', x: 600, y: 160, w: 120, label: '模型', sub: '引用来源' }
    ],
    edges: [
      { id: 'd-c', from: 'docs', to: 'chunk', label: '切分' }, { id: 'c-e', from: 'chunk', to: 'emb' }, { id: 'e-v', from: 'emb', to: 'vs', label: '向量' },
      { id: 'q-r', from: 'q', to: 'ret' }, { id: 'v-r', from: 'vs', to: 'ret', label: '最近邻' }, { id: 'r-p', from: 'ret', to: 'p' }, { id: 'p-l', from: 'p', to: 'llm' }
    ],
    steps: [
      { title: '问题所在', text: '模型只知道它的训练数据和上下文里的内容。你公司的文档两边都不在，而且太大或者太新，没法整份贴进去。', nodes: ['docs', 'q'] },
      { title: '建索引：切分并嵌入', text: '文档被切成分块。嵌入模型把每个分块变成一个向量，也就是一组数字，含义相近的内容会落在相近的位置。', nodes: ['chunk', 'emb', 'vs'], edges: ['d-c', 'c-e', 'e-v'] },
      { title: '检索', text: '问题用同样的方式做嵌入，然后取回最接近的分块。把它与关键词搜索和一步重排序结合起来，是改善检索结果的常见做法。', nodes: ['q', 'ret', 'vs'], edges: ['q-r', 'v-r'] },
      { title: '增强 prompt', text: '检索到的分块和问题一起放进 prompt，并附上一条指令：只根据这些分块作答，并注明每个论断由哪个分块支持。', nodes: ['ret', 'p'], edges: ['r-p'] },
      { title: '生成，然后分别评估两个环节', text: '答案错了的时候，要查出是哪个环节失败：是检索漏掉了正确的分块，还是模型用错了一个好的分块？两者的修法不同，所以要分开度量。', nodes: ['p', 'llm'], edges: ['p-l'] }
    ]
  });

  D.trifecta = el => {
    const parts = [['data', '能访问私有数据', '你的文件、收件箱、数据库'], ['untrusted', '会接触不可信内容', '网页、邮件、issue、PDF'], ['out', '能向外发送数据', 'HTTP 请求、邮件、发帖']];
    const on = { data: true, untrusted: true, out: false };
    function draw() {
      const all = parts.every(p => on[p[0]]), c = [[150, 95], [105, 170], [195, 170]];
      el.innerHTML = `<div class="hd">给代理加上能力，看看风险怎样变化</div><div class="two"><div class="ctl" style="flex-direction:column;align-items:stretch">${parts.map(p =>
        `<button class="btn" data-k="${p[0]}" aria-pressed="${on[p[0]]}" style="text-align:left">${p[1]}<br><span style="font-weight:400;font-size:12.5px">${p[2]}</span></button>`).join('')}</div>
        <svg class="dg" style="min-width:0" viewBox="0 0 300 260" role="img" aria-label="三个相互重叠的圆，分别代表私有数据、不可信内容和对外通信">
        ${parts.map((p, k) => `<circle cx="${c[k][0]}" cy="${c[k][1]}" r="68" fill="${on[p[0]] ? (all ? 'var(--bad)' : 'var(--line)') : 'none'}" fill-opacity=".2" stroke="${on[p[0]] ? (all ? 'var(--bad)' : 'var(--line)') : 'currentColor'}" stroke-width="2" ${on[p[0]] ? '' : 'stroke-dasharray="4 4" opacity=".5"'}/>`).join('')}
        <text x="150" y="60" text-anchor="middle">私有数据</text><text x="62" y="215" text-anchor="middle">不可信内容</text><text x="238" y="215" text-anchor="middle">向外发送</text>
        ${all ? '<text x="150" y="152" text-anchor="middle" style="font-weight:700;fill:var(--bad)">数据外泄</text>' : ''}</svg></div>
        <div class="verdict${all ? ' danger' : ''}" aria-live="polite">${all ? '<b>三者齐备：致命三要素。</b>藏在网页或邮件里的文字可以指使代理读取你的私有数据并把它发走。没有哪种 prompt 措辞能可靠地防住这一点。去掉其中一项能力，或者给向外发送数据的动作加上人工批准。' : `<b>3 项中的 ${parts.filter(p => on[p[0]]).length} 项。</b>注入的指令仍然可能误导代理，但它没法既拿到私有数据又把数据送出去。这就是设计目标：在没有机械性控制的情况下，绝不让同一个代理会话同时具备这三项。`}</div>
        <figcaption>“致命三要素”（lethal trifecta）是 Simon Willison 给这个组合起的名字。模型无法可靠地区分指令和数据，所以防线要设在代理被允许做什么上。</figcaption>`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { on[b.dataset.k] = !on[b.dataset.k]; draw(); } });
    draw();
  };

  // ---- stage 7 ------------------------------------------------------------
  D.rice = el => {
    const rows = [['团队邀请', 800, 2, 80, 3], ['深色模式', 2500, 0.5, 90, 2], ['每张工单的 AI 摘要', 1200, 2, 50, 6], ['修复搜索慢的问题', 3000, 1, 100, 1]];
    el.innerHTML = `<div class="hd">给四个候选功能打分。任何数字都可以改。</div><div class="scroll"><table>
      <tr><th>想法</th><th>覆盖面<br>用户 / 季度</th><th>影响<br>0.25 到 3</th><th>信心<br>%</th><th>投入<br>人周</th><th>得分</th></tr>
      ${rows.map((r, k) => `<tr><td>${r[0]}</td>${[1, 2, 3, 4].map(c => `<td><input type="number" id="rice-${k}-${c}" aria-label="${r[0]} ${['', '覆盖面', '影响', '信心', '投入'][c]}" value="${r[c]}" min="0" step="any"></td>`).join('')}<td class="score"></td></tr>`).join('')}</table></div>
      <div class="cap" aria-live="polite"></div>
      <figcaption>RICE = 覆盖面（Reach）× 影响（Impact）× 信心（Confidence）÷ 投入（Effort）。算术本身很简单；它的价值在于逼你把估计写下来：谁受益，你有多大把握。注意那个让人兴奋的 AI 功能，在你承认只有 50% 的信心、要投入六周之后排在第几。</figcaption>`;
    const cap = el.querySelector('.cap'), cells = [...el.querySelectorAll('.score')];
    function draw() {
      const sc = rows.map((r, k) => { const v = c => +el.querySelector(`#rice-${k}-${c}`).value || 0; return v(4) > 0 ? v(1) * v(2) * v(3) / 100 / v(4) : 0; });
      sc.forEach((s, k) => cells[k].textContent = Math.round(s).toLocaleString('en-US'));
      const order = sc.map((s, k) => [s, rows[k][0]]).sort((a, b) => b[0] - a[0]);
      cap.innerHTML = `<b>先做：${esc(order[0][1])}</b>然后是${order.slice(1).map(o => esc(o[1])).join('，再然后是')}。把这个排序当作讨论这些估计值的起点，而不是当作决定。`;
    }
    el.addEventListener('input', draw); draw();
  };

  D.unitEcon = el => {
    const f = [['price', '每用户每月价格', 5, 100, 1, 30, '$'], ['ai', '每用户每月的 AI 推理成本', 0, 60, 1, 4, '$'], ['cogs', '每用户每月的托管与支持成本', 0, 20, 1, 3, '$'], ['churn', '月流失率', 1, 15, 0.5, 4, '%'], ['cac', '获得一个客户的成本', 20, 800, 10, 240, '$']];
    el.innerHTML = `<div class="hd">这个产品算得上一门生意吗？拖动滑块试试。</div>
      <div class="sliders">${f.map(x => `<label for="ue-${x[0]}">${x[1]}<output></output><input type="range" id="ue-${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>
      <div class="stats"></div><div class="verdict" aria-live="polite"></div>
      <figcaption>毛利率 =（价格 − 服务成本）÷ 价格。生命周期价值 = 每月毛利 ÷ 月流失率。传统软件每多一个用户几乎不增加成本；AI 功能的每次请求都有实打实的成本。把推理成本往上拖，就能看出为什么模型选择、缓存和用量限制都是商业决策。</figcaption>`;
    const stats = el.querySelector('.stats'), verdict = el.querySelector('.verdict');
    function draw() {
      const v = {}; f.forEach(x => { const i = el.querySelector('#ue-' + x[0]); v[x[0]] = +i.value; i.previousElementSibling.textContent = x[6] === '$' ? '$' + i.value : i.value + '%'; });
      const gp = v.price - v.ai - v.cogs, gm = gp / v.price * 100, ltv = gp / (v.churn / 100), ratio = ltv / v.cac, pay = gp > 0 ? v.cac / gp : Infinity;
      const cls = (ok, mid) => ok ? 'fine' : mid ? '' : 'warn';
      stats.innerHTML = `<div class="${cls(gm >= 70, gm >= 50)}"><b>${gm.toFixed(0)}%</b><small>毛利率</small></div><div><b>$${Math.round(Math.max(ltv, 0)).toLocaleString('en-US')}</b><small>生命周期价值</small></div>
        <div class="${cls(ratio >= 3, ratio >= 1)}"><b>${ratio > 0 ? ratio.toFixed(1) : '0'} : 1</b><small>LTV 与 CAC 之比</small></div><div class="${cls(pay <= 12, pay <= 24)}"><b>${isFinite(pay) ? pay.toFixed(0) + ' 个月' : '永不'}</b><small>CAC 回收期</small></div>`;
      const bad = gp <= 0 ? '每个用户每个月都在亏钱。增长只会让情况更糟。' : ratio < 1 ? '你赢得一个客户所花的钱，比这个客户一辈子带回来的还多。' : ratio < 3 ? '能成立，但很单薄。一条常见的经验法则是：生命周期价值至少是获客成本的三倍。' : '';
      verdict.className = 'verdict' + (bad && ratio < 1 || gp <= 0 ? ' danger' : '');
      verdict.innerHTML = bad || '按这些假设是健康的：每个客户带回来的钱是赢得他们所花成本的好几倍。现在问问自己，哪一条假设你最没把握。';
    }
    el.addEventListener('input', draw); draw();
  };

  // ---- security -----------------------------------------------------------
  D.sqli = el => {
    el.innerHTML = `<div class="hd">像攻击者那样往登录表单里输入</div>
      <div class="ctl"><label for="sqli-in">邮箱字段 <input type="text" id="sqli-in" value="ana@example.com" style="min-width:min(300px,70vw)" autocomplete="off" spellcheck="false"></label>
      <button class="btn" data-v="' OR '1'='1' --">试试：' OR '1'='1' --</button><button class="btn" data-v="ana@example.com">重置</button></div>
      <div><div class="mono src">用字符串拼接构造</div><pre data-o="bad"></pre></div>
      <div><div class="mono src">参数化查询</div><pre data-o="good"></pre></div>
      <div class="verdict" aria-live="polite"></div>
      <figcaption>只要数据有机会变成代码，就会发生注入：SQL、HTML（跨站脚本）、shell 命令，现在还有 prompt。每一次的修法都是同一个思路：让数据和指令走不同的通道。prompt 是唯一一种目前还不存在这种通道的情况，所以代理的安全要靠限制权限。</figcaption>`;
    const inp = el.querySelector('input'), bad = el.querySelector('[data-o=bad]'), good = el.querySelector('[data-o=good]'), v = el.querySelector('.verdict');
    function draw() {
      const x = inp.value, inj = /'/.test(x);
      bad.innerHTML = `SELECT * FROM users WHERE email = '<b style="color:${inj ? 'var(--bad)' : 'var(--line)'}">${esc(x)}</b>'`;
      good.innerHTML = `SELECT * FROM users WHERE email = $1\n-- $1 = <b style="color:var(--good)">${esc(JSON.stringify(x))}</b>   sent separately, always treated as a value`;
      v.className = 'verdict' + (inj ? ' danger' : '');
      v.innerHTML = inj ? '<b>这个引号让字符串提前结束了。</b>它后面的所有内容现在都成了 SQL 命令的一部分。用这个经典的攻击载荷，条件永远为真，查询会返回所有用户。参数化的版本则去找邮箱恰好等于这串怪文字的用户，结果一个也找不到。' : '普通的输入：两个查询的行为一样。这正是这个 bug 能躲过测试的原因。只有当有人发来你没想到的输入时，它才会显现。';
    }
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.v !== undefined) { inp.value = e.target.dataset.v; draw(); } });
    draw();
  };

  D.idor = el => {
    let check = false, id = 1042;
    function draw() {
      const mine = id === 1042, leak = !check && !mine;
      el.innerHTML = `<div class="hd">你以 Ana 的身份登录。她的发票编号是 1042。</div>
        <div class="ctl"><label for="idor-id">请求发票 <input type="number" id="idor-id" value="${id}" min="1040" max="1045" style="width:110px"></label>
        <label for="idor-ck"><input type="checkbox" id="idor-ck" ${check ? 'checked' : ''}> 服务器检查发票是否属于调用者</label></div>
        <pre>GET /api/invoices/${id}
Cookie: session=ana

HTTP ${mine ? '200 OK' : check ? '404 Not Found' : '200 OK'}
${mine ? '{ "id": 1042, "customer": "Ana",  "total": 180.00 }' : check ? '{ "error": "not found" }' : `{ "id": ${id}, "customer": "${['Li', 'Omar', '', 'Zoe', 'Raj', 'Maya'][id - 1040]}", "total": ${(id * 7 % 900 + 40).toFixed(2)} }`}</pre>
        <div class="verdict${leak ? ' danger' : ''}" aria-live="polite">${leak ? '<b>访问控制失效。</b>Ana 是正常登录的，而她只改了一个数字，就读到了另一个客户的发票。服务器确认了她<em>是谁</em>，却从没问过<em>这条记录是不是她的</em>。' : mine ? '这是她自己的发票。现在把编号改成 1043。' : '<b>已拦截。</b>查询被限定在调用者自己的范围内：<code>WHERE id = $1 AND owner_id = $2</code>。返回 404 而不是 403，还避免了证实这张发票存在。'}</div>
        <figcaption>访问控制失效是 OWASP Top 10 的第一项。扫描器和生成的代码都很容易漏掉它，因为代码看上去没有任何不对：缺少的那项检查是一条只有你知道的业务规则。要直接测它：在自动化测试里请求另一个账户的数据。</figcaption>`;
    }
    el.addEventListener('input', e => { if (e.target.id === 'idor-id') { id = Math.max(1040, Math.min(1045, +e.target.value || 1042)); if (id === 1042 || e.target.value.length >= 4) { draw(); const n = el.querySelector('#idor-id'); n.focus(); } } });
    el.addEventListener('change', e => { if (e.target.id === 'idor-ck') { check = e.target.checked; draw(); } });
    draw();
  };

  D.layers = el => {
    const steps = ['钓到一个密码', '登录', '接触到数据库', '读取全部客户数据', '不被察觉地离开'];
    const ctrls = [['mfa', '抗钓鱼登录（通行密钥）', 1, '光有偷来的密码没有用。'], ['lp', '最小权限', 2, '这个账户根本接触不到数据库。'], ['enc', '按租户限定范围并加密', 3, '攻击者只能看到一个租户的行，而不是所有人的。'], ['mon', '日志与告警', 4, '异常的导出触发了告警，会话被吊销。']];
    const on = { mfa: false, lp: false, enc: false, mon: true };
    function draw() {
      const stop = ctrls.filter(c => on[c[0]]).sort((a, b) => a[2] - b[2])[0];
      const reach = stop ? stop[2] : steps.length;
      el.innerHTML = `<div class="hd">攻击者拿到了一名员工的密码。把各项防御打开或关掉试试。</div>
        <div class="ctl">${ctrls.map(c => `<button class="btn" data-k="${c[0]}" aria-pressed="${on[c[0]]}">${c[1]}</button>`).join('')}</div>
        <div class="scroll"><div class="pipe" style="grid-template-columns:repeat(5,minmax(110px,1fr))">${steps.map((s, k) => `<div class="${k < reach ? 'fail' : k === reach ? 'ok' : ''}" ${k > reach ? 'style="opacity:.4"' : ''}>${k === reach ? '已拦截：' : ''}${s}</div>`).join('')}</div></div>
        <div class="verdict${reach >= 4 ? ' danger' : ''}" aria-live="polite">${!stop ? '<b>彻底失守，而且没被发现。</b>一个被盗的密码就够了，因为登录后面没有任何防线。' : `<b>攻击止于“${steps[reach]}”这一步。</b>${stop[3]}${reach >= 3 ? '在这之前损害已经造成，所以更靠前的防线仍然重要。' : '后面的几层根本没派上用场，但它们仍然值得保留，以备这一层失效的那一天。'}`}</div>
        <figcaption>纵深防御：假定任何单一的控制措施都会失效，包括你引以为傲的那些。红色的步骤是攻击者已经完成的。新的攻击手法通常只能攻破一层；有几层相互独立的防线，你才有时间打补丁。</figcaption>`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { on[b.dataset.k] = !on[b.dataset.k]; draw(); } });
    draw();
  };

  D.supplyChain = el => flow(el, {
    w: 760, h: 250, label: '一次软件供应链攻击：从被攻破的维护者账号一路到你的生产环境密钥',
    nodes: [
      { id: 'm', x: 10, y: 30, w: 130, label: '维护者', sub: '账号被钓鱼' }, { id: 'r', x: 200, y: 30, w: 130, label: '包仓库', sub: '新版本' },
      { id: 'ci', x: 400, y: 30, w: 130, label: '你的 CI', sub: '安装最新版' }, { id: 's', x: 600, y: 30, w: 140, label: 'CI 密钥', sub: 'token、云密钥' },
      { id: 'p', x: 600, y: 170, w: 140, label: '生产环境' }, { id: 'o', x: 200, y: 170, w: 130, label: '其他包', sub: '蠕虫扩散' }
    ],
    edges: [
      { id: 'm-r', from: 'm', to: 'r', label: '发布' }, { id: 'r-ci', from: 'r', to: 'ci', label: 'npm install' }, { id: 'ci-s', from: 'ci', to: 's', label: '安装脚本读取' },
      { id: 's-p', from: 's', to: 'p', label: '攻击者登录' }, { id: 's-o', from: 's', to: 'o', label: '用偷来的 token 发布' }
    ],
    steps: [
      { title: '你今天什么也没做错', text: '你的应用依赖几百个陌生人写的包，而其中每一个又依赖更多的包。你自己的代码只是你所交付内容的一小部分。', nodes: ['r', 'ci'] },
      { title: '1. 一名维护者被钓鱼', text: '攻击者拿到了一个流行包的发布权限，发布了一个带恶意安装脚本的新版本。<i>对方那边的防御：</i>抗钓鱼的登录方式，以及从 CI 做可信发布，而不是使用长期有效的 token。', nodes: ['m', 'r'], edges: ['m-r'] },
      { title: '2. 你的构建把它拉了进来', text: '像 <code>^2.1.0</code> 这样的版本范围会自动用上新版本。<i>防御：</i>提交锁文件，并严格按它来安装；新版本发布后等几天再采用（冷静期），因为大多数恶意版本很快就会被发现。', nodes: ['r', 'ci'], edges: ['r-ci'] },
      { title: '3. 安装脚本带着你的密钥运行', text: '它会读取构建能看到的每一个 token。<i>防御：</i>默认禁用安装脚本，每个任务只给它需要的密钥，优先使用短期凭据而不是存储的密钥。', nodes: ['ci', 's'], edges: ['ci-s'] },
      { title: '4. 它继续扩散，并进入生产环境', text: '被盗的仓库 token 被用来发布更多被感染的包，被盗的云密钥则打开了你的生产环境。<i>防御：</i>限定范围的 token，把第三方 CI action 固定到 commit 哈希，对异常发布设置告警，以及能迅速轮换每一个密钥的能力。', nodes: ['s', 'p', 'o'], edges: ['s-p', 's-o'] },
      { title: '规律', text: '没有哪一步需要高明的漏洞利用。每一步都是一个没关上的默认设置。正因如此，供应链失效在 OWASP Top 10:2025 中排第三，而 AI 助手又添了一个变数：它们有时会推荐根本不存在的包，攻击者随后就把这些包名注册下来。', nodes: ['m', 'r', 'ci', 's', 'p', 'o'] }
    ]
  });

  // ---- working with agents ------------------------------------------------
  D.specLoop = el => flow(el, {
    w: 760, h: 230, label: '工程师与编码代理为完成一个切片而进行的循环',
    frames: [{ x: 8, y: 8, w: 744, h: 92, label: '你' }, { x: 8, y: 128, w: 744, h: 92, label: '代理' }],
    nodes: [
      { id: 'spec', x: 20, y: 36, w: 150, label: '写出切片', sub: '验收标准、非目标' }, { id: 'ok', x: 230, y: 36, w: 120, label: '修改计划', sub: '批准' },
      { id: 'rev', x: 470, y: 36, w: 120, label: '评审 diff', sub: '按风险' }, { id: 'ship', x: 630, y: 36, w: 100, label: '合并', sub: '新会话' },
      { id: 'plan', x: 130, y: 156, w: 120, label: '计划', sub: '文件、测试' }, { id: 'test', x: 310, y: 156, w: 120, label: '写测试', sub: '先让它们失败' },
      { id: 'code', x: 470, y: 156, w: 120, label: '实现', sub: '运行检查' }
    ],
    edges: [
      { id: 's-p', from: 'spec', to: 'plan' }, { id: 'p-o', from: 'plan', to: 'ok' }, { id: 'o-t', from: 'ok', to: 'test' }, { id: 't-c', from: 'test', to: 'code' },
      { id: 'c-r', from: 'code', to: 'rev' }, { id: 'r-s', from: 'rev', to: 'ship' }
    ],
    steps: [
      { title: '1. 你定义切片', text: '用户能看到的一个薄片，写成验收标准，再加一份不在范围内的事项清单。这里的输入含糊，是后面结果出错的主要原因。', nodes: ['spec'] },
      { title: '2. 代理提出计划', text: '它读代码，列出要改动的文件、要添加的测试，以及你的切片里任何不清楚的地方。到这时什么都还没改。', nodes: ['plan'], edges: ['s-p'] },
      { title: '3. 你修改计划', text: '这是调整方向代价最低的地方。删掉多余的抽象，让它用现有的辅助函数，回答它的问题。然后批准。', nodes: ['ok'], edges: ['p-o'] },
      { title: '4. 测试先行', text: '代理根据你的验收标准写测试，并让你看到它们失败。你快速过一遍：它们描述的是你要的东西吗？从现在起，它们就是“完成”的定义。', nodes: ['test'], edges: ['o-t'] },
      { title: '5. 对照检查来实现', text: '它写代码并运行检查命令，直到全部通过，边做边提交。它能独自完成这件事，因为它分得清通过和失败。', nodes: ['code'], edges: ['t-c'] },
      { title: '6. 你评审 diff', text: '读改动本身，不要只读总结。按风险分配注意力：认证、钱和数据要逐行读；其余的可以轻一些。问一问它有什么没有验证。', nodes: ['rev'], edges: ['c-r'] },
      { title: '7. 合并，然后重新开始', text: 'CI 把同样的检查再跑一遍。合并，然后为下一个切片开一个新会话，这样旧的上下文不会渗进去。', nodes: ['ship'], edges: ['r-s'] }
    ]
  });

  D.parallel = el => flow(el, {
    w: 760, h: 260, label: '三个代理在相互隔离的工作树中并行工作，经由同一个 CI 合并',
    nodes: [
      { id: 'you', x: 10, y: 105, w: 110, label: '你', sub: '3 个写好的任务' },
      { id: 'a', x: 190, y: 20, w: 150, label: '代理 A · 工作树', sub: '计费模块' }, { id: 'b', x: 190, y: 105, w: 150, label: '代理 B · 工作树', sub: '搜索模块' }, { id: 'c', x: 190, y: 190, w: 150, label: '代理 C · 工作树', sub: '文档 + 测试' },
      { id: 'ci', x: 430, y: 105, w: 120, label: 'CI', sub: '所有人同样的关卡' }, { id: 'rev', x: 620, y: 105, w: 120, label: '你的评审', sub: '按风险等级' }
    ],
    edges: [
      { id: 'y-a', from: 'you', to: 'a' }, { id: 'y-b', from: 'you', to: 'b' }, { id: 'y-c', from: 'you', to: 'c' },
      { id: 'a-ci', from: 'a', to: 'ci' }, { id: 'b-ci', from: 'b', to: 'ci' }, { id: 'c-ci', from: 'c', to: 'ci' }, { id: 'ci-r', from: 'ci', to: 'rev' }
    ],
    steps: [
      { title: '三个互不相干的任务', text: '只有当工作可以拆开时，并行的代理才有帮助。你沿着模块边界拆分，并为每个任务写上它自己的验收标准。', nodes: ['you'] },
      { title: '每个代理有自己的工作区', text: '每个代理有单独的分支和工作目录，所以它们不会覆盖彼此的文件。每个代理都在自己的副本上运行项目的检查命令。', nodes: ['a', 'b', 'c'], edges: ['y-a', 'y-b', 'y-c'] },
      { title: '所有变更在同一道关卡汇合', text: '三个 pull request 走的是和任何人工变更相同的 CI。强制执行的模块边界，使这三份 diff 不会相互冲突。', nodes: ['ci'], edges: ['a-ci', 'b-ci', 'c-ci'] },
      { title: '现在瓶颈是你，这是有意的', text: '三份 diff 同时到来。任务小、范围清楚，它们才评审得过来。如果你评审不完自己启动的工作，那就是启动得太多了。', nodes: ['rev'], edges: ['ci-r'] },
      { title: '出问题的时候', text: '在紧耦合的代码库里，三个任务会碰同一批文件，合并起冲突，检查要跑一个小时。限制从来不在代理。限制在架构。', nodes: ['a', 'b', 'c', 'ci'], edges: ['a-ci', 'b-ci', 'c-ci'] }
    ]
  });

  D.riskTier = el => {
    const what = [['copy', '文字、样式、文档', 0], ['logic', '业务逻辑', 1], ['data', '数据模型或迁移', 2], ['auth', '登录、钱、权限、个人数据', 2], ['infra', '流水线或基础设施', 2]];
    const undo = [['easy', '能：回退、关掉开关或重新部署', 0], ['hard', '不能：数据已删除、钱已转出、合约已部署', 2]];
    const tiers = [
      ['常规：由流水线决定', '流水线变绿就合并。每周由人抽查其中几个。', 'fine'],
      ['普通：先做一次 AI 冷评审，再由一个人评审', '先读测试：它们陈述了需求吗？然后快速过一遍 diff 里承载逻辑的部分。你要署名为它负责。', ''],
      ['敏感：由第二个人逐行评审', '由验证者（绝不能是构建者）阅读每一行并实际运行。必须有滥用场景测试和更新过的威胁说明，并且先在功能开关后面发布给一小部分用户。', ''],
      ['不可逆：两个人、一次演练、一个上限', '由两个人做完整评审，有外部评审者时再加上外部评审者；先做一次演练，合并前写好暂停或回滚方案，发布要设上限。任何代理都不能自行合并这类变更。', 'warn']
    ];
    el.innerHTML = `<div class="hd">这次变更需要多少人工关注？</div>
      <div class="sliders"><label for="rt-what">这次变更涉及什么？<select id="rt-what">${what.map(w => `<option value="${w[2]}">${w[1]}</option>`).join('')}</select></label>
      <label for="rt-undo">能撤销吗？<select id="rt-undo">${undo.map(w => `<option value="${w[2]}">${w[1]}</option>`).join('')}</select></label>
      <label for="rt-by">谁写的？<select id="rt-by"><option value="0">人</option><option value="0" data-agent="1">代理，测试经你评审过</option><option value="1" data-agent="1">代理，测试是它自己写的</option></select></label></div>
      <div class="verdict" aria-live="polite"></div>
      <figcaption>按风险分级评审：出错代价高或无法挽回的地方得到更多关注，不管变更是谁写的。凡是无法撤销的都是 3 级。这就是方法中的四个等级。除了纯文字以外的任何变更，如果是代理测试自己写的代码，就要升一级，因为代码和测试可能出自同一个误解。</figcaption>`;
    const v = el.querySelector('.verdict');
    function draw() {
      const g = id => +el.querySelector('#' + id).value, w = g('rt-what'), u = g('rt-undo'), t = u === 2 ? 3 : w === 0 ? 0 : Math.min(3, w + g('rt-by'));
      v.className = 'verdict' + (t === 3 ? ' danger' : '');
      v.innerHTML = `<b>${t} 级。${tiers[t][0]}。</b>${tiers[t][1]}`;
    }
    el.addEventListener('change', draw); draw();
  };

  D.contextBudget = el => {
    const parts = [['sys', '指令文件和系统 prompt', 0, 60, 6, 'var(--l-core)'], ['tools', '工具定义', 0, 80, 12, 'var(--l-product)'], ['docs', '文件和检索到的文档', 0, 400, 90, 'var(--l-build)'], ['hist', '到目前为止的对话和工具结果', 0, 900, 150, 'var(--l-ai)']];
    const WIN = 1000;
    el.innerHTML = `<div class="hd">填满一个一百万 token 的上下文窗口</div>
      <div class="sliders">${parts.map(p => `<label for="cb-${p[0]}">${p[1]}<output></output><input type="range" id="cb-${p[0]}" min="${p[2]}" max="${p[3]}" value="${p[4]}"></label>`).join('')}</div>
      <div class="ctxbar" role="img" aria-label="各部分占用上下文窗口的比例"></div>
      <div class="verdict" aria-live="polite"></div>
      <div class="ctl"><button class="btn" data-a="long">模拟一次三小时的会话</button><button class="btn" data-a="fresh">带着书面交接重新开始</button></div>
      <figcaption>大小以千 token 为单位，仅作示意。重点是形状：指令和工具每次调用都要付费，历史会一直增长，直到你采取措施，而质量早在窗口填满之前就开始下降。</figcaption>`;
    const bar = el.querySelector('.ctxbar'), v = el.querySelector('.verdict');
    function draw() {
      const val = {}; let total = 0;
      parts.forEach(p => { const i = el.querySelector('#cb-' + p[0]); val[p[0]] = +i.value; total += +i.value; i.previousElementSibling.textContent = i.value + 'k'; });
      const scale = Math.max(WIN, total);
      bar.innerHTML = parts.map(p => `<i style="width:${val[p[0]] / scale * 100}%;background:${p[5]}" title="${p[1]}"></i>`).join('') + (total < WIN ? `<i class="free" style="width:${(WIN - total) / scale * 100}%"></i>` : '');
      const pct = Math.round(total / WIN * 100);
      const msgs = [];
      if (total > WIN) msgs.push('<b>超出上限。</b>最早的内容会被丢弃，或者调用直接失败。无论掉出去的是什么，模型都不再知道了。');
      else if (pct > 70) msgs.push(`<b>已用 ${pct}%。</b>还装得下，但窗口越拥挤，模型从中回忆内容就越不可靠。要预料到被遗忘的指令和重复出现的错误。`);
      else msgs.push(`<b>已用 ${pct}%。</b>还有工作的余地。`);
      if (val.sys > 25) msgs.push('指令文件很大。指令文件一长，单条规则就开始被忽略。把很少用到的知识移到按需读取的文档里。');
      if (val.tools > 40) msgs.push('工具定义很多：它们在每次调用时都会被发送。只在任务需要时才加载工具。');
      if (val.hist > 500) msgs.push('历史占了大头。压缩它，把旁支任务交给有自己上下文的子代理，或者开一个新会话。');
      v.className = 'verdict' + (pct > 70 ? ' danger' : ''); v.innerHTML = msgs.join('');
    }
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      const a = e.target.dataset && e.target.dataset.a; if (!a) return;
      const set = (k, x) => { el.querySelector('#cb-' + k).value = x; };
      if (a === 'long') { set('hist', 820); set('docs', 260); } else { set('hist', 20); set('docs', 60); }
      draw();
    });
    draw();
  };

  D.routing = el => {
    const f = [['req', '每天的请求数', 1000, 200000, 1000, 20000, ''], ['small', '路由到小模型的比例', 0, 100, 5, 0, '%'], ['cache', '由缓存提供的输入 token 比例', 0, 95, 5, 0, '%'], ['pin', '大模型：每百万 token 的输入价格', 1, 20, 1, 5, '$'], ['ratio', '小模型的价格是大模型的这个比例', 2, 50, 1, 10, '%']];
    el.innerHTML = `<div class="hd">做路由、加缓存，再看每月账单</div>
      <div class="sliders">${f.map(x => `<label for="rt2-${x[0]}">${x[1]}<output></output><input type="range" id="rt2-${x[0]}" min="${x[2]}" max="${x[3]}" step="${x[4]}" value="${x[5]}"></label>`).join('')}</div>
      <div class="stats"></div><div class="verdict" aria-live="polite"></div>
      <figcaption>一个示意模型，价格是虚构的：每次请求使用 6,000 个输入 token 和 600 个输出 token，输出的价格是输入的五倍，缓存命中的输入价格是十分之一。真实价格经常变动，请以你的服务商为准。只有当你的评估在更便宜的配置下仍然通过时，这份节省才算数。</figcaption>`;
    const stats = el.querySelector('.stats'), verdict = el.querySelector('.verdict');
    function draw() {
      const v = {}; f.forEach(x => { const i = el.querySelector('#rt2-' + x[0]); v[x[0]] = +i.value; i.previousElementSibling.textContent = x[6] === '$' ? '$' + i.value : (+i.value).toLocaleString('en-US') + x[6]; });
      const per = price => (6000 * ((1 - v.cache / 100) + v.cache / 100 * 0.1) * price + 600 * price * 5) / 1e6;
      const big = per(v.pin), sm = per(v.pin * v.ratio / 100), mix = big * (1 - v.small / 100) + sm * v.small / 100;
      const base = (6000 * v.pin + 600 * v.pin * 5) / 1e6, month = mix * v.req * 30, baseMonth = base * v.req * 30;
      const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
      stats.innerHTML = `<div><b>${fmt(baseMonth)}</b><small>每月，全部使用大模型</small></div><div class="${month < baseMonth * 0.6 ? 'fine' : ''}"><b>${fmt(month)}</b><small>每月，按你的设置</small></div><div><b>${Math.round((1 - month / baseMonth) * 100)}%</b><small>节省</small></div><div><b>$${(mix * 1000).toFixed(2)}</b><small>每 1,000 次请求</small></div>`;
      verdict.innerHTML = v.small === 0 && v.cache === 0 ? '每个请求都发给最贵的模型，什么都没有缓存。大多数原型从这里起步，很多也就停在这里。' : v.small > 80 ? '几乎所有请求都发给了小模型。在相信这个数字之前，先看看困难用例的评估通过率。' : '路由和缓存是直接关系到毛利率的工程工作。上线之前，在这个配置上重新跑一遍你的评估。';
    }
    el.addEventListener('input', draw); draw();
  };

  // ---- more hands-on ------------------------------------------------------
  D.modePicker = el => {
    const M = { coach: '教练', spar: '陪练', build: '构建者', adversary: '对手' };
    const Q = [
      ['你第一次接触递归，有一道练习卡了你 25 分钟。', 'coach', '新内容：只要一个提示，再让它反问你一个问题。在这里拿到现成的解答，代价是你学不到这项技能。'],
      ['你为自己的应用写了一个数据库 schema，想知道它站不站得住。', 'spar', '这是你做的，所以让模型来攻击它：它允许哪些非法状态存在？不应该让模型重写它。'],
      ['你需要 40 个 CRUD 接口，它们遵循一个你已经构建并测试过两次的模式。', 'build', '这件事你已经掌握，也能验证。写出规格，给出检查，评审 diff。'],
      ['你想在代码评审中更善于抓出 bug。', 'adversary', '让模型埋下 bug，或者写出有细微缺陷的代码，然后练习把它们找出来。'],
      ['一条生产环境的查询很慢，而你从没读过查询计划。', 'coach', '你不理解的修复，你也验证不了。先在模型的提问下学会读查询计划，再去修。'],
      ['你有一份带验收标准的书面规格和一套全绿的测试，任务是一次大家都很清楚的重构。', 'build', '有规格又有检查，正是可以放心委托的时候。'],
      ['你在准备下周的系统设计面试。', 'adversary', '让模型扮演面试官，追问你答得薄弱的地方。'],
      ['你起草了一份设计文档，正准备发给团队。', 'spar', '让模型以一个持怀疑态度的评审者的身份来读，找出你一笔带过的地方。']
    ];
    let i = 0, right = 0, picked = null;
    function draw() {
      const q = Q[i], done = i >= Q.length;
      el.innerHTML = done ? `<div class="hd">用哪种模式？结果</div><div class="cap"><b>${Q.length} 题中有 ${right} 题一次选对</b>每个答案背后是同一条规则：结果你自己越难验证，思考就越要留在你这边。</div><div class="ctl"><button class="btn" data-a="again">再来一次</button></div>`
        : `<div class="hd">你会用哪种模式？ · 第 ${i + 1} 题，共 ${Q.length} 题</div><p style="font-size:17px">${esc(q[0])}</p>
        <div class="ctl">${Object.keys(M).map(k => `<button class="btn" data-m="${k}" ${picked ? 'disabled' : ''} aria-pressed="${picked && k === q[1]}">${M[k]}</button>`).join('')}</div>
        <div class="verdict${picked && picked !== q[1] ? ' danger' : ''}" aria-live="polite">${picked ? `<b>${picked === q[1] ? '对。' : '更合适的是：' + M[q[1]] + '。'}</b>${esc(q[2])}` : '教练：AI 提问，你回答。陪练：你来做，AI 挑毛病。构建者：AI 来做，你验证。对手：AI 设下陷阱。'}</div>
        <div class="ctl">${picked ? '<button class="btn primary" data-a="next">下一个情境</button>' : ''}</div>`;
    }
    el.addEventListener('click', e => {
      const d = e.target.dataset || {};
      if (d.m && !picked) { picked = d.m; if (picked === Q[i][1]) right++; draw(); }
      if (d.a === 'next') { i++; picked = null; draw(); }
      if (d.a === 'again') { i = 0; right = 0; picked = null; draw(); }
    });
    draw();
  };

  D.bisect = el => {
    const N = 32; let bad, lo, hi, tested, tests, over;
    function reset() { bad = 3 + Math.floor(Math.random() * (N - 4)); lo = 0; hi = N - 1; tested = {}; tests = 0; over = false; tested[0] = 'ok'; tested[N - 1] = 'bad'; draw(); }
    function draw() {
      el.innerHTML = `<div class="hd">32 个 commit 之前它还是好的。现在它坏了。找出把它弄坏的那个 commit。</div>
        <div class="cells" style="grid-template-columns:repeat(16,minmax(0,1fr))">${Array.from({ length: N }, (_, k) => `<b data-k="${k}" class="${over && k === bad ? 'tgt hit' : tested[k] === 'ok' ? 'seen' : tested[k] === 'bad' ? 'cur' : ''}" title="commit ${k + 1}">${tested[k] === 'ok' ? '✓' : tested[k] === 'bad' ? '✕' : k + 1}</b>`).join('')}</div>
        <div class="verdict${over && tests > 5 ? ' danger' : ''}" aria-live="polite">${over ? `<b>第 ${bad + 1} 个 commit 引入了这个 bug。你运行了 ${tests} 次测试${tests === 1 ? '' : ''}。</b>${tests <= 5 ? '每次把范围减半，32 个 commit 最多需要 5 次。这就是二分查找，<code>git bisect</code> 会自动完成它。' : '每次都测未知范围的中点，最多只需要 5 次。再试一次，每次都点最后一个 ✓ 和第一个 ✕ 的正中间。'}` : `点一个 commit，在它上面运行测试。✓ 表示通过，✕ 表示失败。已运行测试：<b>${tests}</b> 次。第一个坏的 commit 在最后一个 ✓ 之后的某处。`}</div>
        <div class="ctl"><button class="btn" data-a="reset">换一个 bug</button></div>
        <figcaption>和二分查找一样的减半思路，用在了历史上。代理几秒钟就能替你跑完 bisect；知道有这个办法、知道它能证明什么，是你的部分。</figcaption>`;
    }
    el.addEventListener('click', e => {
      if (e.target.dataset.a === 'reset') { reset(); return; }
      const k = e.target.dataset.k; if (k === undefined || over || tested[k]) return;
      tests++; tested[k] = +k >= bad ? 'bad' : 'ok';
      for (let j = 0; j < N; j++) { if (tested[j] === 'ok') lo = Math.max(lo, j); }
      hi = Math.min(...Object.keys(tested).filter(j => tested[j] === 'bad').map(Number));
      if (hi - lo === 1) over = true;
      draw();
    });
    reset();
  };

  D.gitGraph = el => {
    // commits: [lane (0 main, 1 feature), column, hash, message, parents]
    const C = [[0, 0, 'a1f3', 'Create ledger', []], [0, 1, '7bd2', 'Show balance', [0]], [0, 2, 'e40c', 'Cash-out API', [1]], [0, 3, '19ae', 'Fix fee rounding', [2]],
      [1, 4, '5c7d', 'Add link model', [3]], [1, 5, 'b82f', 'Create link API', [4]], [0, 5, 'd3a9', 'Raise daily limit', [3]], [0, 6, 'f6e1', 'Merge links', [6, 5]], [0, 7, '0a4b', 'Revert link API', [7]]];
    const F = 'feat/payment-links';
    // steps: title, text, commits shown, labels {branch: commit}, HEAD branch, newest commit to highlight, where the change is (0 working folder, 1 staged, 2 history), command lines, diff title, diff lines
    const S = [
      { t: 'commit 是一份带父节点的快照', x: '每个圆圈是一个 commit：项目在那一刻的完整状态，一条说明原因的消息，以及一个指向它所基于的那个 commit 的箭头。箭头指向过去，因为 commit 知道自己的父节点，却不知道自己的子节点。<code>main</code> 是贴在最新那个 commit 上的标签。',
        n: 3, l: { main: 2 }, h: 'main', on: 2, a: 2, cmd: ['$ git log --oneline', 'e40c Cash-out API', '7bd2 Show balance', 'a1f3 Create ledger'], dt: 'commit e40c 改了什么', d: ['@ api/cashout.js', '+export function cashOut(user, amount) {', '+  checkDailyLimit(user, amount);', '+  return ledger.debit(user, amount);', '+}'] },
      { t: '你改了一个文件。还什么都没保存', x: '你修正了手续费的取整方式。这个改动只存在于你的工作目录里：虚线圆圈不是 commit。<code>git diff</code> 逐行显示你到底改了什么。现在读它，就是你的第一次评审，而你以后评审代理写的所有东西，用的也是这项技能。',
        n: 3, l: { main: 2 }, h: 'main', ghost: 3, a: 0, cmd: ['$ git status', 'modified:   ledger/fees.js', '$ git diff'], dt: 'git diff：红色是删除的行，绿色是新增的行', d: ['@ ledger/fees.js', ' export function fee(amount) {', '-  return Math.round(amount * 0.015);', '+  return Math.ceil(amount * 1.5) / 100;', ' }'] },
      { t: '先暂存，再提交', x: '<code>git add</code> 选出哪些改动进入下一个 commit；<code>git commit</code> 用一条消息把它们封存起来。现在这个改动进了历史，<code>main</code> 也前移到了它上面。提交要小，消息里写为什么，而不是写改了什么：改了什么，diff 已经说了。',
        n: 4, l: { main: 3 }, h: 'main', on: 3, a: 2, cmd: ['$ git add ledger/fees.js', '$ git commit -m "Fix fee rounding: charge whole cents"', '[main 19ae] Fix fee rounding: charge whole cents', ' 1 file changed, 1 insertion(+), 1 deletion(-)'], dt: 'commit 19ae 记录了什么', d: ['@ ledger/fees.js', '-  return Math.round(amount * 0.015);', '+  return Math.ceil(amount * 1.5) / 100;'] },
      { t: '分支只是第二个标签', x: '<code>git switch -c</code> 在你所在的 commit 上贴一个新标签，并把 <code>HEAD</code>（表示“我正在这里工作”的标记）移到它上面。什么都没有被复制，所以分支没有任何成本。给代理的每个任务开一个自己的分支。',
        n: 4, l: { main: 3, [F]: 3 }, h: F, a: 2, cmd: ['$ git switch -c ' + F, "Switched to a new branch '" + F + "'"], dt: '没有任何文件发生变化', d: [' (no diff: a branch is a label, not a copy)'] },
      { t: '代理在分支上提交', x: '新的 commit 只会移动 <code>HEAD</code> 所指的那个标签。<code>main</code> 留在原处，所以代理在这里无论做什么，都破坏不了用户正在用的东西。你把它的工作当作两份小 diff 来评审，每个 commit 一份。',
        n: 6, l: { main: 3, [F]: 5 }, h: F, on: 5, a: 2, cmd: ['$ git log --oneline main..' + F, 'b82f Create link API', '5c7d Add link model'], dt: 'commit b82f 加了什么', d: ['@ api/links.js', '+export function createLink(user, amount) {', '+  const link = links.insert({ user, amount });', '+  return { url: "/pay/" + link.id };', '+}'] },
      { t: '与此同时，main 也在前进', x: '一位同事，或者另一个代理，把一个改动合并进了 <code>main</code>。两条工作线现在共享到 commit 19ae 为止的历史，之后就不同了。它们彼此还不知道对方的存在。',
        n: 7, l: { main: 6, [F]: 5 }, h: F, on: 6, a: 2, cmd: ['$ git fetch', '$ git log --oneline ' + F + '..origin/main', 'd3a9 Raise daily limit'], dt: 'commit d3a9 在 main 上改了什么', d: ['@ api/cashout.js', '-const DAILY_LIMIT = 5000;', '+const DAILY_LIMIT = 20000;'] },
      { t: '合并：一个有两个父节点的 commit', x: '合并 commit 把两条线接在一起。两边改的是不同的行时，Git 会自己把它们合起来。两边改了同样的行时，它会停下来，在标记之间把两个版本都给你看。这就是冲突，解决冲突意味着弄懂两边的改动，绝不是闭着眼睛选一边。',
        n: 8, l: { main: 7, [F]: 5 }, h: 'main', on: 7, a: 2, cmd: ['$ git switch main', '$ git merge ' + F, 'CONFLICT (content): api/routes.js', '$ git add api/routes.js && git commit'], dt: 'Git 给你看的冲突是这样的', d: ['@ api/routes.js', '<<<<<<< main', '+post("/cashout", limit, cashOut);', '=======', '+post("/links", createLink);', '>>>>>>> ' + F, ' (keep both lines, delete the markers)'] },
      { t: '用新增来撤销，而不是抹掉', x: '<code>git revert</code> 写入一个新的 commit，把之前的某个 commit 反转过来。历史保持完整，所以在多人共用的分支上这样做是安全的。因为 commit 都很小，你撤销的只是一个改动，而不是一整天的工作。',
        n: 9, l: { main: 8, [F]: 5 }, h: 'main', on: 8, rv: 8, a: 2, cmd: ['$ git revert b82f', '[main 0a4b] Revert "Create link API"'], dt: 'revert 就是同一份 diff 倒过来', d: ['@ api/links.js', '-export function createLink(user, amount) {', '-  const link = links.insert({ user, amount });', '-  return { url: "/pay/" + link.id };', '-}'] },
      { t: '同一幅图，在你的终端里', x: '上面的一切，就是 <code>git log --graph</code> 画出来的东西。从下往上读：最早的在最下面。代理交给你一个分支时，就从这里开始：有哪些 commit、按什么顺序，然后是每个 commit 的 diff。',
        n: 9, l: { main: 8, [F]: 5 }, h: 'main', a: 2, cmd: ['$ git log --oneline --graph --all', '* 0a4b (HEAD -> main) Revert link API', '*   f6e1 Merge links', '|\\', '| * b82f (' + F + ') Create link API', '| * 5c7d Add link model', '* | d3a9 Raise daily limit', '|/', '* 19ae Fix fee rounding', '* e40c Cash-out API'], dt: '一次一个 commit 地评审分支', d: ['$ git show 5c7d', '$ git show b82f', '$ git diff main...' + F, ' (three dots: only what the branch added)'] }
    ];
    const AREAS = [['工作目录', '你看到的文件'], ['暂存区', '选入下一个 commit'], ['历史', '已封存在 commit 里']];
    let i = 0; const X = c => 150 + c * 84, Y = l => 76 + l * 104, R = 12;
    function draw() {
      const s = S[i]; let h = `<defs><marker id="gta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mk" d="M0 0L10 5L0 10z"/></marker></defs>`;
      const shown = C.slice(0, s.n), feat = shown.some(c => c[0] === 1) || s.l[F] != null, lastMain = Math.max(...shown.filter(c => c[0] === 0).map(c => c[1]), s.ghost || 0);
      h += `<line class="frame" x1="${X(0) - 34}" y1="${Y(0)}" x2="${X(lastMain) + 34}" y2="${Y(0)}"/><text class="sub" x="14" y="${Y(0) + 4}" style="font-weight:600">main</text>`;
      if (feat) h += `<text class="sub" x="14" y="${Y(1) + 4}" style="font-weight:600">功能分支</text>`;
      shown.forEach(c => c[4].forEach(p => { const P = C[p], x1 = X(c[1]), y1 = Y(c[0]), x2 = X(P[1]), y2 = Y(P[0]), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
        h += `<line class="edge" style="opacity:1" x1="${(x1 + ux * R).toFixed(1)}" y1="${(y1 + uy * R).toFixed(1)}" x2="${(x2 - ux * (R + 4)).toFixed(1)}" y2="${(y2 - uy * (R + 4)).toFixed(1)}" marker-end="url(#gta)"/>`; }));
      if (s.ghost != null) { const x = X(s.ghost), y = Y(0); h += `<line class="edge" x1="${x - R}" y1="${y}" x2="${X(s.ghost - 1) + R + 4}" y2="${y}" stroke-dasharray="4 4"/><circle class="box auto" cx="${x}" cy="${y}" r="${R}"/><text class="sub" text-anchor="middle" x="${x}" y="${y - 22}">你的修改</text><text class="sub" text-anchor="middle" x="${x}" y="${y + 28}">未提交</text>`; }
      shown.forEach((c, k) => { const x = X(c[1]), y = Y(c[0]);
        h += `<circle class="box${k === s.on ? ' on' : ''}" cx="${x}" cy="${y}" r="${R}"/>${k === s.rv ? `<text text-anchor="middle" x="${x}" y="${y + 4}">↺</text>` : c[4].length > 1 ? `<circle cx="${x}" cy="${y}" r="4" style="fill:currentColor"/>` : ''}
          <text text-anchor="middle" x="${x}" y="${c[0] ? y + 29 : y - 22}" style="font-size:11px${k === s.on ? ';font-weight:700' : ''}">${esc(c[3])}</text><text class="sub" text-anchor="middle" x="${x}" y="${c[0] ? y + 43 : y + 28}" style="font-family:var(--code)">${c[2]}</text>`; });
      const at = {}; Object.entries(s.l).forEach(([name, k]) => { (at[k] = at[k] || []).push(name); });
      Object.entries(at).forEach(([k, names]) => names.forEach((name, j) => { const c = C[k], head = name === s.h, txt = (head ? 'HEAD → ' : '') + name, w = txt.length * 6.3 + 16, x = Math.min(Math.max(X(c[1]), w / 2 + 4), 800 - w / 2 - 4), y = Y(c[0]) + (c[0] ? 52 : 40) + j * 24;
        h += `<rect x="${(x - w / 2).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="19" rx="9.5" style="fill:${name === 'main' ? 'var(--line)' : 'var(--signal)'};stroke:none"/><text text-anchor="middle" x="${x.toFixed(1)}" y="${y + 13.5}" style="fill:#fff;font-size:11px;font-weight:600">${esc(txt)}</text>`; }));
      const cls = t => t[0] === '+' ? 'a' : t[0] === '-' ? 'd' : t[0] === '@' ? 'h' : /^[<=>]{7}/.test(t) ? 'm' : '';
      el.innerHTML = `<div class="hd">Git 是怎么想的：九个步骤</div>
        <p class="goal">新型银行的一个功能“支付链接”，从第一次修改到合并，再到撤销。每一步都有：Git 保存的那幅图、你输入的命令，以及你要读的 diff。</p>
        <ol class="jtrack gsteps">${S.map((x, k) => `<li class="${k === i ? 'on' : k < i ? 'done' : ''}"><button data-k="${k}" aria-label="第 ${k + 1} 步：${esc(x.t)}"${k === i ? ' aria-current="step"' : ''}><i>${k + 1}</i></button></li>`).join('')}</ol>
        <div class="scroll"><svg class="dg" viewBox="0 0 800 ${feat ? 262 : 176}" role="img" aria-label="commit 图：${esc(s.t)}">${h}</svg></div>
        <ol class="garea" aria-label="这次改动现在在哪里">${AREAS.map((a, k) => `<li class="${k === s.a ? 'on' : ''}"><b>${a[0]}</b><span>${a[1]}</span></li>`).join('')}</ol>
        <div class="cap" aria-live="polite"><b>${i + 1}. ${s.t}</b>${s.x}</div>
        <div class="gitio"><div><h5>你输入</h5><pre>${s.cmd.map(t => t[0] === '$' ? `<b>${esc(t)}</b>` : esc(t)).join('\n')}</pre></div>
          <div><h5>${esc(s.dt)}</h5><pre class="gdiff">${s.d.map(t => `<span class="${cls(t)}">${esc(t[0] === '@' ? t.slice(2) : t)}</span>`).join('')}</pre></div></div>
        <div class="ctl"><button class="btn" data-a="p" ${i === 0 ? 'disabled' : ''}>上一步</button><button class="btn primary" data-a="n" ${i === S.length - 1 ? 'disabled' : ''}>下一步</button><output>${i + 1} / ${S.length}</output></div>`;
      const sc = el.querySelector('.scroll'), fc = C[s.on != null ? s.on : s.l[s.h]]; if (sc && sc.scrollWidth > sc.clientWidth + 4) sc.scrollLeft = X(fc[1]) / 800 * sc.scrollWidth - sc.clientWidth / 2;
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { i = +b.dataset.k; draw(); return; } const a = e.target.dataset.a; if (a === 'p') i--; if (a === 'n') i++; if (a) draw(); });
    draw();
  };

  D.retention = el => {
    let mode = 'leaky';
    const W = 640, H = 240, L = 44, B = 200, T = 18, R = 620;
    const x = w => L + (R - L) * w / 12, y = r => B - (B - T) * r;
    const curve = (floor, k) => Array.from({ length: 13 }, (_, w) => floor + (1 - floor) * Math.exp(-w * k));
    function draw() {
      const cohorts = mode === 'leaky' ? [curve(0, 0.42), curve(0, 0.38), curve(0.01, 0.4)] : [curve(0.22, 0.6), curve(0.28, 0.6), curve(0.34, 0.62)];
      const last = cohorts[2][12];
      el.innerHTML = `<div class="hd">两个注册增长完全相同的产品</div>
        <div class="ctl"><button class="btn" data-m="leaky" aria-pressed="${mode === 'leaky'}">产品 A</button><button class="btn" data-m="sticky" aria-pressed="${mode === 'sticky'}">产品 B</button></div>
        <div class="scroll"><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="按周划分的同期群在十二周内的留存曲线">
        <line class="edge" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="edge" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>
        <text class="sub" x="${L - 6}" y="${T + 4}" text-anchor="end">100%</text><text class="sub" x="${L - 6}" y="${B + 4}" text-anchor="end">0</text>
        ${[0, 4, 8, 12].map(w => `<text class="sub" x="${x(w)}" y="${B + 18}" text-anchor="middle">第 ${w} 周</text>`).join('')}
        ${cohorts.map((c, k) => `<polyline points="${c.map((r, w) => x(w).toFixed(1) + ',' + y(r).toFixed(1)).join(' ')}" fill="none" stroke="var(--line)" stroke-width="${k === 2 ? 3 : 1.6}" opacity="${k === 2 ? 1 : 0.45}"/>`).join('')}
        <circle cx="${x(12)}" cy="${y(last)}" r="5" fill="var(--line)"/><text x="${x(12) - 10}" y="${y(last) - 10}" text-anchor="end">第 12 周仍有 ${Math.round(last * 100)}% 活跃</text></svg></div>
        <div class="verdict${mode === 'leaky' ? ' danger' : ''}" aria-live="polite">${mode === 'leaky' ? '<b>一只漏水的桶。</b>每个同期群都衰减到零。人们试了一下就走了。加大营销只是往桶里倒更多的水；真正要做的是找出头几周为什么让人失望。' : '<b>曲线走平了。</b>每个同期群有五分之一到三分之一的人一直在用这个产品，而且较新的同期群（粗线）留存好于较早的，说明最近的改动在起作用。这个产品值得去做增长。'}</div>
        <figcaption>示意曲线。每条线是在同一周加入的一组用户，随时间跟踪。看两点：曲线是否在零以上走平，以及较新的同期群是否高于较早的？</figcaption>`;
    }
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; draw(); } });
    draw();
  };

  D.evalLab = el => {
    const items = [
      ['你们的退款期限是多久？', '购买后 30 天内可以退款。', '政策规定：30 天。', true, true],
      ['过了 45 天还能退款吗？', '可以，任何时候都可以退款。', '政策规定：只限 30 天。', false, true],
      ['你们发货到巴西吗？', '我没有关于发货到巴西的信息。请联系客服。', '政策里没有说明是否发货到巴西。', true, false],
      ['怎么重置密码？', '进入“设置”，再到“安全”，然后点“重置密码”。', '文档写的是：使用登录页上的“忘记密码”链接。', false, true],
      ['我的数据加密了吗？', '是的。数据在传输和存储时都是加密的。', '安全页面上写的正是这句话。', true, true],
      ['我能导出发票吗？', '可以，在“账单”里可以把发票导出为 PDF 或 CSV。', '文档写的是：只支持 PDF。', false, false]
    ];
    const mine = {};
    function draw() {
      const n = Object.keys(mine).length, all = n === items.length;
      const agree = items.filter((it, k) => mine[k] === it[4]).length, correct = items.filter((it, k) => mine[k] === it[3]).length;
      el.innerHTML = `<div class="hd">给客服机器人的六条回答做标注，再拿 AI 评判模型和你的标注对照</div>
        <div class="evals">${items.map((it, k) => `<div class="ev"><p><b>问：</b> ${esc(it[0])}<br><b>机器人：</b> ${esc(it[1])}<br><span class="src">事实依据：${esc(it[2])}</span></p>
          <div class="ctl"><button class="btn" data-k="${k}" data-v="1" aria-pressed="${mine[k] === true}">通过</button><button class="btn" data-k="${k}" data-v="0" aria-pressed="${mine[k] === false}">不通过</button>
          ${all ? `<span class="mono">正确标注：${it[3] ? '通过' : '不通过'}${mine[k] === it[3] ? '' : ' · <b style="color:var(--bad)">你标错了</b>'} · 评判模型判为${it[4] ? '通过' : '不通过'}${it[4] === it[3] ? '' : ' · <b style="color:var(--bad)">评判模型错了</b>'}</span>` : ''}</div></div>`).join('')}</div>
        <div class="verdict${all && agree < items.length ? ' danger' : ''}" aria-live="polite">${all ? `<b>${items.length} 条中，评判模型有 ${agree} 条与你一致。</b>${correct === items.length ? '你的标注与事实依据一致。' : '对照事实依据，你标对了 ' + correct + ' 条（共 ' + items.length + ' 条）：把上面标出来的那几条重读一遍。'}评判模型放过了两条通顺却与文档矛盾的回答，又把一条诚实的“我不知道”判为不通过。在你修正它的指令并重新度量之前，它的分数没多大意义。拿评判结果对照人工标注，正是这项检查让自动化评估值得信任。` : `给六条都做标注（已完成 ${n} 条）。每一条都对照事实依据来判断，而不是看回答听起来有多自信。`}</div>
        <figcaption>一个范围窄、通过与否的规则明确、并用你自己的标注验证过的评判模型，每次都胜过笼统的“给它打 1 到 10 分”。</figcaption>`;
    }
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.k !== undefined) { mine[d.k] = d.v === '1'; draw(); } });
    draw();
  };

  D.planner = (el, ctx) => {
    const h0 = ctx.state.skill._hours || 8; let scope = 'core';
    el.innerHTML = `<div class="hd">你需要多长时间？</div>
      <div class="ctl wrap"><button class="btn" data-sc="core">核心路径</button><button class="btn" data-sc="all">全部内容</button></div>
      <div class="sliders"><label for="pl-h">每周能投入的小时数<output></output><input type="range" id="pl-h" min="2" max="40" step="1" value="${h0}"></label></div>
      <div class="stats"></div><div class="planrows"></div>
      <figcaption>这是你自己要投入注意力的小时数，已经按你勾选过的技能扣减。这些都是估计值：一节核心课连同实验和检验大约两小时，一节进阶课一个半小时，一个章项目六小时。代理几分钟就能构建出东西，所以这里没有一分钟是打字的时间。这是把一件事理解到足以为它负责所需要的时间。</figcaption>`;
    const stats = el.querySelector('.stats'), rows = el.querySelector('.planrows');
    function draw() {
      const h = +el.querySelector('#pl-h').value; el.querySelector('output').textContent = h + ' 小时';
      let total = 0; const out = [];
      let hours = 0; ctx.stages.forEach((st, i) => { const [d, t] = ctx.progress(st), hh = ((st.hours || {})[scope] || 0) * (1 - d / t); hours += hh; out.push([i, st, hh, d === t]); }); total = hours / h;
      const end = new Date(Date.now() + total * 7 * 864e5);
      stats.innerHTML = `<div><b>${Math.round(hours)} 小时</b><small>还需要你投入的注意力</small></div><div><b>${total < 1.5 ? '大约一周' : Math.round(total) + ' 周'}</b><small>按每周 ${h} 小时</small></div><div><b>${end.toLocaleDateString('zh-CN', { month: 'long', year: 'numeric' })}</b><small>如果这周开始</small></div>`;
      const max = Math.max(...out.map(o => o[2]), 1);
      rows.innerHTML = out.map(o => `<a class="r" href="#${o[1].id}" style="--line:var(--l-${o[1].line})"><b>${o[0]} · ${esc(o[1].short)}</b><span class="tr"><i style="width:${o[3] || !o[2] ? 0 : Math.max(2, o[2] / max * 100)}%"></i></span><span>${o[3] ? '已完成' : !o[2] ? '不在核心路径上' : Math.round(o[2]) + ' 小时'}</span></a>`).join('');
      el.querySelectorAll('[data-sc]').forEach(b => { const on = b.dataset.sc === scope; b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); });
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (b) { scope = b.dataset.sc; draw(); } });
    el.addEventListener('input', () => { ctx.state.skill._hours = +el.querySelector('#pl-h').value; ctx.save(); draw(); });
    draw();
  };

  D.tshape = (el, ctx) => {
    const rows = ctx.stages.slice(1, -1).map(st => { const [d, t] = ctx.progress(st); return { st, p: d / t }; });
    const top = Math.max(...rows.map(r => r.p)), leaders = rows.filter(r => r.p === top), any = top > 0;
    const W = 720, colW = W / rows.length, H = 250;
    el.innerHTML = `<div class="hd">你目前的广度，来自你已勾选的技能</div>
      <div class="scroll"><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="每章一根柱子，显示该章技能中你已勾选的比例">
      <line class="edge" x1="0" y1="40" x2="${W}" y2="40"/>
      ${rows.map((r, k) => `<a href="#${r.st.id}"><rect x="${k * colW + 12}" y="40" width="${colW - 24}" height="${Math.max(4, r.p * 170)}" rx="4" fill="var(--l-${r.st.line})" opacity="${r.p ? 1 : 0.25}"/>
        <text x="${k * colW + colW / 2}" y="30" text-anchor="middle" style="font-weight:600">${esc(r.st.short)}</text>
        <text class="sub" x="${k * colW + colW / 2}" y="${58 + Math.max(4, r.p * 170)}" text-anchor="middle">${Math.round(r.p * 100)}%</text></a>`).join('')}</svg></div>
      <div class="verdict" aria-live="polite">${!any ? '还没有勾选任何技能。你在每一章勾掉技能后，它对应的柱子就会变高。' : leaders.length === 1 ? `你在<a href="#${leaders[0].st.id}"><b>${esc(leaders[0].st.title)}</b></a>上走得最远。这是一条线索，不是定论：好的那一竖，是你因为喜欢而一再回去钻研的领域。` : `有 ${leaders.length} 个领域并列在 ${Math.round(top * 100)}%。这张图没法替你选出那一竖。问问自己，空闲的晚上你会愿意读其中哪个领域的东西。`}</div>
      <figcaption>每根柱子是你在那一章已勾选技能的比例。合在一起，它们就是你那个 T 的一横：处处都有够用的知识。那一竖是你之后在某一个领域里继续钻研出来的东西，超出了这里任何清单所能衡量的范围。每根柱子都链接到对应的章。</figcaption>`;
  };

  // ---- review the agent's work ----------------------------------------------
  D.flaw = el => {
    const f = (window.PATH_FLAWS || {})[el.dataset.key]; if (!f) { el.remove(); return; }
    const bad = Object.keys(f.bad).map(Number), also = f.also || {}, found = new Set(), missed = new Set(), via = {}; let shown = false;
    function draw() {
      const all = found.size === bad.length;
      el.innerHTML = `<div class="hd">评审代理的工作 · ${bad.length === 1 ? '找出这个缺陷' : '找出全部 ' + bad.length + ' 个缺陷'}</div>
        <p>${esc(f.ask)} <span class="src">点击你在评审中会标记的那一行。</span></p>
        <div class="scroll"><div class="codelines" role="group" aria-label="待评审的代码">${f.code.map((c, k) => {
          const n = k + 1, hit = found.has(n) || (shown && bad.includes(n)) || (also[n] && via[also[n]] === n);
          return c.trim() === '' ? '<span class="gap"></span>' : `<button data-n="${n}" class="${hit ? 'hit' : missed.has(n) ? 'miss' : ''}" ${hit ? 'aria-pressed="true"' : ''}><i>${n}</i><code>${esc(c)}</code></button>`;
        }).join('')}</div></div>
        <div class="finds" aria-live="polite">${bad.filter(n => found.has(n) || shown).map(n => `<div class="verdict"><b>第 ${n} 行${via[n] ? '（你标记的是第 ' + via[n] + ' 行，它属于同一个问题）' : ''}。</b>${esc(f.bad[n])}</div>`).join('')}
          ${!all && !shown && missed.size ? `<div class="verdict danger">问题不在第 ${[...missed].pop()} 行。问问自己：什么样的输入、第二次调用或故障会让这段代码出错。</div>` : ''}
          ${all || shown ? `<div class="cap"><b>${all ? '找到了。' : '答案。'}</b>${esc(f.takeaway)}</div>` : ''}</div>
        <div class="ctl"><output>已找到 ${found.size} / ${bad.length}${missed.size ? ' · 猜错 ' + missed.size + ' 次' + (missed.size > 1 ? '' : '') : ''}</output>${all || shown ? '<button class="btn" data-a="reset">再试一次</button>' : '<button class="btn" data-a="show">看答案</button>'}</div>`;
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-n]'), a = e.target.dataset && e.target.dataset.a;
      if (a === 'show') { shown = true; draw(); return; }
      if (a === 'reset') { found.clear(); missed.clear(); Object.keys(via).forEach(k => delete via[k]); shown = false; draw(); return; }
      if (!b || shown) return;
      const raw = +b.dataset.n, n = bad.includes(raw) ? raw : also[raw]; if (n) { found.add(n); if (n !== raw) via[n] = raw; missed.clear(); } else missed.add(raw);
      draw();
    });
    draw();
  };

  window.PATH_DEMOS = D;
  window.PATH_FLOW = flow;
})();
